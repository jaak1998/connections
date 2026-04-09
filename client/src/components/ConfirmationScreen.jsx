export default function ConfirmationScreen({ progress, isDemo, onContinue }) {
  const isComplete = !progress || progress.current >= progress.total;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">

      <div className={`w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center
        ${isComplete
          ? 'bg-gradient-to-br from-teal-400 to-teal-600'
          : 'bg-gradient-to-br from-blue-400 to-blue-600'}`}>
        {isComplete ? (
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/>
          </svg>
        ) : (
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        )}
      </div>

      <h2 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">
        {isComplete ? (isDemo ? 'Demo complete' : 'All done for today') : 'Response recorded'}
      </h2>

      <p className="text-slate-400 text-sm mb-7 max-w-xs mx-auto leading-relaxed">
        {isComplete
          ? 'Your feedback helps your organisation make better decisions. See you tomorrow.'
          : isDemo
            ? `Day ${progress.current} of ${progress.total} complete — see you tomorrow!`
            : `${progress.current} of ${progress.total} questions answered today.`}
      </p>

      {!isComplete && onContinue && (
        <button
          onClick={onContinue}
          className="bg-slate-900 text-white rounded-xl px-7 py-2.5 font-semibold text-sm hover:bg-slate-800 transition-all duration-150"
        >
          {isDemo ? 'Next Day →' : 'Next Question'}
        </button>
      )}

      {isComplete && (
        <p className="text-[11px] text-slate-300 font-medium">
          {isDemo ? 'Demo mode — press Ctrl+D to reset and answer again.' : 'Come back tomorrow for your next question.'}
        </p>
      )}
    </div>
  );
}
