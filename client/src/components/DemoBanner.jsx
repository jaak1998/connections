export default function DemoBanner() {
  return (
    <div className="bg-blue-900 text-blue-200 text-center text-xs font-medium py-2 px-4 tracking-wide border-b border-blue-800">
      Demo mode — up to 5 questions available &nbsp;·&nbsp; Press{' '}
      <kbd className="bg-blue-800 border border-blue-700 rounded px-1.5 py-0.5 font-mono text-xs text-blue-200">
        Ctrl+D
      </kbd>{' '}
      for demo controls
    </div>
  );
}
