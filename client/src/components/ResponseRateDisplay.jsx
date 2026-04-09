export default function ResponseRateDisplay({ responded, total, date, trend }) {
  const pct = total > 0 ? Math.round((responded / total) * 100) : 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const isGood    = pct >= 80;
  const isMid     = pct >= 50;
  const ringColor = isGood ? '#0d9488' : isMid ? '#d97706' : '#dc2626';
  const textColor = isGood ? 'text-teal-700'  : isMid ? 'text-amber-600' : 'text-red-600';
  const pillStyle = isGood
    ? 'bg-teal-50 border-teal-100 text-teal-700'
    : isMid
    ? 'bg-amber-50 border-amber-100 text-amber-700'
    : 'bg-red-50 border-red-100 text-red-600';
  const notYet  = total - responded;
  const message = responded === total
    ? 'All employees have checked in'
    : notYet === 1 ? '1 person yet to respond'
    : `${notYet} people yet to respond`;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <p className="text-[10px] font-semibold text-slate-400 tracking-[0.12em] uppercase mb-5">
        Today's Response Rate
      </p>

      <div className="flex items-center gap-8">
        {/* Ring chart */}
        <div className="relative shrink-0">
          <svg width="84" height="84" className="rotate-[-90deg]">
            <circle cx="42" cy="42" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="7"/>
            <circle
              cx="42" cy="42" r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="7"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-base font-bold ${textColor}`}>{pct}%</span>
          </div>
        </div>

        {/* Text */}
        <div className="flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-bold text-slate-900 tracking-tight">{responded}</span>
            <span className="text-slate-300 text-xl font-light">/ {total}</span>
          </div>
          <p className="text-sm text-slate-400 mt-0.5 font-medium">employees responded</p>
          <div className={`inline-flex items-center gap-1.5 mt-3 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${pillStyle}`}>
            {responded === total
              ? <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              : <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/></svg>
            }
            {message}
          </div>
          <div className="mt-2 space-y-0.5">
            <p className="text-[11px] text-slate-300 font-medium">{date}</p>
            {trend != null && (
              <p className={`text-[11px] font-semibold ${trend.delta > 0 ? 'text-teal-600' : trend.delta < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                {trend.delta > 0 ? '↑' : trend.delta < 0 ? '↓' : '→'}{' '}
                {trend.delta > 0 ? '+' : ''}{trend.delta} pts vs last week
                <span className="font-normal text-slate-300"> ({trend.priorPct}% → {trend.recentPct}%)</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
