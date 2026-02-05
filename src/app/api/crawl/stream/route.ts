
import { NextRequest } from "next/server";
import { Configuration } from "@crawlee/core";
import { PlaywrightCrawler } from "@crawlee/playwright";
import { downloadListOfUrls } from "@crawlee/utils";
import { readFile, writeFile, mkdir } from "fs/promises";
import { glob } from "glob";
import { configSchema } from "@/lib/crawler/config";
import { isWithinTokenLimit } from "gpt-tokenizer";
import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Progress event types for SSE streaming
interface ProgressEvent {
    type: 'page' | 'queue' | 'complete' | 'error' | 'sitemap';
    data: {
        pagesCrawled?: number;
        maxPages?: number;
        currentUrl?: string;
        title?: string;
        queuedUrls?: string[];
        pendingCount?: number;
        totalTokens?: number;
        results?: any[];
        outputFile?: string;
        error?: string;
        sitemapDetected?: boolean;
        sitemapUrl?: string;
    };
}

async function getPageHtml(page: any, selector = "body") {
    const finalSelector = selector || "body";
    return page.evaluate((s: string) => {
        if (s.startsWith("/")) {
            const elements = document.evaluate(s, document, null, XPathResult.ANY_TYPE, null);
            let result = elements.iterateNext();
            return result ? result.textContent || "" : "";
        } else {
            const el = document.querySelector(s) as HTMLElement | null;
            return el?.innerText || "";
        }
    }, finalSelector);
}

async function waitForXPath(page: any, xpath: string, timeout: number) {
    await page.waitForFunction(
        (xpath: string) => {
            const elements = document.evaluate(xpath, document, null, XPathResult.ANY_TYPE, null);
            return elements.iterateNext() !== null;
        },
        xpath,
        { timeout },
    );
}

// Check if sitemap exists at common locations
async function detectSitemap(baseUrl: string): Promise<string | null> {
    const urlObj = new URL(baseUrl);
    const sitemapPaths = [
        '/sitemap.xml',
        '/sitemap_index.xml',
        '/sitemap/sitemap.xml',
    ];

    for (const path of sitemapPaths) {
        try {
            const sitemapUrl = `${urlObj.origin}${path}`;
            const response = await fetch(sitemapUrl, { method: 'HEAD' });
            if (response.ok) {
                return sitemapUrl;
            }
        } catch {
            // Continue to next path
        }
    }
    return null;
}

