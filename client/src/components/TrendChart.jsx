import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts';

function formatWeek(w) {
  return w?.split('-')[1] || w;
}

function formatMonth(m) {
  if (!m) return m;
  const [, month] = m.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return months[parseInt(month, 10) - 1] || m;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  if (val == null) return null;
  const status = val >= 4 ? 'Strong' : val >= 3 ? 'Moderate' : 'Needs attention';
  const color  = val >= 4 ? 'text-teal-700' : val >= 3 ? 'text-amber-600' : 'text-red-600';
  return (
    <div className="bg-white border border-slate-200 rounded shadow-lg px-3 py-2.5 text-xs">
      <p className="font-semibold text-slate-500 mb-1">{label}</p>
      <p className="font-bold text-slate-900">Average score: {val?.toFixed(2)} / 5</p>
      <p className={`font-medium mt-0.5 ${color}`}>{status}</p>
    </div>
  );
}

// Align per-category trend data to the overall trend's x-axis.
// Periods with no category data become null so the x-axis stays consistent.
function alignToOverall(overall, categoryData, key) {
  const catMap = new Map((categoryData || []).map(r => [r[key], r]));
  return (overall || []).map(r => {
    const match = catMap.get(r[key]);
    return { [key]: r[key], avgScore: match ? match.avgScore : null, respondentCount: match ? match.respondentCount : 0 };
  });
}

export default function TrendChart({
  weeklyTrend,
  monthlyTrend,
  categoryTrends,
  selectedCategoryId,
  selectedCategoryName,
  onClearFilter,
}) {
  const [view, setView] = useState('weekly');

  const key       = view === 'weekly' ? 'week'  : 'month';
  const formatter = view === 'weekly' ? formatWeek : formatMonth;

  const overallData = view === 'weekly' ? weeklyTrend : monthlyTrend;

  const catData = selectedCategoryId && categoryTrends?.[selectedCategoryId]
    ? (view === 'weekly'
        ? alignToOverall(weeklyTrend,  categoryTrends[selectedCategoryId].weeklyTrend,  'week')
        : alignToOverall(monthlyTrend, categoryTrends[selectedCategoryId].monthlyTrend, 'month'))
    : null;

  const data = catData ?? overallData;

  const chartData = (data || []).map(row => ({
    label: formatter(row[key]),
    avgScore: row.avgScore,
    respondents: row.respondentCount,
  }));

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">

      {/* Header row */}
      <div className="flex items-start justify-between mb-1">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-slate-800 text-sm">Engagement Trend</h3>
            {selectedCategoryId && selectedCategoryName && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-100 text-slate-700 border border-slate-300 rounded px-2.5 py-0.5">
                {selectedCategoryName}
                <button
                  onClick={onClearFilter}
                  className="text-slate-400 hover:text-slate-700 leading-none"
                  aria-label="Clear category filter"
                >
                  ×
                </button>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {selectedCategoryId
              ? 'Filtered by category — click × to show all'
              : 'Click a category card above to filter · score 1–5'}
          </p>
        </div>

        {/* Week / Month toggle */}
        <div className="flex gap-1 bg-slate-100 rounded p-1 shrink-0">
          {['weekly', 'monthly'].map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`text-xs px-3 py-1 rounded transition-colors capitalize font-medium
                ${view === v ? 'bg-white shadow-sm text-slate-800 border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-5 text-xs mt-4 mb-5 text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-teal-400 inline-block"/>
          4–5 Strong
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-400 inline-block"/>
          3 Moderate
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-400 inline-block"/>
          1–2 Needs attention
        </span>
        <span className="flex items-center gap-1.5 text-amber-500 font-medium">
          — — Minimum threshold (3.0)
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="text-center text-slate-400 py-10 text-sm">No data available</div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }}/>
            <YAxis
              domain={[1, 5]}
              ticks={[1, 2, 3, 4, 5]}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickFormatter={v => `${v}`}
              label={{ value: 'Score', angle: -90, position: 'insideLeft', offset: -2, style: { fontSize: 10, fill: '#cbd5e1' } }}
            />
            <Tooltip content={<CustomTooltip/>}/>
            <ReferenceLine
              y={3}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              label={{ value: 'Min threshold', position: 'right', fill: '#f59e0b', fontSize: 10 }}
            />
            <Line
              type="monotone"
              dataKey="avgScore"
              stroke="#1e40af"
              strokeWidth={2}
              dot={{ r: 3.5, fill: '#1e40af', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#1e40af' }}
              connectNulls
              name="Avg Score"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
