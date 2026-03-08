export default function TeamToggle({ teams, selected, onChange }) {
  const options = [
    { value: 'all', label: 'All Practice Groups' },
    ...teams.map(t => ({ value: String(t.id), label: t.name })),
  ];

  return (
    <div className="flex flex-wrap gap-1 bg-slate-100 rounded p-1 border border-slate-200">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`text-xs px-3.5 py-2 rounded font-medium transition-all whitespace-nowrap
            ${selected === opt.value
              ? 'bg-white shadow-sm text-slate-900 border border-slate-200'
              : 'text-slate-500 hover:text-slate-800'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
