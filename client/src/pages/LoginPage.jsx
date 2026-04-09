import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const DEMO_ACCOUNTS = [
  {
    label: 'Trainee Solicitor',
    sub: 'Answer daily pulse questions',
    username: 'demo.employee',
    password: 'demo123',
  },
  {
    label: 'Equity Partner',
    sub: 'View your practice group engagement',
    username: 'demo.manager',
    password: 'demo123',
  },
  {
    label: 'Managing Partner',
    sub: 'Firm-wide people intelligence',
    username: 'demo.senior',
    password: 'demo123',
  },
];

const FEATURES = [
  'One question per day — under 30 seconds per person',
  'Real-time dashboards for partners and leadership',
  'Six engagement categories with question-level drill-down',
  'Trend analysis across teams and practice groups',
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(username.trim(), password);
      if (user.role === 'employee') navigate('/employee');
      else if (user.role === 'team_manager') navigate('/manager');
      else navigate('/senior');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(acct) {
    setUsername(acct.username);
    setPassword(acct.password);
    setError('');
  }

  return (
    <div className="min-h-screen flex bg-slate-100">

      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] bg-gradient-to-b from-slate-900 to-[#0c1e38] p-12 text-white relative overflow-hidden">
        {/* Subtle background texture */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />

        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white">
              <circle cx="7"  cy="7"  r="2.8" stroke="currentColor" strokeWidth="1.7"/>
              <circle cx="17" cy="7"  r="2.8" stroke="currentColor" strokeWidth="1.7"/>
              <circle cx="7"  cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
              <circle cx="17" cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
            </svg>
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">Connections</span>
        </div>

        <div className="relative">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-0.5 h-4 bg-blue-400 rounded-full" />
            <p className="text-blue-300/90 text-[10px] font-semibold tracking-[0.18em] uppercase">
              People Intelligence
            </p>
          </div>
          <h2 className="text-3xl font-bold leading-tight mb-4 text-white tracking-tight">
            Understand your people.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            A daily pulse check that surfaces wellbeing issues, engagement gaps, and team health — before they become costly problems.
          </p>

          <div className="mt-10 space-y-4 border-t border-white/[0.08] pt-8">
            {FEATURES.map(text => (
              <div key={text} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <span className="text-slate-400 text-sm leading-snug">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-slate-600 text-[11px]">© 2026 Connections · People Intelligence Platform</p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-white">
                <circle cx="7" cy="7" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="17" cy="7" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="7" cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="17" cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
              </svg>
            </div>
            <span className="text-slate-900 font-semibold text-sm tracking-tight">Connections</span>
          </div>

          <h1 className="text-xl font-bold text-slate-900 mb-1 tracking-tight">Sign in to your account</h1>
          <p className="text-slate-400 text-sm mb-8 font-medium">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 tracking-[0.1em] uppercase">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all placeholder:text-slate-300 font-medium"
                placeholder="username"
                autoFocus
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 mb-1.5 tracking-[0.1em] uppercase">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 bg-slate-50/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all placeholder:text-slate-300 font-medium"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-700 text-sm bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white rounded-xl px-4 py-3 font-semibold text-sm hover:bg-slate-800 disabled:opacity-50 transition-all duration-150 mt-1 tracking-tight"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 border-t border-slate-100"/>
              <span className="text-[10px] text-slate-400 font-semibold tracking-[0.12em] uppercase">Demo Access</span>
              <div className="flex-1 border-t border-slate-100"/>
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map(acct => (
                <button
                  key={acct.username}
                  onClick={() => fillDemo(acct)}
                  className="w-full flex items-center justify-between px-4 py-3.5 bg-white border border-slate-100 rounded-xl hover:border-slate-200 hover:bg-slate-50/80 hover:shadow-sm transition-all duration-150 text-left group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{acct.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">{acct.sub}</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-300 text-center mt-4 font-medium">Select an account to fill credentials, then sign in</p>
          </div>

        </div>
      </div>
    </div>
  );
}
