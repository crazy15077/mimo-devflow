'use client';

interface ReviewPanelProps {
  reviews: Array<{ id: string; content: string; streaming: boolean; timestamp: number }>;
}

export function ReviewPanel({ reviews }: ReviewPanelProps) {
  if (reviews.length === 0) {
    return (
      <div className="glass-card p-6 flex items-center justify-center min-h-[300px]">
        <div className="text-center text-slate-500">
          <div className="text-4xl mb-3 animate-float">🤖</div>
          <p className="text-sm">MiMo V2.5 Pro is ready</p>
          <p className="text-xs mt-1">Paste code or a commit URL to get AI-powered review</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 space-y-4 max-h-[600px] overflow-y-auto">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        Review Output
        {reviews.some(r => r.streaming) && <span className="streaming-dot" />}
      </h2>
      {reviews.map(review => (
        <div key={review.id} className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
          <pre className="text-sm text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
            {review.content}
            {review.streaming && <span className="inline-block w-1.5 h-4 bg-orange-400 animate-pulse ml-0.5" />}
          </pre>
        </div>
      ))}
    </div>
  );
}
