// Shared helper – compare the most recent 3 weeks against the 3 weeks before them.
// This matches what the eye sees in the chart rather than averaging across all 12 weeks.
export function computeTrendDir(weeklyTrend) {
  if (!weeklyTrend || weeklyTrend.length < 4) return 'neutral';
  const sorted = [...weeklyTrend].sort((a, b) => a.week.localeCompare(b.week));
  const n = Math.min(3, Math.floor(sorted.length / 2));
  const recent = sorted.slice(-n);
  const older  = sorted.slice(-n * 2, -n);
  if (older.length === 0) return 'neutral';
  const recentAvg = recent.reduce((s, w) => s + w.avgScore, 0) / n;
  const olderAvg  = older.reduce((s, w) => s + w.avgScore, 0) / older.length;
  const delta = recentAvg - olderAvg;
  if (delta > 0.15) return 'up';
  if (delta < -0.15) return 'down';
  return 'neutral';
}

function TrendChip({ category }) {
  const arrow = category.trend === 'up' ? '↑' : category.trend === 'down' ? '↓' : '→';
  const arrowColor = category.trend === 'up' ? 'text-teal-600' : category.trend === 'down' ? 'text-red-500' : 'text-slate-400';
  return (
    <div className="flex items-center gap-1.5 bg-white/70 border border-amber-200 rounded-xl px-3 py-1.5">
      <span className="text-[11px] font-semibold text-slate-700">{category.categoryName}</span>
      <span className="text-[11px] font-bold text-red-600">{category.avgScore.toFixed(1)}</span>
      <span className={`text-[11px] font-bold leading-none ${arrowColor}`}>{arrow}</span>
    </div>
  );
}

export default function InsightPanel({ categoryScores, categoryTrends }) {
  if (!categoryScores?.length) return null;

  const enriched = categoryScores.map(cat => ({
    ...cat,
    trend: computeTrendDir(categoryTrends?.[cat.categoryId]?.weeklyTrend),
  }));

  const sorted  = [...enriched].sort((a, b) => a.avgScore - b.avgScore);
  const best    = [...enriched].sort((a, b) => b.avgScore - a.avgScore)[0];

  const issues  = sorted.filter(c => c.avgScore < 3 || (c.trend === 'down' && c.avgScore < 3.5));
  const urgent  = issues.slice(0, 2);
  const allGood = issues.length === 0;

  let narrative;
  if (allGood) {
    narrative = `Your team is performing well across all areas. ${best.categoryName} is your strongest category at ${best.avgScore.toFixed(1)}/5.`;
  } else if (urgent.length === 1) {
    const c = urgent[0];
    narrative = c.trend === 'down'
      ? `Your biggest concern is ${c.categoryName} (${c.avgScore.toFixed(1)}/5), which has been declining over recent weeks and needs your attention.`
      : `${c.categoryName} needs attention — scores are sitting at ${c.avgScore.toFixed(1)}/5, below the engagement threshold of 3.0.`;
  } else {
    const [a, b] = urgent;
    const aLabel = `${a.categoryName} (${a.avgScore.toFixed(1)}/5${a.trend === 'down' ? ', declining' : ''})`;
    const bLabel = `${b.categoryName} (${b.avgScore.toFixed(1)}/5${b.trend === 'down' ? ', declining' : ''})`;
    narrative = `Your biggest concerns are ${aLabel} and ${bLabel}. Both are below the engagement threshold.`;
  }

  return (
    <div className={`rounded-2xl border p-5 ${allGood ? 'bg-teal-50 border-teal-100' : 'bg-amber-50 border-amber-100'}`}>
      <div className="flex items-start gap-3.5">
        {/* Icon */}
        <div className={`mt-0.5 shrink-0 w-7 h-7 rounded-xl flex items-center justify-center
          ${allGood ? 'bg-teal-100' : 'bg-amber-100'}`}>
          {allGood ? (
            <svg className="w-4 h-4 text-teal-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
          ) : (
            <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className={`text-[10px] font-semibold tracking-[0.12em] uppercase mb-1.5
            ${allGood ? 'text-teal-700' : 'text-amber-700'}`}>
            {allGood ? 'Team Intelligence' : 'Needs Your Attention'}
          </p>
          <p className={`text-sm leading-relaxed font-medium ${allGood ? 'text-teal-900' : 'text-slate-800'}`}>
            {narrative}
          </p>

          {!allGood && urgent.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {urgent.map(c => <TrendChip key={c.categoryId} category={c} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
