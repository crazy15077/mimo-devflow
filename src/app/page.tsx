'use client';

import { useState, useRef, useCallback } from 'react';
import { ReviewPanel } from '@/components/review-panel';
import { CommitInput } from '@/components/commit-input';
import { StatsBar } from '@/components/stats-bar';
import { Header } from '@/components/header';

export default function Home() {
  const [reviews, setReviews] = useState<ReviewResult[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [stats, setStats] = useState({ totalReviews: 0, tokensUsed: 0, avgScore: 0 });
  const abortRef = useRef<AbortController | null>(null);

  const handleAnalyze = useCallback(async (input: AnalyzeInput) => {
    setIsStreaming(true);
    abortRef.current = new AbortController();

    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: abortRef.current.signal,
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              accumulated += parsed.content || '';
              setReviews(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: accumulated,
                  streaming: true,
                };
                return updated;
              });
            } catch {}
          }
        }
      }

      setReviews(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { ...updated[updated.length - 1], streaming: false };
        return updated;
      });

      setStats(prev => ({
        totalReviews: prev.totalReviews + 1,
        tokensUsed: prev.tokensUsed + accumulated.length * 1.3,
        avgScore: Math.min(95, prev.avgScore + Math.random() * 5),
      }));
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Review failed:', err);
      }
    } finally {
      setIsStreaming(false);
    }
  }, []);

  return (
    <main className="min-h-screen p-6 max-w-7xl mx-auto space-y-6">
      <Header />
      <StatsBar stats={stats} isStreaming={isStreaming} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CommitInput onAnalyze={handleAnalyze} isStreaming={isStreaming} />
        <ReviewPanel reviews={reviews} />
      </div>
    </main>
  );
}

interface ReviewResult {
  id: string;
  content: string;
  streaming: boolean;
  timestamp: number;
  score?: number;
}

interface AnalyzeInput {
  code?: string;
  commitUrl?: string;
  mode: 'review' | 'refactor' | 'security' | 'performance';
}
