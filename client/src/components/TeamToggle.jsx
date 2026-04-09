export default function TeamToggle({ teams, selected, onChange }) {
  const options = [
    { value: 'all', label: 'All Practice Groups' },
    ...teams.map(t => ({ value: String(t.id), label: t.name })),
  ];

  return (
    <div className="flex flex-wrap gap-0.5 bg-slate-200/70 rounded-xl p-1">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`text-[11px] px-3.5 py-2 rounded-lg font-semibold transition-all duration-150 whitespace-nowrap
            ${selected === opt.value
              ? 'bg-white shadow-sm text-slate-900 border border-slate-200/80'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
