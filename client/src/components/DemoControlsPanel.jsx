import { useState, useEffect } from 'react';
import { api } from '../api/client';

export default function DemoControlsPanel({ onClose, onReset }) {
  const [state, setState]     = useState(null);
  const [loading, setLoading] = useState('');
  const [message, setMessage] = useState('');

  async function fetchState() {
    try { setState(await api.get('/demo/state')); } catch {}
  }

  useEffect(() => { fetchState(); }, []);

  async function handleReset() {
    setLoading('reset'); setMessage('');
    try {
      const data = await api.get('/demo/reset');
      setMessage(`Reset complete — ${data.deletedCount} response(s) cleared for ${data.effectiveDate}`);
      if (onReset) onReset();
    } catch (err) { setMessage(`Error: ${err.message}`); }
    finally { setLoading(''); fetchState(); }
  }

  async function handleAdvanceDay() {
    setLoading('advance'); setMessage('');
    try {
      const data = await api.get('/demo/advance-day');
      setMessage(`Date advanced to ${data.effectiveDate} (offset +${data.dateOffset})`);
      setState({ dateOffset: data.dateOffset, effectiveDate: data.effectiveDate });
      if (onReset) onReset();
    } catch (err) { setMessage(`Error: ${err.message}`); }
    finally { setLoading(''); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose}/>

      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-100 p-7 w-full max-w-sm mx-4">

        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="font-bold text-slate-900 text-sm tracking-tight">Demo Controls</h2>
            <p className="text-[11px] text-slate-400 mt-0.5 font-medium">Manage demo state and date simulation</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all text-lg leading-none"
          >
            ×
          </button>
        </div>

        {state && (
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 mb-5">
            <p className="text-[10px] font-semibold text-slate-400 tracking-[0.12em] uppercase mb-1">
              Effective Date
            </p>
            <p className="text-base font-bold text-slate-900 tracking-tight">{state.effectiveDate}</p>
            <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
              Offset: {state.dateOffset >= 0 ? '+' : ''}{state.dateOffset} day(s)
            </p>
          </div>
        )}

        <div className="space-y-2">
          <button
            onClick={handleReset}
            disabled={loading === 'reset'}
            className="w-full border border-amber-200 bg-amber-50 text-amber-800 rounded-xl px-4 py-3 font-semibold text-sm
              hover:bg-amber-100 disabled:opacity-60 transition-all text-left flex items-center justify-between"
          >
            <span>{loading === 'reset' ? 'Resetting…' : 'Reset Demo Employee Answers'}</span>
            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </button>

          <button
            onClick={handleAdvanceDay}
            disabled={loading === 'advance'}
            className="w-full bg-slate-900 text-white rounded-xl px-4 py-3 font-semibold text-sm
              hover:bg-slate-800 disabled:opacity-60 transition-all text-left flex items-center justify-between"
          >
            <span>{loading === 'advance' ? 'Advancing…' : 'Advance Date by 1 Day'}</span>
            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
            </svg>
          </button>
        </div>

        {message && (
          <p className="mt-4 text-[11px] text-slate-500 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 font-medium">
            {message}
          </p>
        )}

        <p className="text-[11px] text-slate-300 text-center mt-5 font-medium">Press Ctrl+D to close</p>
      </div>
    </div>
  );
}
