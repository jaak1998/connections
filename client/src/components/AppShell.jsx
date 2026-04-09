import { useAuth } from '../hooks/useAuth';

function initials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

const ROLE_LABELS = {
  employee:       'Employee',
  team_manager:   'Team Manager',
  senior_manager: 'Senior Manager',
};

export default function AppShell({ children, banner }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {banner}

      {/* Top nav */}
      <header className="bg-slate-900 sticky top-0 z-40 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-white">
                <circle cx="7"  cy="7"  r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="17" cy="7"  r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="7"  cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
                <circle cx="17" cy="17" r="2.8" stroke="currentColor" strokeWidth="1.7"/>
              </svg>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-white font-semibold text-sm tracking-tight">Connections</span>
              <span className="hidden sm:block w-px h-3.5 bg-white/20" />
              <span className="hidden sm:inline text-slate-500 text-xs font-medium">People Intelligence</span>
            </div>
          </div>

          {/* Right: user info + sign out */}
          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-white text-xs font-semibold leading-none">{user.name}</span>
                <span className="text-slate-500 text-[11px] mt-0.5">{ROLE_LABELS[user.role]}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shrink-0">
                <span className="text-white text-[11px] font-bold leading-none">{initials(user.name)}</span>
              </div>
              <button
                onClick={logout}
                className="text-[11px] text-slate-400 hover:text-white font-medium px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all"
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
          <span className="text-[11px] text-slate-400">© 2026 Connections · People Intelligence Platform</span>
          <span className="text-[11px] text-slate-300">v1.0</span>
        </div>
      </footer>
    </div>
  );
}
