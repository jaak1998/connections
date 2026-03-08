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
    <div className="min-h-screen flex">

      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[44%] bg-slate-900 p-12 text-white">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6 text-white shrink-0">
            <circle cx="9" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="19" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="9" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
            <circle cx="19" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
          <span className="text-white font-semibold text-base tracking-tight">Connections</span>
        </div>

        <div>
          <p className="text-slate-400 text-xs font-semibold tracking-[0.15em] uppercase mb-4">
            People Intelligence
          </p>
          <h2 className="text-3xl font-semibold leading-snug mb-5 text-white">
            Understand your people.<br />Before they leave.
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
            A daily pulse check that surfaces wellbeing issues, engagement gaps, and team health — before they become costly problems.
          </p>

          <div className="mt-10 space-y-3.5 border-t border-slate-800 pt-8">
            {FEATURES.map(text => (
              <div key={text} className="flex items-start gap-3">
                <svg className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                </svg>
                <span className="text-slate-400 text-sm leading-snug">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-600 text-xs">© 2026 Connections · People Intelligence Platform</p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5 text-slate-900">
              <circle cx="9" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="19" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="9" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="19" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
            </svg>
            <span className="text-slate-900 font-semibold text-base">Connections</span>
          </div>

          <h1 className="text-xl font-semibold text-slate-900 mb-1">Sign in to your account</h1>
          <p className="text-slate-400 text-sm mb-8">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 tracking-wide uppercase">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full border border-slate-300 rounded px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition placeholder:text-slate-300"
                placeholder="username"
                autoFocus
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5 tracking-wide uppercase">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent transition placeholder:text-slate-300"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-700 text-sm bg-red-50 border border-red-200 rounded px-3.5 py-2.5">
                <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white rounded px-4 py-2.5 font-semibold text-sm hover:bg-slate-700 disabled:opacity-50 transition-colors mt-1"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 border-t border-slate-200"/>
              <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">Demo Access</span>
              <div className="flex-1 border-t border-slate-200"/>
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map(acct => (
                <button
                  key={acct.username}
                  onClick={() => fillDemo(acct)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-200 rounded hover:border-slate-400 hover:bg-slate-50 transition-all text-left group"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800 group-hover:text-slate-900">{acct.label}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{acct.sub}</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400 text-center mt-3">Select an account to fill credentials, then sign in</p>
          </div>

        </div>
      </div>
    </div>
  );
}
