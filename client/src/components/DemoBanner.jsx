export default function DemoBanner() {
  return (
    <div className="bg-slate-800 text-slate-300 text-center text-xs font-medium py-2 px-4 tracking-wide border-b border-slate-700">
      Demo mode — up to 5 questions available &nbsp;·&nbsp; Press{' '}
      <kbd className="bg-slate-700 border border-slate-600 rounded px-1.5 py-0.5 font-mono text-xs text-slate-300">
        Ctrl+D
      </kbd>{' '}
      for demo controls
    </div>
  );
}
