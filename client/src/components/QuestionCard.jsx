import { useState } from 'react';

const SCORES = [
  { value: 1, label: 'Strongly Disagree', selected: 'border-red-300 bg-red-50 text-red-800',       num: 'bg-red-100 text-red-700 border-red-300' },
  { value: 2, label: 'Disagree',          selected: 'border-red-200 bg-red-50 text-red-600',       num: 'bg-red-50 text-red-400 border-red-200' },
  { value: 3, label: 'Neutral',           selected: 'border-amber-300 bg-amber-50 text-amber-800', num: 'bg-amber-100 text-amber-700 border-amber-300' },
  { value: 4, label: 'Agree',             selected: 'border-teal-300 bg-teal-50 text-teal-800',    num: 'bg-teal-100 text-teal-700 border-teal-300' },
  { value: 5, label: 'Strongly Agree',    selected: 'border-teal-400 bg-teal-50 text-teal-900',   num: 'bg-teal-200 text-teal-800 border-teal-400' },
];

const UNSELECTED = 'border-slate-100 bg-white text-slate-700 hover:border-slate-200 hover:bg-slate-50/80';

export default function QuestionCard({ question, progress, onSubmit, submitting }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-7">

      {/* Progress */}
      {progress && (
        <div className="mb-6">
          <div className="flex justify-between text-[11px] text-slate-400 mb-2 font-semibold">
            <span>{progress.total > 1 ? `Day ${progress.current} of ${progress.total}` : 'Today\'s Check-in'}</span>
            <span>{Math.round((progress.current / progress.total) * 100)}% complete</span>
          </div>
          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Question text */}
      <div className="mb-6">
        <p className="text-[10px] font-semibold text-slate-400 tracking-[0.14em] uppercase mb-2">
          {question.categoryName || "Today's Question"}
        </p>
        <h2 className="text-base font-semibold text-slate-900 leading-relaxed tracking-tight">{question.text}</h2>
      </div>

      {/* Score options */}
      <div className="space-y-2 mb-6">
        {SCORES.map(s => (
          <button
            key={s.value}
            onClick={() => setSelected(s.value)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all duration-150 text-left
              ${selected === s.value ? s.selected : UNSELECTED}`}
          >
            <span className={`w-6 h-6 rounded-lg border flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors
              ${selected === s.value ? s.num : 'border-slate-200 text-slate-400 bg-white'}`}>
              {s.value}
            </span>
            <span className="text-sm font-medium flex-1">{s.label}</span>
            {selected === s.value && (
              <svg className="w-4 h-4 shrink-0 opacity-60" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
              </svg>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={() => selected && onSubmit(selected)}
        disabled={selected === null || submitting}
        className="w-full bg-slate-900 text-white rounded-xl px-4 py-3 font-semibold text-sm
          hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150"
      >
        {submitting ? 'Submitting…' : 'Submit Response'}
      </button>
    </div>
  );
}
