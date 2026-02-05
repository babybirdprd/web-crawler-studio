
// For more information, see https://crawlee.dev/
import { Configuration } from "@crawlee/core";
import { PlaywrightCrawler } from "@crawlee/playwright";
import { downloadListOfUrls } from "@crawlee/utils";
import { readFile, writeFile, mkdir } from "fs/promises";
import { glob } from "glob";
import { Config, configSchema } from "./config";
import { Page } from "playwright";
import { isWithinTokenLimit } from "gpt-tokenizer";
import { PathLike } from "fs";

let pageCounter = 0;
let crawler: PlaywrightCrawler;

export function getPageHtml(page: Page, selector = "body") {
    const finalSelector = selector || "body";
    return page.evaluate((s) => {
        // Check if the selector is an XPath
        if (s.startsWith("/")) {
            const elements = document.evaluate(
                s,
                document,
                null,
                XPathResult.ANY_TYPE,
                null,
            );
            let result = elements.iterateNext();
            return result ? result.textContent || "" : "";
        } else {
            // Handle as a CSS selector
            const el = document.querySelector(s) as HTMLElement | null;
            return el?.innerText || "";
        }
    }, finalSelector);
}

export async function waitForXPath(page: Page, xpath: string, timeout: number) {
    await page.waitForFunction(
        (xpath) => {
            const elements = document.evaluate(
                xpath,
                document,
                null,
                XPathResult.ANY_TYPE,
                null,
            );
            return elements.iterateNext() !== null;
        },
        xpath,
        { timeout },
    );
}

export async function crawl(config: Config) {
    configSchema.parse(config);
    pageCounter = 0; // Reset counter for new crawl

    if (process.env.NO_CRAWL !== "true") {
        crawler = new PlaywrightCrawler(
            {
                async requestHandler({ request, page, enqueueLinks, log, pushData }) {
                    // Apply rate limiting delay if configured
                    if (config.requestDelay && config.requestDelay > 0) {
                        await new Promise(resolve => setTimeout(resolve, config.requestDelay));
                    }

                    const title = await page.title();
                    pageCounter++;
                    log.info(
                        `Crawling: Page ${pageCounter} / ${config.maxPagesToCrawl} - URL: ${request.loadedUrl}...`,
                    );

                    if (config.selector) {
                        if (config.selector.startsWith("/")) {
                            await waitForXPath(
                                page,
                                config.selector,
                                config.waitForSelectorTimeout ?? 1000,
                            );
                        } else {
                            await page.waitForSelector(config.selector, {
                                timeout: config.waitForSelectorTimeout ?? 1000,
                            });
                        }
                    }

                    const html = await getPageHtml(page, config.selector);

                    await pushData({ title, url: request.loadedUrl, html });

                    if (config.onVisitPage) {
                        await config.onVisitPage({ page, pushData });
                    }

                    await enqueueLinks({
                        globs:
                            typeof config.match === "string" ? [config.match] : config.match,
                        exclude:
                            typeof config.exclude === "string"
                                ? [config.exclude]
                                : config.exclude ?? [],
                    });
                },
                maxRequestsPerCrawl: config.maxPagesToCrawl,
                // Limit concurrency when rate limiting is enabled
                maxConcurrency: config.requestDelay ? 1 : 10,
                // Configure custom user agent
                launchContext: {
                    launchOptions: {
                        args: config.userAgent
                            ? [`--user-agent=${config.userAgent}`]
                            : [],
                    },
                },
                preNavigationHooks: [
                    async (crawlingContext, _gotoOptions) => {
                        const { request, page, log } = crawlingContext;
                        if (config.cookie) {
                            const cookies = (
                                Array.isArray(config.cookie) ? config.cookie : [config.cookie]
                            ).map((cookie) => {
                                return {
                                    name: cookie.name,
                                    value: cookie.value,
                                    url: request.url,
                                };
                            });
                            await page.context().addCookies(cookies);
                        }
                        const RESOURCE_EXCLUSTIONS = config.resourceExclusions ?? [];
                        if (RESOURCE_EXCLUSTIONS.length === 0) {
                            return;
                        }
                        await page.route(
                            `**\\/*.{${RESOURCE_EXCLUSTIONS.join()}}`,
                            (route) => route.abort("aborted"),
                        );
                        log.info(
                            `Aborting requests for as this is a resource excluded route`,
                        );
                    },
                ],
            },
            new Configuration({
                purgeOnStart: true,
            }),
        );

        const isUrlASitemap = /sitemap.*\.xml$/.test(config.url);

        if (isUrlASitemap) {
            const listOfUrls = await downloadListOfUrls({ url: config.url });
            await crawler.addRequests(listOfUrls);
            await crawler.run();
        } else {
            await crawler.run([config.url]);
        }
    }
}

const OUTPUT_DIR = "output";

export async function write(config: Config) {
    // Ensure output directory exists
    await mkdir(OUTPUT_DIR, { recursive: true });

    let nextFileNameString: PathLike = "";
    const jsonFiles = await glob("storage/datasets/default/*.json", {
        absolute: true,
    });

    console.log(`Found ${jsonFiles.length} files to combine...`);

    let currentResults: Record<string, any>[] = [];
    let currentSize: number = 0;
    let fileCounter: number = 1;
    const maxBytes: number = config.maxFileSize
        ? config.maxFileSize * 1024 * 1024
        : Infinity;

    const getStringByteSize = (str: string): number =>
        Buffer.byteLength(str, "utf-8");

    const nextFileName = (): string =>
        `${OUTPUT_DIR}/${config.outputFileName.replace(/\.json$/, "")}-${fileCounter}.json`;


    const writeBatchToFile = async (): Promise<void> => {
        nextFileNameString = nextFileName();
        await writeFile(
            nextFileNameString,
            JSON.stringify(currentResults, null, 2),
        );
        console.log(
            `Wrote ${currentResults.length} items to ${nextFileNameString}`,
        );
        currentResults = [];
        currentSize = 0;
        fileCounter++;
    };

    let estimatedTokens: number = 0;

    const addContentOrSplit = async (
        data: Record<string, any>,
    ): Promise<void> => {
        const contentString: string = JSON.stringify(data);
        const tokenCount: number | false = isWithinTokenLimit(
            contentString,
            config.maxTokens || Infinity,
        );

        if (typeof tokenCount === "number") {
            if (estimatedTokens + tokenCount > (config.maxTokens ?? Infinity)) {
                if (currentResults.length > 0) {
                    await writeBatchToFile();
                }
                estimatedTokens = Math.floor(tokenCount / 2);
                currentResults.push(data);
            } else {
                currentResults.push(data);
                estimatedTokens += tokenCount;
            }
        }

        currentSize += getStringByteSize(contentString);
        if (currentSize > maxBytes) {
            await writeBatchToFile();
        }
    };

    for (const file of jsonFiles) {
        const fileContent = await readFile(file, "utf-8");
        const data: Record<string, any> = JSON.parse(fileContent);
        await addContentOrSplit(data);
    }

    if (currentResults.length > 0) {
        await writeBatchToFile();
    }

    return nextFileNameString;
}

class GPTCrawlerCore {
    config: Config;

    constructor(config: Config) {
        this.config = config;
    }

    async crawl() {
        await crawl(this.config);
    }

    async write(): Promise<PathLike> {
        return new Promise((resolve, reject) => {
            write(this.config)
                .then((outputFilePath) => {
                    resolve(outputFilePath);
                })
                .catch(reject);
        });
    }
}

export default GPTCrawlerCore;
