'use client';

interface StatsBarProps {
  stats: { totalReviews: number; tokensUsed: number; avgScore: number };
  isStreaming: boolean;
}

export function StatsBar({ stats, isStreaming }: StatsBarProps) {
  return (
    <div className="glass-card p-4 flex items-center justify-between">
      <div className="flex gap-8">
        <Stat label="Reviews Today" value={stats.totalReviews.toString()} />
        <Stat label="Tokens Used" value={formatTokens(stats.tokensUsed)} />
        <Stat label="Avg Quality" value={`${stats.avgScore.toFixed(0)}%`} />
        <Stat label="Model" value="MiMo V2.5 Pro" highlight />
      </div>
      {isStreaming && (
        <div className="flex items-center gap-2 text-sm text-green-400">
          <span className="streaming-dot" />
          Streaming response...
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="text-center">
      <div className={`text-lg font-semibold ${highlight ? 'text-orange-400' : 'text-white'}`}>{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toFixed(0);
}
