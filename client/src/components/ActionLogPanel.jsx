import { STATUS_CONFIG, ACTION_STATUSES } from '../hooks/useActionLog';

function StatusPill({ status, onChange }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <select
      value={status}
      onChange={e => onChange(e.target.value)}
      onClick={e => e.stopPropagation()}
      className={`text-[11px] font-semibold border rounded-lg px-2 py-1 cursor-pointer appearance-none ${cfg.color}`}
    >
      {ACTION_STATUSES.map(s => (
        <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
      ))}
    </select>
  );
}

export default function ActionLogPanel({ items, onStatusChange, onClearDone }) {
  if (!items || items.length === 0) return null;

  const order = { in_progress: 0, planned: 1, done: 2 };
  const sorted = [...items].sort((a, b) => order[a.status] - order[b.status]);
  const doneCount = items.filter(i => i.status === 'done').length;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[10px] font-semibold text-slate-400 tracking-[0.12em] uppercase mb-1">
            Action Log
          </p>
          <p className="text-sm font-bold text-slate-800 tracking-tight">
            {items.length} tracked action{items.length !== 1 ? 's' : ''}
            {doneCount > 0 && (
              <span className="ml-2 text-xs font-semibold text-teal-600">· {doneCount} complete</span>
            )}
          </p>
        </div>
        {doneCount > 0 && (
          <button
            onClick={onClearDone}
            className="text-[11px] text-slate-400 hover:text-slate-700 font-semibold border border-slate-200 rounded-lg px-3 py-1.5 hover:border-slate-300 transition-all"
          >
            Clear done
          </button>
        )}
      </div>

      <div className="space-y-2">
        {sorted.map(item => (
          <div
            key={item.id}
            className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors
              ${item.status === 'done' ? 'bg-slate-50 border-slate-100' : 'bg-white border-slate-100 shadow-[0_1px_3px_rgba(0,0,0,0.04)]'}`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold text-slate-400 tracking-[0.08em] uppercase mb-0.5">{item.categoryName}</p>
              <p className={`text-sm leading-relaxed ${item.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                {item.tip}
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <StatusPill status={item.status} onChange={status => onStatusChange(item, status)} />
              <button
                onClick={() => onStatusChange(item, null)}
                className="text-slate-300 hover:text-slate-500 text-lg leading-none transition-colors w-5 flex items-center justify-center"
                title="Remove"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
