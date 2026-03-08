import { useEffect, useRef } from 'react';

const BAR_COLOR  = ['bg-red-500', 'bg-red-300', 'bg-amber-400', 'bg-teal-400', 'bg-teal-600'];
const TEXT_COLOR = ['text-red-600', 'text-red-400', 'text-amber-600', 'text-teal-600', 'text-teal-700'];

function scoreBadge(avg) {
  if (avg >= 4) return { ring: 'border-teal-200 bg-teal-50 text-teal-700',   bar: 'bg-teal-500',  label: 'Strong' };
  if (avg >= 3) return { ring: 'border-amber-200 bg-amber-50 text-amber-700', bar: 'bg-amber-400', label: 'Moderate' };
  return          { ring: 'border-red-200 bg-red-50 text-red-700',            bar: 'bg-red-400',   label: 'Needs attention' };
}

function QuestionCard({ question, index }) {
  const { questionText, avgScore, totalResponses, distribution } = question;
  const dist     = [0, 1, 2, 3, 4].map(i => (distribution?.[i] != null ? Number(distribution[i]) : 0));
  const total    = dist.reduce((s, n) => s + n, 0) || 1;
  const maxCount = Math.max(...dist, 1);
  const style    = scoreBadge(avgScore);

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-4 flex flex-col gap-3">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="shrink-0 w-5 h-5 rounded bg-slate-100 text-slate-500 text-xs font-bold flex items-center justify-center mt-0.5">
            {index + 1}
          </span>
          <p className="text-sm text-slate-700 leading-snug">{questionText}</p>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-1">
          <span className={`text-sm font-bold px-2 py-1 rounded border ${style.ring}`}>
            {avgScore.toFixed(1)}<span className="font-normal opacity-60"> /5</span>
          </span>
          <span className="text-xs text-slate-400">{style.label}</span>
        </div>
      </div>

      {/* Distribution bars */}
      <div>
        <div className="flex items-end gap-1.5" style={{ height: '48px' }}>
          {dist.map((count, i) => {
            const pct  = Math.round((count / maxCount) * 100);
            const barH = count > 0 ? Math.max(pct, 10) : 3;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 h-full">
                <span className={`text-xs font-semibold leading-none ${count > 0 ? TEXT_COLOR[i] : 'text-slate-300'}`}>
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
        <div className="flex gap-1.5 mt-1.5">
          {[1, 2, 3, 4, 5].map(n => (
            <div key={n} className="flex-1 text-center text-xs font-semibold text-slate-400">{n}</div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-300 mt-0.5">
          <span>Strongly disagree</span>
          <span>Strongly agree</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-400">
        <span>{totalResponses.toLocaleString()} responses</span>
        <div className="flex items-center gap-2">
          <div className="w-14 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${style.bar}`}
              style={{ width: `${((avgScore - 1) / 4) * 100}%` }}
            />
          </div>
          <span>avg</span>
        </div>
      </div>
    </div>
  );
}

export default function CategoryDrillDown({
  questionScores,
  selectedCategoryId,
  selectedCategoryName,
  onClose,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (selectedCategoryId && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedCategoryId]);

  if (!selectedCategoryId) return null;

  const questions = (questionScores || []).filter(q => q.categoryId === selectedCategoryId);
  if (questions.length === 0) return null;

  return (
    <div ref={panelRef} className="bg-white rounded-lg border border-slate-900 p-6">

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-xs font-semibold text-slate-400 tracking-[0.12em] uppercase mb-1">
            Question Breakdown
          </p>
          <h3 className="font-semibold text-slate-900">
            {selectedCategoryName}
            <span className="ml-2 text-slate-400 font-normal text-sm">
              — {questions.length} questions
            </span>
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 text-xl leading-none px-1 mt-0.5"
          aria-label="Close drill-down"
        >
          ×
        </button>
      </div>

      {/* Question cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {questions.map((q, i) => (
          <QuestionCard key={q.questionId} question={q} index={i}/>
        ))}
      </div>
    </div>
  );
}
