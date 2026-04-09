const BAR_COLOR = [
  'bg-red-500',
  'bg-red-300',
  'bg-amber-400',
  'bg-teal-400',
  'bg-teal-600',
];
const COUNT_COLOR = [
  'text-red-600',
  'text-red-400',
  'text-amber-600',
  'text-teal-600',
  'text-teal-700',
];

const TREND_CONFIG = {
  up:      { arrow: '↑', color: 'text-teal-600',  label: 'improving' },
  down:    { arrow: '↓', color: 'text-red-500',   label: 'declining' },
  neutral: { arrow: '→', color: 'text-slate-400', label: 'stable'    },
};

function badge(avg) {
  if (avg >= 4) return { dot: 'bg-teal-500',  label: 'Strong',          ring: 'border-teal-200 bg-teal-50 text-teal-700',   bar: 'bg-teal-500' };
  if (avg >= 3) return { dot: 'bg-amber-400', label: 'Moderate',         ring: 'border-amber-200 bg-amber-50 text-amber-700', bar: 'bg-amber-400' };
  return          { dot: 'bg-red-500',   label: 'Needs attention',   ring: 'border-red-200 bg-red-50 text-red-600',       bar: 'bg-red-400' };
}

export default function CategoryScoreCard({ category, onClick, isSelected, trend = 'neutral' }) {
  const { categoryName, avgScore, totalResponses, distribution } = category;

  const dist = [0, 1, 2, 3, 4].map(i =>
    distribution && distribution[i] != null ? Number(distribution[i]) : 0
  );

  const total    = dist.reduce((s, n) => s + n, 0) || 1;
  const maxCount = Math.max(...dist, 1);
  const style    = badge(avgScore);
  const trendCfg = TREND_CONFIG[trend] ?? TREND_CONFIG.neutral;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border flex flex-col gap-4 p-5 transition-all duration-200
        ${onClick ? 'cursor-pointer' : ''}
        ${isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
          : 'border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200'
        }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-slate-800 text-sm leading-snug">{categoryName}</h3>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
            <span className="text-[11px] text-slate-400 font-medium">{style.label}</span>
            <span className="text-slate-200 text-xs">·</span>
            <span className={`text-[11px] font-semibold ${trendCfg.color}`} title={trendCfg.label}>
              {trendCfg.arrow} {trendCfg.label}
            </span>
          </div>
        </div>
        <span className={`text-sm font-bold px-2.5 py-1 rounded-full border shrink-0 ${style.ring}`}>
          {avgScore.toFixed(1)}<span className="font-normal opacity-60 text-xs"> /5</span>
        </span>
      </div>

      {/* Distribution chart */}
      <div>
        <p className="text-[10px] font-semibold text-slate-400 tracking-[0.12em] uppercase mb-3">
          Response Distribution
        </p>
        <div className="flex items-end gap-2" style={{ height: '64px' }}>
          {dist.map((count, i) => {
            const pct  = Math.round((count / maxCount) * 100);
            const barH = count > 0 ? Math.max(pct, 10) : 3;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                <span className={`text-[10px] font-bold leading-none ${count > 0 ? COUNT_COLOR[i] : 'text-slate-200'}`}>
                  {count > 0 ? `${Math.round((count / total) * 100)}%` : '—'}
                </span>
                <div
                  className={`w-full rounded-sm transition-all duration-300 ${count > 0 ? BAR_COLOR[i] : 'bg-slate-100'}`}
                  style={{ height: `${barH}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex gap-2 mt-2">
          {[1, 2, 3, 4, 5].map(n => (
            <div key={n} className="flex-1 text-center text-[10px] font-semibold text-slate-300">{n}</div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-slate-300 mt-0.5 px-0.5">
          <span>Strongly disagree</span>
          <span>Strongly agree</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-50 text-[11px] text-slate-400">
        <span>{totalResponses.toLocaleString()} responses</span>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${style.bar}`}
              style={{ width: `${((avgScore - 1) / 4) * 100}%` }}
            />
          </div>
          <span className="text-slate-300">avg</span>
        </div>
      </div>
    </div>
  );
}
