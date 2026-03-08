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

function badge(avg) {
  if (avg >= 4) return { ring: 'border-teal-200 bg-teal-50 text-teal-700',   dot: 'bg-teal-500',  label: 'Strong' };
  if (avg >= 3) return { ring: 'border-amber-200 bg-amber-50 text-amber-700', dot: 'bg-amber-400', label: 'Moderate' };
  return          { ring: 'border-red-200 bg-red-50 text-red-700',            dot: 'bg-red-500',   label: 'Needs attention' };
}

export default function CategoryScoreCard({ category, onClick, isSelected }) {
  const { categoryName, avgScore, totalResponses, distribution } = category;

  const dist = [0, 1, 2, 3, 4].map(i =>
    distribution && distribution[i] != null ? Number(distribution[i]) : 0
  );

  const total    = dist.reduce((s, n) => s + n, 0) || 1;
  const maxCount = Math.max(...dist, 1);
  const style    = badge(avgScore);

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg border p-5 flex flex-col gap-4 transition-all
        ${onClick ? 'cursor-pointer hover:shadow-md' : ''}
        ${isSelected
          ? 'border-slate-900 ring-2 ring-slate-900 ring-offset-1'
          : 'border-slate-200 shadow-sm'
        }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm leading-snug">{categoryName}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}/>
            <span className="text-xs text-slate-400 font-medium">{style.label}</span>
          </div>
        </div>
        <span className={`text-sm font-bold px-2.5 py-1 rounded border shrink-0 ${style.ring}`}>
          {avgScore.toFixed(1)}<span className="font-normal opacity-60"> /5</span>
        </span>
      </div>

      {/* Distribution chart */}
      <div>
        <p className="text-xs font-semibold text-slate-400 tracking-[0.12em] uppercase mb-3">
          Response Distribution
        </p>
        <div className="flex items-end gap-2" style={{ height: '68px' }}>
          {dist.map((count, i) => {
            const pct  = Math.round((count / maxCount) * 100);
            const barH = count > 0 ? Math.max(pct, 12) : 3;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                <span className={`text-xs font-bold leading-none ${count > 0 ? COUNT_COLOR[i] : 'text-slate-300'}`}>
                  {count > 0 ? `${Math.round((count / total) * 100)}%` : '0%'}
                </span>
                <div
                  className={`w-full rounded-sm transition-all ${count > 0 ? BAR_COLOR[i] : 'bg-slate-100'}`}
                  style={{ height: `${barH}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="flex gap-2 mt-1.5">
          {[1, 2, 3, 4, 5].map(n => (
            <div key={n} className="flex-1 text-center text-xs font-semibold text-slate-400">{n}</div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-300 mt-0.5 px-0.5">
          <span>Strongly disagree</span>
          <span>Strongly agree</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
        <span>{totalResponses.toLocaleString()} responses</span>
        <div className="flex items-center gap-2">
          <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${avgScore >= 4 ? 'bg-teal-500' : avgScore >= 3 ? 'bg-amber-400' : 'bg-red-400'}`}
              style={{ width: `${((avgScore - 1) / 4) * 100}%` }}
            />
          </div>
          <span>avg</span>
        </div>
      </div>
    </div>
  );
}
