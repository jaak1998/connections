export default function PageHero({ title, subtitle, stats = [] }) {
  return (
    <div className="bg-gradient-to-br from-slate-900 to-[#0e2444] rounded-2xl p-7 text-white shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">

        {/* Left: title block */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-0.5 h-4 bg-blue-400 rounded-full" />
            <p className="text-blue-300/90 text-[10px] font-semibold tracking-[0.18em] uppercase">
              {subtitle}
            </p>
          </div>
          <h2 className="text-2xl font-bold text-white leading-tight tracking-tight">{title}</h2>
          <p className="text-slate-400 text-xs mt-2">
            Rated 1 (strongly disagree) to 5 (strongly agree)
          </p>
        </div>

        {/* Right: stat tiles */}
        {stats.length > 0 && (
          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            {stats.map(s => (
              <div key={s.label} className="bg-white/[0.07] border border-white/10 rounded-xl px-5 py-3.5 min-w-[130px] backdrop-blur-sm">
                <p className="text-slate-400 text-[10px] font-semibold tracking-[0.1em] uppercase">{s.label}</p>
                <p className={`text-2xl font-bold mt-1.5 tracking-tight ${s.color ?? 'text-white'}`}>{s.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
