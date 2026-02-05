
export type OutputFormat = 'json' | 'markdown' | 'both';

export interface CrawlerConfig {
  url: string;
  match: string | string[];
  sitemap?: string;
  exclude?: string | string[];
  selector?: string;
  maxPagesToCrawl: number;
  outputFileName: string;
  maxFileSize?: number;
  maxTokens?: number;
  resourceExclusions?: string[];
  waitForSelectorTimeout?: number;
  requestDelay?: number; // Delay in ms between requests (rate limiting)
  userAgent?: string; // Custom user agent string
  autoDetectSitemap?: boolean; // Auto-detect sitemap.xml
  outputFormat?: OutputFormat; // Output format: json, markdown, or both
  cleanContent?: boolean; // Use Readability to clean content
}

export interface CrawlResult {
  title: string;
  url: string;
  html: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  CRAWLING = 'CRAWLING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
}

// SSE Progress events
export interface ProgressEvent {
  type: 'page' | 'queue' | 'complete' | 'error' | 'sitemap';
  data: {
    pagesCrawled?: number;
    maxPages?: number;
    currentUrl?: string;
    title?: string;
    queuedUrls?: string[];
    pendingCount?: number;
    totalTokens?: number;
    results?: CrawlResult[];
    outputFile?: string;
    error?: string;
    sitemapDetected?: boolean;
    sitemapUrl?: string;
  };
}
