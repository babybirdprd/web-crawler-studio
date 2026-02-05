
import { NextRequest, NextResponse } from "next/server";
import GPTCrawlerCore from "@/lib/crawler/core";
import { readFile } from "fs/promises";

export async function POST(req: NextRequest) {
    try {
        const config = await req.json();
        const crawler = new GPTCrawlerCore(config);
        await crawler.crawl();
        const outputFileName = await crawler.write();

        if (!outputFileName) {
            return NextResponse.json([]);
        }

        const outputFileContent = await readFile(outputFileName, "utf-8");

        return NextResponse.json(JSON.parse(outputFileContent));
    } catch (error: any) {
        console.error("Crawl error:", error);
        return NextResponse.json(
            { message: "Error occurred during crawling", error: error.message },
            { status: 500 }
        );
    }
}
