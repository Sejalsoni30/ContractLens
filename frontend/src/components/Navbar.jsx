import {
  ArrowLeftRight,
  FileSearch,
  GitCompare,
  History,
  Moon,
  ShieldCheck,
  Sun,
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

  const statusLabel = geminiReady ? 'Ready' : health ? 'Key Needed' : 'Offline';
  const statusTooltip = [
    geminiReady
      ? `Gemini ready (${health.geminiModel || 'gemini-flash-latest'})`
      : 'GEMINI_API_KEY not configured on backend',
    firestoreReady ? 'Firestore connected' : 'Firestore not configured',
    signedIn ? `Anonymous UID: ${authState.uid}` : 'Anonymous Auth inactive',
  ].join(' · ');

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-md dark:border-zinc-800/70 dark:bg-[#09090B]/80">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="flex items-center gap-2 text-left transition-opacity hover:opacity-80"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            ContractLens
          </span>
        </button>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
                  isActive
                    ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-50'
                    : 'text-zinc-500 hover:bg-zinc-100/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/40 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {health && (
            <span
              title={statusTooltip}
              className="hidden items-center gap-1.5 text-[11px] font-medium text-zinc-500 sm:inline-flex dark:text-zinc-400"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  geminiReady ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {statusLabel}
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200/80 bg-transparent text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
