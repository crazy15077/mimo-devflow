'use client';

import { useState } from 'react';

interface CommitInputProps {
  onAnalyze: (input: { code?: string; commitUrl?: string; mode: string }) => void;
  isStreaming: boolean;
}

export function CommitInput({ onAnalyze, isStreaming }: CommitInputProps) {
  const [code, setCode] = useState('');
  const [mode, setMode] = useState<string>('review');

  const modes = [
    { id: 'review', label: 'Code Review', icon: '🔍' },
    { id: 'refactor', label: 'Refactor', icon: '♻️' },
    { id: 'security', label: 'Security Audit', icon: '🛡️' },
    { id: 'performance', label: 'Performance', icon: '⚡' },
  ];

  return (
    <div className="glass-card p-6 space-y-4">
      <h2 className="text-lg font-semibold">Input</h2>
      
      <div className="flex gap-2">
        {modes.map(m => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
              mode === m.id
                ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      <textarea
        value={code}
        onChange={e => setCode(e.target.value)}
        placeholder="Paste code, diff, or commit URL here..."
        className="w-full h-48 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-orange-500/50 resize-none"
      />

      <button
        onClick={() => onAnalyze({ code, mode })}
        disabled={isStreaming || !code.trim()}
        className="w-full py-3 rounded-xl font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed mimo-gradient text-white hover:opacity-90"
      >
        {isStreaming ? 'Analyzing with MiMo...' : 'Analyze with MiMo V2.5 Pro'}
      </button>
    </div>
  );
}
