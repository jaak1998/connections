import { useState, useEffect } from 'react';
import { api } from '../api/client';

export default function DemoControlsPanel({ onClose, onReset }) {
  const [state, setState]   = useState(null);
  const [loading, setLoading] = useState('');
  const [message, setMessage] = useState('');

  async function fetchState() {
    try {
      const data = await api.get('/demo/state');
      setState(data);
    } catch {
      // ignore if not logged in
    }
  }

  useEffect(() => { fetchState(); }, []);

  async function handleReset() {
    setLoading('reset');
    setMessage('');
    try {
      const data = await api.get('/demo/reset');
      setMessage(`Reset complete — ${data.deletedCount} response(s) cleared for ${data.effectiveDate}`);
      if (onReset) onReset();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading('');
      fetchState();
    }
  }

  async function handleAdvanceDay() {
    setLoading('advance');
    setMessage('');
    try {
      const data = await api.get('/demo/advance-day');
      setMessage(`Date advanced to ${data.effectiveDate} (offset +${data.dateOffset})`);
      setState({ dateOffset: data.dateOffset, effectiveDate: data.effectiveDate });
      if (onReset) onReset();
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading('');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/60" onClick={onClose}/>

      <div className="relative bg-white rounded-lg shadow-2xl border border-slate-200 p-6 w-full max-w-sm mx-4">

        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-semibold text-slate-900 text-sm">Demo Controls</h2>
            <p className="text-xs text-slate-400 mt-0.5">Manage demo state and date simulation</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xl leading-none px-1"
          >
            ×
          </button>
        </div>

        {state && (
          <div className="bg-slate-50 border border-slate-200 rounded px-4 py-3 mb-5">
            <p className="text-xs font-semibold text-slate-400 tracking-[0.12em] uppercase mb-1">
              Effective Date
            </p>
            <p className="text-base font-bold text-slate-900">{state.effectiveDate}</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Offset: {state.dateOffset >= 0 ? '+' : ''}{state.dateOffset} day(s)
            </p>
          </div>
        )}

        <div className="space-y-2">
          <button
            onClick={handleReset}
            disabled={loading === 'reset'}
            className="w-full border border-amber-300 bg-amber-50 text-amber-800 rounded px-4 py-2.5 font-semibold text-sm
              hover:bg-amber-100 disabled:opacity-60 transition-colors text-left flex items-center justify-between"
          >
            <span>{loading === 'reset' ? 'Resetting…' : 'Reset Demo Employee Answers'}</span>
            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
          </button>

          <button
            onClick={handleAdvanceDay}
            disabled={loading === 'advance'}
            className="w-full bg-slate-900 text-white rounded px-4 py-2.5 font-semibold text-sm
              hover:bg-slate-700 disabled:opacity-60 transition-colors text-left flex items-center justify-between"
          >
            <span>{loading === 'advance' ? 'Advancing…' : 'Advance Date by 1 Day'}</span>
            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
            </svg>
          </button>
        </div>

        {message && (
          <p className="mt-4 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded px-3 py-2">
            {message}
          </p>
        )}

        <p className="text-xs text-slate-400 text-center mt-4">Press Ctrl+D to close</p>
      </div>
    </div>
  );
}
