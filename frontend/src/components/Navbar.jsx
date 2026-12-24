import {
  ArrowLeftRight,
  FileSearch,
  GitCompare,
  History,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';

export function Navbar({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  hasResult,
  health,
  authState,
}) {
  const navItems = [
    { id: 'analyze', label: hasResult ? 'Workspace' : 'Analyze', icon: FileSearch },
    { id: 'compare-offers', label: 'Compare Offers', icon: ArrowLeftRight },
    { id: 'compare', label: 'Benchmark', icon: GitCompare },
    { id: 'history', label: 'History', icon: History },
  ];

  const geminiReady = health?.geminiConfigured;
  const firestoreReady = health?.firestore?.available;
  const signedIn = authState?.status === 'signed_in' && authState?.uid;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0B0D12]/85">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                ContractLens
              </span>
              <span className="hidden rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                Clause Intelligence
              </span>
            </div>
          </div>
        </button>

        <nav className="flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-zinc-100/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/70">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3 ${
                  isActive
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 lg:flex">
            {signedIn && (
              <span
                title={`Firebase Anonymous Session UID: ${authState.uid}`}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300"
              >
                <UserCheck className="h-3 w-3" />
                Anon ({authState.uid.slice(0, 6)})
              </span>
            )}
            {health && (
              <>
                <span
                  title={
                    geminiReady
                      ? `Gemini configured (${health.geminiModel || 'gemini-2.5-flash'})`
                      : 'GEMINI_API_KEY not configured on backend'
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    geminiReady
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      geminiReady ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {geminiReady ? 'Gemini Ready' : 'API Key Needed'}
                </span>
                <span
                  title={
                    firestoreReady
                      ? 'Firebase Firestore persistence enabled'
                      : health?.firestore?.reason || 'Firestore not configured'
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    firestoreReady
                      ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300'
                      : 'border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      firestoreReady ? 'bg-sky-500' : 'bg-zinc-400'
                    }`}
                  />
                  {firestoreReady ? 'Firestore' : 'Local Session'}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
