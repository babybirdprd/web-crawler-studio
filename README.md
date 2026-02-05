# Web Crawler Studio

A modern, real-time web crawler with streaming progress, smart presets, and configurable output formats. Built with Next.js 16, Playwright, and Crawlee.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=next.js)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)

## Features

- **🔴 Real-time SSE Streaming** — Watch pages crawl live with instant progress updates
- **📊 Token Counter** — See estimated token count in real-time (for LLM context planning)
- **🎯 Smart Presets** — One-click configurations for TypeScript, Rust, Next.js, React, and common doc sites
- **🧹 Content Cleaning** — Mozilla Readability integration removes nav, ads, and boilerplate
- **📝 Markdown Export** — Output as JSON, Markdown, or both
- **🗺️ Sitemap Detection** — Auto-detects sitemap.xml for complete coverage
- **⏱️ Rate Limiting** — Configurable request delay to avoid IP blocks
- **🔗 URL Queue View** — See what's pending and what's been crawled

## Quick Start

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build for production
bun run build
bun start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Presets

Click **Quick Presets** to instantly configure for popular documentation sites:

| Category | Presets |
|----------|---------|
| **TypeScript** | TypeScript Docs, TypeScript Handbook, Zod |
| **Rust** | The Rust Book, Rust Std, Rust by Example, Tokio, Serde |
| **Next.js** | Next.js Docs, App Router |
| **React** | React Docs, Tailwind CSS, shadcn/ui |
| **General** | Docusaurus, GitBook, VitePress patterns |
| **Python** | Python Docs, FastAPI |

## Configuration Options

| Option | Description |
|--------|-------------|
| **Start URL** | The URL to begin crawling |
| **Match Pattern** | Glob pattern to filter which URLs to follow |
| **Exclude Patterns** | Glob patterns to skip (e.g., `**/login/**`) |
| **Content Selector** | CSS selector or XPath for content extraction |
| **Max Pages** | Maximum number of pages to crawl |
| **Output Format** | `json`, `markdown`, or `both` |
| **Clean Content** | Enable Mozilla Readability for cleaner text |
| **Request Delay** | Milliseconds between requests (rate limiting) |
| **Custom User Agent** | Override default Playwright UA |

## Output Formats

### JSON
```json
[
  {
    "title": "Page Title",
    "url": "https://example.com/page",
    "html": "Extracted content..."
  }
]
```

### Markdown
```markdown
# Crawl Results

> Crawled 50 pages from https://example.com

---

## Page Title

**URL:** https://example.com/page

Extracted content...

---
```

## API

### Streaming Endpoint

```bash
POST /api/crawl/stream
Content-Type: application/json

{
  "url": "https://nextjs.org/docs",
  "match": "https://nextjs.org/docs/**",
  "selector": "article",
  "maxPagesToCrawl": 50,
  "outputFormat": "markdown",
  "cleanContent": true
}
```

Returns Server-Sent Events with progress updates:

```
data: {"type":"page","data":{"pagesCrawled":1,"totalTokens":1234,"currentUrl":"..."}}
data: {"type":"queue","data":{"pendingCount":10,"queuedUrls":[...]}}
data: {"type":"complete","data":{"results":[...],"totalTokens":50000}}
```

### Batch Endpoint

```bash
POST /api/crawl
```

Same config, returns full results on completion (no streaming).

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Runtime:** Bun
- **Crawler:** Crawlee + Playwright
- **Content Cleaning:** Mozilla Readability
- **Token Counting:** gpt-tokenizer
- **Styling:** Tailwind CSS

## Development

```bash
# Type check
bun tsc --noEmit

# Lint
bun lint

# Format
bun run format
```

## License

MIT
