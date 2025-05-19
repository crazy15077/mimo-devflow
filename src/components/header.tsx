'use client';

export function Header() {
  return (
    <header className="flex items-center justify-between py-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl mimo-gradient flex items-center justify-center font-bold text-lg">
          M
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">MiMo DevFlow</h1>
          <p className="text-xs text-slate-400">Powered by Xiaomi MiMo V2.5 Pro</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="streaming-dot" />
        <span>Model: MiMo-V2.5-Pro</span>
        <span className="text-slate-600">|</span>
        <span>Streaming: SSE</span>
      </div>
    </header>
  );
}
