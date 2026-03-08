export default function ResponseRateDisplay({ responded, total, date }) {
  const pct = total > 0 ? Math.round((responded / total) * 100) : 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const isGood    = pct >= 80;
  const isMid     = pct >= 50;
  const ringColor = isGood ? '#0d9488' : isMid ? '#d97706' : '#dc2626';
  const textColor = isGood ? 'text-teal-700'  : isMid ? 'text-amber-600' : 'text-red-600';
  const bgColor   = isGood ? 'bg-teal-50 border-teal-200' : isMid ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200';
  const notYet    = total - responded;
  const message   = responded === total
    ? 'All employees have checked in today'
    : notYet === 1 ? '1 person has not responded yet'
    : `${notYet} people have not responded yet`;

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <p className="text-xs font-semibold text-slate-400 tracking-[0.12em] uppercase mb-5">
        Today's Response Rate
      </p>

      <div className="flex items-center gap-8">
        {/* Ring chart */}
        <div className="relative shrink-0">
          <svg width="88" height="88" className="rotate-[-90deg]">
            <circle cx="44" cy="44" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="8"/>
            <circle
              cx="44" cy="44" r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.6s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-slate-800">{pct}%</span>
          </div>
        </div>

        {/* Text */}
        <div className="flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-bold text-slate-900">{responded}</span>
            <span className="text-slate-400 text-xl font-light">/ {total}</span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">employees responded</p>
          <div className={`inline-flex items-center gap-1.5 mt-3 px-2.5 py-1 rounded border text-xs font-medium ${bgColor} ${textColor}`}>
            {responded === total
              ? <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              : <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/></svg>
            }
            {message}
          </div>
          <p className="text-xs text-slate-400 mt-2 font-medium">{date}</p>
        </div>
      </div>
    </div>
  );
}
