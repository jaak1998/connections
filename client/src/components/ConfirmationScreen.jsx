export default function ConfirmationScreen({ progress, isDemo, onContinue }) {
  const isComplete = !progress || progress.current >= progress.total;

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-10 text-center">

      <div className={`w-12 h-12 rounded-full mx-auto mb-5 flex items-center justify-center
        ${isComplete ? 'bg-teal-50' : 'bg-slate-100'}`}>
        {isComplete ? (
          <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
          </svg>
        ) : (
          <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        )}
      </div>

      <h2 className="text-lg font-semibold text-slate-900 mb-2">
        {isComplete ? 'All done for today' : 'Response recorded'}
      </h2>

      <p className="text-slate-500 text-sm mb-6 max-w-xs mx-auto leading-relaxed">
        {isComplete
          ? 'Your feedback helps your organisation make better decisions. See you tomorrow.'
          : `${progress.current} of ${progress.total} questions answered today.`}
      </p>

      {!isComplete && onContinue && (
        <button
          onClick={onContinue}
          className="bg-slate-900 text-white rounded px-6 py-2.5 font-semibold text-sm hover:bg-slate-700 transition-colors"
        >
          Next Question
        </button>
      )}

      {isComplete && (
        <p className="text-xs text-slate-400">
          {isDemo ? 'Demo mode — press Ctrl+D to reset and answer again.' : 'Come back tomorrow for your next question.'}
        </p>
      )}
    </div>
  );
}
