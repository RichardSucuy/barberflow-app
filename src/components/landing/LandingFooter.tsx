'use client';

export function LandingFooter() {
  return (
    <footer className="w-full z-10 py-8">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-[1px] bg-slate-800" />

        <p className="text-[9px] text-slate-500 uppercase tracking-[0.2em]">
          Software de control interno para Barberías • 2026
        </p>

        <div
          className="
            flex items-center gap-2 
            px-3 py-1 
            rounded-full 
            bg-emerald-500/5 
            border border-emerald-500/10
          "
        >
          <span className="relative flex h-1 w-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1 w-1 bg-emerald-500"></span>
          </span>

          <span className="text-[9px] text-emerald-500/70 font-bold tracking-widest uppercase">
            Engine Ready
          </span>
        </div>
      </div>
    </footer>
  );
}