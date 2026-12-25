import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  FileSearch,
  GitCompare,
  History,
  Moon,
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

  const isGeminiReady = Boolean(health?.geminiConfigured);
  const statusLabel = health
    ? isGeminiReady
      ? 'Ready'
      : 'Online'
    : 'Offline';

  return (
    <header className="no-print sticky top-3 z-40 px-3 sm:px-5">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full border border-[#323236] bg-[#111113]/95 px-2 text-white shadow-[0_14px_40px_-14px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full py-1.5 pl-2.5 pr-3 text-left transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[#ff8a1f]"
        >
          <svg
            viewBox="0 0 36 30"
            className="h-6 w-7 shrink-0 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M4 18.5 18 25.5 32 18.5 18 11.5Z"
              fill="#1c1c1e"
              stroke="#545458"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M4 13.5 18 20.5 32 13.5 18 6.5Z"
              fill="#ff8a1f"
              stroke="#111113"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M4 8.5 18 15.5 32 8.5 18 1.5Z"
              fill="#f8f4ee"
              stroke="#111113"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-white sm:text-base">
            Contract<span className="text-[#ff8a1f]">Lens</span>
          </span>
        </button>

        {/* Center pill nav with animated indicator */}
        <nav
          aria-label="Primary navigation"
          className="custom-scrollbar flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-full border border-[#2c2c30] bg-[#19191c] p-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors sm:px-3.5 ${
                  isActive
                    ? 'text-[#1d0c00]'
                    : 'text-zinc-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sv-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#ff8a1f]"
                  />
                )}
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Status chip & theme toggle */}
        <div className="flex shrink-0 items-center gap-1.5 pr-1">
          <div
            title={
              authState?.uid
                ? `Anonymous session: ${authState.uid.slice(0, 8)}…`
                : 'Backend status'
            }
            className="hidden items-center gap-2 rounded-full border border-[#343438] bg-[#1a1a1d] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-300 md:inline-flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                health
                  ? isGeminiReady
                    ? 'bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]'
                    : 'bg-amber-400'
                  : 'bg-zinc-500'
              }`}
            />
            <span>{statusLabel}</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#3a3a3e] bg-[#1c1c1f] text-zinc-200 transition hover:border-[#ff8a1f] hover:text-[#ff8a1f] focus-visible:outline-2 focus-visible:outline-[#ff8a1f]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
