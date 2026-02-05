
"use client";

import React, { useState } from 'react';
import { CrawlerConfig } from '../types';
import { CRAWL_PRESETS, PRESET_CATEGORIES, CrawlPreset } from '@/lib/presets';
import { BookOpen, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

interface PresetSelectorProps {
    config: CrawlerConfig;
    onChange: (config: CrawlerConfig) => void;
}

const PresetSelector: React.FC<PresetSelectorProps> = ({ config, onChange }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const applyPreset = (preset: CrawlPreset) => {
        onChange({
            ...config,
            ...preset.config,
            outputFileName: config.outputFileName, // Keep user's output filename
        });
        setIsExpanded(false);
    };

    const filteredPresets = selectedCategory
        ? CRAWL_PRESETS.filter(p => p.category === selectedCategory)
        : CRAWL_PRESETS;

    return (
        <div className="space-y-3">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 rounded-lg hover:border-indigo-400/50 transition-all group"
            >
                <span className="flex items-center gap-2 text-indigo-300 font-medium">
                    <Sparkles className="w-4 h-4" />
                    Quick Presets
                </span>
                {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-indigo-400" />
                ) : (
                    <ChevronDown className="w-4 h-4 text-indigo-400" />
                )}
            </button>

            {isExpanded && (
                <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                    {/* Category filters */}
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`px-3 py-1.5 text-xs rounded-full font-medium transition-all ${!selectedCategory
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                        >
                            All
                        </button>
                        {PRESET_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-3 py-1.5 text-xs rounded-full font-medium transition-all ${selectedCategory === cat.id
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                                    }`}
                            >
                                {cat.emoji} {cat.name}
                            </button>
                        ))}
                    </div>

                    {/* Preset grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                        {filteredPresets.map(preset => (
                            <button
                                key={preset.id}
                                onClick={() => applyPreset(preset)}
                                className="text-left p-3 bg-slate-800/60 hover:bg-slate-700/70 border border-slate-700 hover:border-indigo-500/50 rounded-lg transition-all group"
                            >
                                <p className="font-medium text-sm text-slate-200 group-hover:text-indigo-300 transition-colors truncate">
                                    {preset.name}
                                </p>
                                <p className="text-xs text-slate-500 truncate mt-0.5">
                                    {preset.description}
                                </p>
                            </button>
                        ))}
                    </div>

                    <p className="text-xs text-slate-600 italic">
                        Click a preset to apply its configuration. Your output filename will be preserved.
                    </p>
                </div>
            )}
        </div>
    );
};

export default PresetSelector;
