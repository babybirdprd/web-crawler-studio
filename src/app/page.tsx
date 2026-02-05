
"use client";

import React, { useState, useRef } from 'react';
import { Play, Square, Download, Settings, BarChart3, AlertCircle, Bot, List, Zap, Link2 } from 'lucide-react';
import ConfigForm from '@/components/ConfigForm';
import Terminal from '@/components/Terminal';
import PresetSelector from '@/components/PresetSelector';
import { CrawlerConfig, AppStatus, LogEntry, CrawlResult, ProgressEvent } from '@/types';
import { DEFAULT_CONFIG, API_BASE_URL } from '@/constants';

export default function Home() {
  const [config, setConfig] = useState<CrawlerConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [results, setResults] = useState<CrawlResult[]>([]);

  // New streaming state
  const [pagesCrawled, setPagesCrawled] = useState<number>(0);
  const [totalTokens, setTotalTokens] = useState<number>(0);
  const [pendingUrls, setPendingUrls] = useState<number>(0);
  const [queuedUrls, setQueuedUrls] = useState<string[]>([]);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [detectedSitemap, setDetectedSitemap] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const addLog = (message: string, level: LogEntry['level'] = 'info') => {
    setLogs(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      level,
      message
    }]);
  };

  const handleStartCrawl = async () => {
    setStatus(AppStatus.CRAWLING);
    setLogs([]);
    setResults([]);
    setPagesCrawled(0);
    setTotalTokens(0);
    setPendingUrls(0);
    setQueuedUrls([]);
    setCurrentUrl('');
    setDetectedSitemap(null);

    addLog(`🚀 Initiating streaming crawl for ${config.url}...`, 'info');

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`${API_BASE_URL}/crawl/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response stream available');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

        for (const line of lines) {
          try {
            const event: ProgressEvent = JSON.parse(line.replace('data: ', ''));

            switch (event.type) {
              case 'page':
                setPagesCrawled(event.data.pagesCrawled || 0);
                setTotalTokens(event.data.totalTokens || 0);
                setCurrentUrl(event.data.currentUrl || '');
                addLog(`📄 Page ${event.data.pagesCrawled}/${event.data.maxPages}: ${event.data.title}`, 'info');
                break;

              case 'queue':
                setQueuedUrls(event.data.queuedUrls || []);
                setPendingUrls(event.data.pendingCount || 0);
                break;

              case 'sitemap':
                if (event.data.sitemapDetected) {
                  setDetectedSitemap(event.data.sitemapUrl || null);
                  addLog(`🗺️ Sitemap detected: ${event.data.sitemapUrl}`, 'info');
                }
                break;

              case 'complete':
                setResults(event.data.results || []);
                setStatus(AppStatus.SUCCESS);
                addLog(`✅ Crawl complete! ${event.data.pagesCrawled} pages indexed, ${event.data.totalTokens?.toLocaleString()} tokens`, 'info');
                break;

              case 'error':
                setStatus(AppStatus.ERROR);
                addLog(`❌ Error: ${event.data.error}`, 'error');
                break;
            }
          } catch (parseError) {
            // Skip malformed events
          }
        }
      }

    } catch (error: any) {
      if (error.name === 'AbortError') {
        addLog('⏹️ Crawl stopped by user.', 'warn');
        setStatus(AppStatus.IDLE);
      } else {
        console.error(error);
        setStatus(AppStatus.ERROR);
        addLog(`❌ Error during crawl: ${error.message}`, 'error');
      }
    }
  };

  const handleStopCrawl = () => {
    abortControllerRef.current?.abort();
    setStatus(AppStatus.IDLE);
  };

  const downloadResults = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", config.outputFileName);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Bot className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">GPT Crawler Studio</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Knowledge Extraction Toolkit</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {status === AppStatus.CRAWLING ? (
            <button
              onClick={handleStopCrawl}
              className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all shadow-lg shadow-red-900/20"
            >
              <Square className="w-4 h-4 fill-current" /> Stop
            </button>
          ) : (
            <button
              onClick={handleStartCrawl}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-all shadow-lg shadow-indigo-900/20"
            >
              <Play className="w-4 h-4 fill-current" /> Start Crawl
            </button>
          )}
          {results.length > 0 && (
            <button
              onClick={downloadResults}
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg font-semibold transition-all"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 p-6 overflow-hidden">
        {/* Left Side: Config & Stats */}
        <div className="w-full md:w-1/2 flex flex-col gap-6 overflow-y-auto pr-2">
          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl space-y-4">
            <PresetSelector config={config} onChange={setConfig} />
            <ConfigForm
              config={config}
              onChange={setConfig}
            />
          </section>

          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-slate-300 font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" /> Session Statistics
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-black/40 p-4 rounded-xl border border-slate-700/50">
                <p className="text-slate-500 text-sm font-medium">Pages Indexed</p>
                <p className="text-3xl font-bold text-white">{pagesCrawled}</p>
              </div>
              <div className="bg-black/40 p-4 rounded-xl border border-slate-700/50">
                <p className="text-slate-500 text-sm font-medium flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Est. Tokens
                </p>
                <p className="text-2xl font-bold text-emerald-400">{totalTokens.toLocaleString()}</p>
              </div>
              <div className="bg-black/40 p-4 rounded-xl border border-slate-700/50">
                <p className="text-slate-500 text-sm font-medium flex items-center gap-1">
                  <List className="w-3 h-3" /> Queued
                </p>
                <p className="text-2xl font-bold text-amber-400">{pendingUrls}</p>
              </div>
              <div className="bg-black/40 p-4 rounded-xl border border-slate-700/50">
                <p className="text-slate-500 text-sm font-medium">Status</p>
                <p className={`text-lg font-bold mt-1 ${status === AppStatus.CRAWLING ? 'text-green-400 animate-pulse' :
                  status === AppStatus.ERROR ? 'text-red-400' : 'text-slate-400'
                  }`}>
                  {status}
                </p>
              </div>
            </div>

            {/* Current URL indicator */}
            {currentUrl && status === AppStatus.CRAWLING && (
              <div className="mt-4 p-3 bg-indigo-900/20 border border-indigo-500/30 rounded-lg">
                <p className="text-xs text-indigo-400 font-medium mb-1 flex items-center gap-1">
                  <Link2 className="w-3 h-3 animate-spin" /> Currently crawling:
                </p>
                <p className="text-sm text-slate-300 font-mono truncate">{currentUrl}</p>
              </div>
            )}

            {/* Sitemap detection notice */}
            {detectedSitemap && (
              <div className="mt-4 p-3 bg-emerald-900/20 border border-emerald-500/30 rounded-lg">
                <p className="text-xs text-emerald-400 font-medium">🗺️ Sitemap detected:</p>
                <p className="text-sm text-slate-300 font-mono truncate">{detectedSitemap}</p>
              </div>
            )}

            {/* URL Queue preview */}
            {queuedUrls.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-slate-500 font-medium mb-2">Recent Queue:</p>
                <div className="flex flex-wrap gap-2">
                  {queuedUrls.slice(-5).map((url, i) => (
                    <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-md font-mono truncate max-w-[200px]">
                      {new URL(url).pathname}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Side: Console & Data Preview */}
        <div className="w-full md:w-1/2 flex flex-col gap-6">
          <Terminal logs={logs} />

          <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl min-h-[400px]">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <h3 className="font-bold flex items-center gap-2 text-slate-200">
                <Settings className="w-5 h-5 text-indigo-400" /> Data Preview
              </h3>
              <span className="text-xs bg-indigo-900/30 text-indigo-400 px-3 py-1 rounded-full font-semibold border border-indigo-500/20">
                {results.length} pages
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {results.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-3">
                  <AlertCircle className="w-12 h-12 opacity-10" />
                  <p className="font-medium">Crawler idle. Waiting for data...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.map((result, i) => (
                    <div key={i} className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-4 hover:border-indigo-500/30 transition-all cursor-default group">
                      <h4 className="font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">{result.title}</h4>
                      <p className="text-xs text-indigo-500 mb-2 font-mono truncate">{result.url}</p>
                      <div className="text-sm text-slate-400 line-clamp-2 italic leading-relaxed">
                        {result.html.replace(/<[^>]*>?/gm, '').substring(0, 200)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="bg-slate-900 border-t border-slate-800 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
        <p>© 2026 GPT Crawler Studio • Production Ready</p>
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${status === AppStatus.CRAWLING ? 'bg-green-500' : 'bg-slate-700'}`}></div>
            Streaming: {API_BASE_URL}/crawl/stream
          </span>
          <span>v2.0.0-SSE</span>
        </div>
      </footer>
    </div>
  );
}
