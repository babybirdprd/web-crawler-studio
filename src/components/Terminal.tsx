
"use client";

import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
    logs: LogEntry[];
}

const Terminal: React.FC<TerminalProps> = ({ logs }) => {
    const terminalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="bg-black/80 rounded-lg border border-slate-700 h-64 overflow-hidden flex flex-col font-mono text-xs shadow-2xl">
            <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
                <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                </div>
                <span className="text-slate-400 font-medium ml-2">Crawler Output Console</span>
            </div>
            <div
                ref={terminalRef}
                className="flex-1 overflow-y-auto p-4 space-y-1 scroll-smooth"
            >
                {logs.length === 0 ? (
                    <div className="text-slate-500 italic">No activity logs yet. Configure and start crawl...</div>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                            <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                            <span className={`
                ${log.level === 'info' ? 'text-blue-400' : ''}
                ${log.level === 'warn' ? 'text-yellow-400' : ''}
                ${log.level === 'error' ? 'text-red-400' : ''}
              `}>
                                {log.level.toUpperCase()}:
                            </span>
                            <span className="text-slate-300 break-all">{log.message}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Terminal;
