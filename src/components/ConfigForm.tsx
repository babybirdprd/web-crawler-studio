
"use client";

import React from 'react';
import { CrawlerConfig } from '../types';
import { Globe, Search, Files, Target, Map as MapIcon, XCircle, Clock, User, FileText } from 'lucide-react';

interface ConfigFormProps {
    config: CrawlerConfig;
    onChange: (config: CrawlerConfig) => void;
}

const ConfigForm: React.FC<ConfigFormProps> = ({ config, onChange }) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const finalValue = type === 'number' ? parseInt(value) || 0 : value;
        onChange({ ...config, [name]: finalValue });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold flex items-center gap-2 text-slate-100">
                    <Target className="w-5 h-5 text-indigo-400" />
                    Crawler Configuration
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Settings */}
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <Globe className="w-4 h-4" /> Start URL
                        </label>
                        <input
                            name="url"
                            value={config.url}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder="https://example.com/docs"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2" htmlFor="sitemap">
                            <MapIcon className="w-4 h-4" /> Sitemap URL (Optional)
                        </label>
                        <input
                            id="sitemap"
                            name="sitemap"
                            value={config.sitemap || ''}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder="https://example.com/sitemap.xml"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <Search className="w-4 h-4" /> Match Pattern (Glob)
                        </label>
                        <input
                            name="match"
                            value={config.match as string}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder="https://example.com/docs/**"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <Target className="w-4 h-4" /> Content Selector (CSS)
                        </label>
                        <input
                            name="selector"
                            value={config.selector}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder=".main-content or article"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <XCircle className="w-4 h-4" /> Exclude Patterns (Optional)
                        </label>
                        <input
                            name="exclude"
                            value={Array.isArray(config.exclude) ? config.exclude.join(', ') : config.exclude || ''}
                            onChange={(e) => onChange({
                                ...config,
                                exclude: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(Boolean) : undefined
                            })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder="**/login/**, **/admin/**"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                                <Clock className="w-4 h-4" /> Request Delay (ms)
                            </label>
                            <input
                                name="requestDelay"
                                type="number"
                                value={config.requestDelay || 0}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                                placeholder="0"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                                <User className="w-4 h-4" /> User Agent
                            </label>
                            <input
                                name="userAgent"
                                value={config.userAgent || ''}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                                placeholder="Custom user agent..."
                            />
                        </div>
                    </div>
                </div>

                {/* Limits & Output */}
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <Files className="w-4 h-4" /> Max Pages to Crawl
                        </label>
                        <input
                            name="maxPagesToCrawl"
                            type="number"
                            value={config.maxPagesToCrawl}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-1">Output Filename</label>
                        <input
                            name="outputFileName"
                            value={config.outputFileName}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            placeholder="knowledge-base.json"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-1 flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Output Format
                        </label>
                        <select
                            value={config.outputFormat || 'json'}
                            onChange={(e) => onChange({ ...config, outputFormat: e.target.value as 'json' | 'markdown' | 'both' })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                        >
                            <option value="json">JSON</option>
                            <option value="markdown">Markdown</option>
                            <option value="both">Both (JSON + Markdown)</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Max Tokens</label>
                            <input
                                name="maxTokens"
                                type="number"
                                value={config.maxTokens || 2000000}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Max File Size (MB)</label>
                            <input
                                name="maxFileSize"
                                type="number"
                                value={config.maxFileSize || 50}
                                onChange={handleChange}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-200"
                            />
                        </div>
                    </div>

                    {/* Clean Content Toggle */}
                    <div className="flex items-center gap-3 p-3 bg-slate-800/50 border border-slate-700 rounded-lg">
                        <input
                            type="checkbox"
                            id="cleanContent"
                            checked={config.cleanContent || false}
                            onChange={(e) => onChange({ ...config, cleanContent: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-indigo-500 focus:ring-indigo-500"
                        />
                        <label htmlFor="cleanContent" className="text-sm text-slate-300 cursor-pointer">
                            <span className="font-medium">Clean Content</span>
                            <span className="text-slate-500 ml-1">(Remove boilerplate with Readability)</span>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfigForm;
