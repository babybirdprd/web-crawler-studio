
import { CrawlerConfig } from '@/types';

export interface CrawlPreset {
    id: string;
    name: string;
    description: string;
    category: 'typescript' | 'rust' | 'nextjs' | 'react' | 'general' | 'python';
    config: Partial<CrawlerConfig>;
}

export const CRAWL_PRESETS: CrawlPreset[] = [
    // TypeScript Ecosystem
    {
        id: 'typescript-docs',
        name: 'TypeScript Docs',
        description: 'Official TypeScript documentation',
        category: 'typescript',
        config: {
            url: 'https://www.typescriptlang.org/docs/',
            match: 'https://www.typescriptlang.org/docs/**',
            selector: 'article',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'ts-handbook',
        name: 'TypeScript Handbook',
        description: 'The TypeScript Handbook',
        category: 'typescript',
        config: {
            url: 'https://www.typescriptlang.org/docs/handbook/',
            match: 'https://www.typescriptlang.org/docs/handbook/**',
            selector: 'article',
            maxPagesToCrawl: 50,
        }
    },
    {
        id: 'zod-docs',
        name: 'Zod Docs',
        description: 'Zod schema validation library',
        category: 'typescript',
        config: {
            url: 'https://zod.dev/',
            match: 'https://zod.dev/**',
            selector: 'main',
            maxPagesToCrawl: 30,
        }
    },

    // Rust Ecosystem
    {
        id: 'rust-book',
        name: 'The Rust Book',
        description: 'Official Rust Programming Language Book',
        category: 'rust',
        config: {
            url: 'https://doc.rust-lang.org/book/',
            match: 'https://doc.rust-lang.org/book/**',
            selector: 'main',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'rust-std',
        name: 'Rust Std Docs',
        description: 'Rust Standard Library Documentation',
        category: 'rust',
        config: {
            url: 'https://doc.rust-lang.org/std/',
            match: 'https://doc.rust-lang.org/std/**',
            selector: '.docblock',
            maxPagesToCrawl: 200,
        }
    },
    {
        id: 'rust-by-example',
        name: 'Rust by Example',
        description: 'Learn Rust with examples',
        category: 'rust',
        config: {
            url: 'https://doc.rust-lang.org/rust-by-example/',
            match: 'https://doc.rust-lang.org/rust-by-example/**',
            selector: 'main',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'tokio-docs',
        name: 'Tokio Docs',
        description: 'Tokio async runtime documentation',
        category: 'rust',
        config: {
            url: 'https://tokio.rs/tokio/tutorial',
            match: 'https://tokio.rs/tokio/**',
            selector: 'article',
            maxPagesToCrawl: 50,
        }
    },
    {
        id: 'serde-docs',
        name: 'Serde Docs',
        description: 'Serde serialization framework',
        category: 'rust',
        config: {
            url: 'https://serde.rs/',
            match: 'https://serde.rs/**',
            selector: 'main',
            maxPagesToCrawl: 30,
        }
    },

    // Next.js / React Ecosystem
    {
        id: 'nextjs-docs',
        name: 'Next.js Docs',
        description: 'Official Next.js documentation',
        category: 'nextjs',
        config: {
            url: 'https://nextjs.org/docs',
            match: 'https://nextjs.org/docs/**',
            selector: 'article',
            maxPagesToCrawl: 150,
        }
    },
    {
        id: 'nextjs-app-router',
        name: 'Next.js App Router',
        description: 'Next.js App Router documentation',
        category: 'nextjs',
        config: {
            url: 'https://nextjs.org/docs/app',
            match: 'https://nextjs.org/docs/app/**',
            selector: 'article',
            maxPagesToCrawl: 80,
        }
    },
    {
        id: 'react-docs',
        name: 'React Docs',
        description: 'Official React documentation',
        category: 'react',
        config: {
            url: 'https://react.dev/',
            match: 'https://react.dev/**',
            selector: 'article',
            exclude: ['https://react.dev/community/**', 'https://react.dev/blog/**'],
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'tailwind-docs',
        name: 'Tailwind CSS',
        description: 'Tailwind CSS documentation',
        category: 'react',
        config: {
            url: 'https://tailwindcss.com/docs',
            match: 'https://tailwindcss.com/docs/**',
            selector: '#content-wrapper',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'shadcn-docs',
        name: 'shadcn/ui',
        description: 'shadcn/ui component library',
        category: 'react',
        config: {
            url: 'https://ui.shadcn.com/docs',
            match: 'https://ui.shadcn.com/docs/**',
            selector: 'main',
            maxPagesToCrawl: 60,
        }
    },

    // General / Common Patterns
    {
        id: 'mdx-docs',
        name: 'MDX Docs',
        description: 'MDX documentation',
        category: 'general',
        config: {
            url: 'https://mdxjs.com/',
            match: 'https://mdxjs.com/**',
            selector: 'main',
            maxPagesToCrawl: 30,
        }
    },
    {
        id: 'docusaurus',
        name: 'Docusaurus Site',
        description: 'Generic Docusaurus-based docs',
        category: 'general',
        config: {
            selector: 'article',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'gitbook',
        name: 'GitBook Site',
        description: 'Generic GitBook-based docs',
        category: 'general',
        config: {
            selector: '[data-testid="page.contentEditor"]',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'vitepress',
        name: 'VitePress Site',
        description: 'Generic VitePress-based docs',
        category: 'general',
        config: {
            selector: '.VPDoc',
            maxPagesToCrawl: 100,
        }
    },

    // Python (commonly used with TS/Rust devs)
    {
        id: 'python-docs',
        name: 'Python Docs',
        description: 'Official Python documentation',
        category: 'python',
        config: {
            url: 'https://docs.python.org/3/',
            match: 'https://docs.python.org/3/**',
            selector: '.body',
            maxPagesToCrawl: 100,
        }
    },
    {
        id: 'fastapi-docs',
        name: 'FastAPI Docs',
        description: 'FastAPI framework documentation',
        category: 'python',
        config: {
            url: 'https://fastapi.tiangolo.com/',
            match: 'https://fastapi.tiangolo.com/**',
            selector: 'article',
            maxPagesToCrawl: 80,
        }
    },
];

export const PRESET_CATEGORIES = [
    { id: 'typescript', name: 'TypeScript', emoji: '🔷' },
    { id: 'rust', name: 'Rust', emoji: '🦀' },
    { id: 'nextjs', name: 'Next.js', emoji: '▲' },
    { id: 'react', name: 'React', emoji: '⚛️' },
    { id: 'general', name: 'General', emoji: '📚' },
    { id: 'python', name: 'Python', emoji: '🐍' },
] as const;

export function getPresetsByCategory(category: string): CrawlPreset[] {
    return CRAWL_PRESETS.filter(p => p.category === category);
}

export function getPresetById(id: string): CrawlPreset | undefined {
    return CRAWL_PRESETS.find(p => p.id === id);
}
