export default function DemoBanner() {
  return (
    <div className="bg-slate-800 text-slate-400 text-center text-[11px] font-medium py-2 px-4 tracking-wide border-b border-white/[0.06]">
      Demo mode &nbsp;·&nbsp; Press{' '}
      <kbd className="bg-white/10 border border-white/10 rounded-md px-1.5 py-0.5 font-mono text-[11px] text-slate-300">
        Ctrl+D
      </kbd>{' '}
      for controls
    </div>
  );
}