export async function POST(req: NextRequest) {
    const config = await req.json();
    configSchema.parse(config);

    const encoder = new TextEncoder();
    let pageCounter = 0;
    let totalTokens = 0;
    const queuedUrls: string[] = [];
    const crawledResults: any[] = [];

    const stream = new ReadableStream({
        async start(controller) {
            const sendEvent = (event: ProgressEvent) => {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
            };

            try {
                // Auto-detect sitemap if not explicitly a sitemap URL
                const isUrlASitemap = /sitemap.*\.xml$/.test(config.url);
                if (!isUrlASitemap && config.autoDetectSitemap !== false) {
                    const detectedSitemap = await detectSitemap(config.url);
                    if (detectedSitemap) {
                        sendEvent({
                            type: 'sitemap',
                            data: { sitemapDetected: true, sitemapUrl: detectedSitemap }
                        });
                    }
                }

                const crawler = new PlaywrightCrawler(
                    {
                        async requestHandler({ request, page, enqueueLinks, log, pushData }) {
                            // Rate limiting
                            if (config.requestDelay && config.requestDelay > 0) {
                                await new Promise(resolve => setTimeout(resolve, config.requestDelay));
                            }

                            const title = await page.title();
                            pageCounter++;

                            if (config.selector) {
                                if (config.selector.startsWith("/")) {
                                    await waitForXPath(page, config.selector, config.waitForSelectorTimeout ?? 1000);
                                } else {
                                    await page.waitForSelector(config.selector, {
                                        timeout: config.waitForSelectorTimeout ?? 1000,
                                    });
                                }
                            }

                            let html = await getPageHtml(page, config.selector);

                            // Apply content cleaning with Readability if enabled
                            if (config.cleanContent) {
                                try {
                                    const fullHtml = await page.content();
                                    const dom = new JSDOM(fullHtml, { url: request.loadedUrl });
                                    const reader = new Readability(dom.window.document);
                                    const article = reader.parse();
                                    if (article?.textContent) {
                                        html = article.textContent.trim();
                                    }
                                } catch (cleanError) {
                                    // Fall back to original extraction
                                }
                            }

                            // Calculate tokens for this page
                            const pageContent = JSON.stringify({ title, url: request.loadedUrl, html });
                            const tokenResult = isWithinTokenLimit(pageContent, Infinity);
                            if (typeof tokenResult === 'number') {
                                totalTokens += tokenResult;
                            }

                            const result = { title, url: request.loadedUrl, html };
                            crawledResults.push(result);
                            await pushData(result);

                            // Send progress event
                            sendEvent({
                                type: 'page',
                                data: {
                                    pagesCrawled: pageCounter,
                                    maxPages: config.maxPagesToCrawl,
                                    currentUrl: request.loadedUrl,
                                    title,
                                    totalTokens,
                                }
                            });

                            // Enqueue new links and track them
                            const enqueueResult = await enqueueLinks({
                                globs: typeof config.match === "string" ? [config.match] : config.match,
                                exclude: typeof config.exclude === "string" ? [config.exclude] : config.exclude ?? [],
                            });

                            // Track queued URLs from enqueue result
                            if (enqueueResult.processedRequests) {
                                for (const processed of enqueueResult.processedRequests) {
                                    if (!processed.wasAlreadyPresent && processed.uniqueKey) {
                                        queuedUrls.push(processed.uniqueKey);
                                    }
                                }
                            }

                            // Send queue update
                            sendEvent({
                                type: 'queue',
                                data: {
                                    queuedUrls: queuedUrls.slice(-10), // Last 10 queued
                                    pendingCount: queuedUrls.length - pageCounter,
                                }
                            });
                        },
                        maxRequestsPerCrawl: config.maxPagesToCrawl,
                        maxConcurrency: config.requestDelay ? 1 : 10,
                        launchContext: {
                            launchOptions: {
                                args: config.userAgent ? [`--user-agent=${config.userAgent}`] : [],
                            },
                        },
                        preNavigationHooks: [
                            async (crawlingContext, _gotoOptions) => {
                                const { request, page } = crawlingContext;
                                if (config.cookie) {
                                    const cookies = (Array.isArray(config.cookie) ? config.cookie : [config.cookie])
                                        .map((cookie: any) => ({
                                            name: cookie.name,
                                            value: cookie.value,
                                            url: request.url,
                                        }));
                                    await page.context().addCookies(cookies);
                                }
                                const exclusions = config.resourceExclusions ?? [];
                                if (exclusions.length > 0) {
                                    await page.route(`**\\/*.{${exclusions.join()}}`, (route: any) => route.abort("aborted"));
                                }
                            },
                        ],
                    },
                    new Configuration({ purgeOnStart: true }),
                );

                // Start crawl
                if (isUrlASitemap) {
                    const listOfUrls = await downloadListOfUrls({ url: config.url });
                    await crawler.addRequests(listOfUrls);
                    await crawler.run();
                } else {
                    await crawler.run([config.url]);
                }

                const OUTPUT_DIR = 'output';
                await mkdir(OUTPUT_DIR, { recursive: true });

                // Write output files based on format preference

                const jsonFiles = await glob("storage/datasets/default/*.json", { absolute: true });
                const baseName = config.outputFileName.replace(/\.(json|md)$/, "");
                const outputFormat = config.outputFormat || 'json';

                const allData: any[] = [];
                for (const file of jsonFiles) {
                    const content = await readFile(file, "utf-8");
                    allData.push(JSON.parse(content));
                }

                let outputFile = '';

                // Generate JSON output
                if (outputFormat === 'json' || outputFormat === 'both') {
                    const jsonFileName = `${OUTPUT_DIR}/${baseName}-1.json`;
                    await writeFile(jsonFileName, JSON.stringify(allData, null, 2));
                    outputFile = jsonFileName;
                }

                // Generate Markdown output
                if (outputFormat === 'markdown' || outputFormat === 'both') {
                    const mdFileName = `${OUTPUT_DIR}/${baseName}-1.md`;

                    let markdown = `# Crawl Results\n\n`;
                    markdown += `> Crawled ${allData.length} pages from ${config.url}\n\n`;
                    markdown += `---\n\n`;

                    for (const item of allData) {
                        markdown += `## ${item.title || 'Untitled'}\n\n`;
                        markdown += `**URL:** ${item.url}\n\n`;
                        markdown += `${item.html || ''}\n\n`;
                        markdown += `---\n\n`;
                    }

                    await writeFile(mdFileName, markdown);
                    if (outputFormat === 'markdown') {
                        outputFile = mdFileName;
                    }
                }

                // Send completion event
                sendEvent({
                    type: 'complete',
                    data: {
                        pagesCrawled: pageCounter,
                        totalTokens,
                        results: crawledResults,
                        outputFile,
                    }
                });

            } catch (error: any) {
                sendEvent({
                    type: 'error',
                    data: { error: error.message }
                });
            } finally {
                controller.close();
            }
        }
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
