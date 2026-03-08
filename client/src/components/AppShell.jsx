import { useAuth } from '../hooks/useAuth';

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

const ROLE_LABELS = {
  employee: 'Employee',
  team_manager: 'Team Manager',
  senior_manager: 'Senior Manager',
};

export default function AppShell({ children, banner }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {banner}

      {/* Top nav */}
      <header className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 28 28" fill="none" className="w-6 h-6 text-white shrink-0">
              <circle cx="9" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="19" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="9" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
              <circle cx="19" cy="19" r="4" stroke="currentColor" strokeWidth="1.8"/>
            </svg>
            <span className="text-white font-semibold text-base tracking-tight">Connections</span>
            <span className="hidden sm:inline text-slate-500 text-xs font-medium ml-1 border-l border-slate-700 pl-3">
              People Intelligence
            </span>
          </div>

          {/* Right: user info + logout */}
          {user && (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-slate-200 text-sm font-medium leading-none">{user.name}</span>
                <span className="text-slate-500 text-xs mt-0.5">{ROLE_LABELS[user.role]}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-200 text-xs font-semibold">
                {initials(user.name)}
              </div>
              <button
                onClick={logout}
                className="text-xs text-slate-400 hover:text-slate-200 border border-slate-700 hover:border-slate-500 rounded px-3 py-1.5 transition-colors font-medium"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-400">© 2026 Connections · People Intelligence Platform</span>
          <span className="text-xs text-slate-300">v1.0</span>
        </div>
      </footer>
    </div>
  );
}
