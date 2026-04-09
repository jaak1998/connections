import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useDemoControls } from '../hooks/useDemoControls';
import { api } from '../api/client';
import AppShell from '../components/AppShell';
import DemoBanner from '../components/DemoBanner';
import QuestionCard from '../components/QuestionCard';
import ConfirmationScreen from '../components/ConfirmationScreen';
import DemoControlsPanel from '../components/DemoControlsPanel';

function EmployeeHero({ user }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="bg-gradient-to-br from-slate-900 to-[#0e2444] rounded-2xl p-7 text-white shadow-md">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-0.5 h-3.5 bg-blue-400 rounded-full" />
        <p className="text-blue-300/90 text-[10px] font-semibold tracking-[0.18em] uppercase">
          Daily Pulse Check
        </p>
      </div>
      <h2 className="text-2xl font-bold text-white tracking-tight">
        {greeting}, {user?.name?.split(' ')[0]}.
      </h2>
      <p className="text-slate-400 text-sm mt-2.5 max-w-md leading-relaxed">
        Your honest feedback helps your organisation understand what's working and where to improve.
        It takes under 30 seconds.
      </p>
      <div className="flex flex-wrap gap-5 mt-5 pt-5 border-t border-white/[0.08]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
          </div>
          <span className="text-slate-400 text-xs font-medium">Your answers are anonymous</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <span className="text-slate-400 text-xs font-medium">One question per day</span>
        </div>
      </div>
    </div>
  );
}

export default function EmployeePage() {
  const { user } = useAuth();
  const { isOpen: demoOpen, setIsOpen: setDemoOpen } = useDemoControls();
  const [questionData, setQuestionData] = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [submitting, setSubmitting]     = useState(false);
  const [justAnswered, setJustAnswered] = useState(false);

  const fetchQuestion = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setQuestionData(await api.get('/questions/today'));
      setJustAnswered(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQuestion(); }, [fetchQuestion]);

  async function handleSubmit(score) {
    setSubmitting(true);
    try {
      await api.post('/responses', { questionId: questionData.question.id, score });
      setJustAnswered(true);
      setQuestionData(await api.get('/questions/today'));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const isDemo     = user?.isDemo;
  const isComplete = questionData?.status === 'completed';

  return (
    <AppShell banner={isDemo ? <DemoBanner/> : null}>
      <div className="max-w-2xl mx-auto space-y-5">

        <EmployeeHero user={user}/>

        {loading ? (
          <div className="bg-white rounded-lg border border-slate-200 p-12 text-center text-slate-400 text-sm">
            Loading your question…
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-5 py-4 text-sm">{error}</div>
        ) : justAnswered ? (
          <ConfirmationScreen
            progress={questionData?.progress}
            isDemo={isDemo}
            onContinue={isComplete ? null : fetchQuestion}
          />
        ) : isComplete ? (
          <ConfirmationScreen progress={questionData.progress} isDemo={isDemo}/>
        ) : (
          <QuestionCard
            question={questionData.question}
            progress={questionData.progress}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        )}

      </div>

      {demoOpen && <DemoControlsPanel onClose={() => setDemoOpen(false)} onReset={fetchQuestion}/>}
    </AppShell>
  );
}
