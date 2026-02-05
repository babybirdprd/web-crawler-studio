
import { CrawlerConfig } from './types';

export const DEFAULT_CONFIG: CrawlerConfig = {
    url: "https://www.builder.io/c/docs/developers",
    match: "https://www.builder.io/c/docs/**",
    sitemap: "",
    selector: ".docs-builder-container",
    maxPagesToCrawl: 50,
    outputFileName: "output.json",
    resourceExclusions: [
        'png', 'jpg', 'jpeg', 'gif', 'svg', 'css', 'js', 'ico', 'woff', 'woff2', 'ttf', 'eot', 'otf', 'mp4', 'mp3', 'webm'
    ]
};

export const API_BASE_URL = '/api'; // Using local API routes in Next.js
