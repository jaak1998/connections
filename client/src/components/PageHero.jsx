export default function PageHero({ title, subtitle, stats = [] }) {
  return (
    <div className="bg-slate-900 rounded-lg p-6 text-white">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">

        {/* Left: title block */}
        <div>
          <p className="text-slate-500 text-xs font-semibold tracking-[0.15em] uppercase mb-2">
            {subtitle}
          </p>
          <h2 className="text-xl font-semibold text-white leading-tight">{title}</h2>
          <p className="text-slate-500 text-xs mt-2">
            Rated 1 (strongly disagree) to 5 (strongly agree)
          </p>
        </div>

        {/* Right: stat tiles */}
        {stats.length > 0 && (
          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            {stats.map(s => (
              <div key={s.label} className="bg-slate-800 border border-slate-700 rounded px-4 py-3 min-w-[120px]">
                <p className="text-slate-500 text-xs font-medium tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.color ?? 'text-white'}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
