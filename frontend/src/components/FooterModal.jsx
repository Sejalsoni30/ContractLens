import { AnimatePresence, motion } from 'framer-motion';
import {
  FileCheck2,
  Moon,
  RotateCcw,
  Settings,
  Shield,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';

export function FooterModal({
  activeModal,
  onClose,
  onSwitchTab,
  theme,
  onChangeTheme,
  preferences,
  onUpdatePreferences,
  onResetPreferences,
  authState,
  health,
}) {
  useEffect(() => {
    if (!activeModal) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, onClose]);

  const tabs = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'privacy', label: 'Privacy Policy', icon: Shield },
    { id: 'terms', label: 'Terms & Conditions', icon: FileCheck2 },
  ];

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            activeModal === 'settings'
              ? 'Settings'
              : activeModal === 'privacy'
                ? 'Privacy Policy'
                : 'Terms and Conditions'
          }
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[#cdc3b4] bg-[#f8f4ee] shadow-2xl dark:border-[#2e2e34] dark:bg-[#151518]"
          >
            {/* Header & Modal Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6cdc0] px-5 py-3.5 dark:border-[#2c2c32]">
              <div className="flex items-center gap-1 rounded-full border border-[#d6cdc0] bg-[#ece5d9]/70 p-1 dark:border-[#2e2e34] dark:bg-[#1c1c20]">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeModal === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSwitchTab(tab.id)}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#111112] text-[#ff8a1f] shadow-2xs dark:bg-[#ff8a1f] dark:text-[#1d0c00]'
                          : 'text-[#5c5955] hover:text-[#0d0d0c] dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="cursor-pointer rounded-full border border-[#cdc3b4] p-1.5 text-[#5c5955] transition-colors hover:border-[#111112] hover:bg-[#111112] hover:text-[#ff8a1f] dark:border-[#323238] dark:text-zinc-400 dark:hover:border-[#ff8a1f] dark:hover:text-[#ff8a1f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto p-5 text-xs leading-relaxed text-zinc-600 sm:p-6 dark:text-zinc-300">
              {activeModal === 'settings' && (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                      Workspace Preferences
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Stored locally in your browser via <code className="font-mono">localStorage</code>.
                    </p>
                  </div>

                  {/* Theme */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        Appearance Theme
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Choose between Light and Dark interface modes.
                      </p>
                    </div>
                    <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
                      <button
                        type="button"
                        onClick={() => onChangeTheme('light')}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          theme === 'light'
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" /> Light
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTheme('dark')}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          theme === 'dark'
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" /> Dark
                      </button>
                    </div>
                  </div>

                  {/* Default Ephemeral / Analyze Without Saving */}
                  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        Default to &ldquo;Analyze without saving&rdquo;
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        When enabled, new uploads and pasted contracts default to ephemeral analysis
                        and skip Firestore history persistence.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(preferences?.defaultAnalyzeWithoutSaving)}
                      onChange={(e) =>
                        onUpdatePreferences({
                          defaultAnalyzeWithoutSaving: e.target.checked,
                        })
                      }
                      className="mt-1 h-4 w-4 shrink-0 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700"
                    />
                  </label>

                  {/* Default Hindi Explanations */}
                  <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        Default to Include हिंदी (Hindi) Explanations
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        Automatically generate Devanagari Hindi explanations alongside plain English
                        while keeping original quotes untouched.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(preferences?.defaultIncludeHindi)}
                      onChange={(e) =>
                        onUpdatePreferences({
                          defaultIncludeHindi: e.target.checked,
                        })
                      }
                      className="mt-1 h-4 w-4 shrink-0 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700"
                    />
                  </label>

                  {/* Session & Service Diagnostics */}
                  <div className="space-y-2 rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
                    <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                      Session &amp; Connection Status
                    </p>
                    <div className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
                        <span className="text-zinc-500 dark:text-zinc-400">Anonymous Session:</span>
                        <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
                          <UserCheck className="h-3.5 w-3.5 text-indigo-500" />
                          {authState?.status === 'signed_in' && authState?.uid
                            ? authState.uid
                            : authState?.status || 'unconfigured'}
                        </p>
                      </div>
                      <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/60">
                        <span className="text-zinc-500 dark:text-zinc-400">Backend API:</span>
                        <p className="mt-0.5 font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
                          {health
                            ? `Online · Gemini ${health.geminiConfigured ? 'Ready' : 'Key Needed'} · Firestore ${
                                health.firestore?.available ? 'Ready' : 'Off'
                              }`
                            : 'Not connected'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onResetPreferences}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Local Preferences
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'privacy' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                      Privacy Policy &amp; Data Handling
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      How ContractLens handles uploaded files, personal identifiers, and saved analyses.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        1. Automatic PII Masking Before AI &amp; Storage
                      </h3>
                      <p className="mt-1">
                        Before contract text is sent to Google Gemini or stored in Firestore, the backend
                        automatically masks detected Aadhaar numbers, PAN numbers, phone numbers, and
                        bank account numbers (replacing them with placeholders such as{' '}
                        <code className="font-mono text-[11px]">[REDACTED-PAN]</code>). Always review
                        and redact sensitive personal details prior to uploading when possible.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        2. No Binary File Retention
                      </h3>
                      <p className="mt-1">
                        Uploaded <code className="font-mono text-[11px]">.pdf</code>,{' '}
                        <code className="font-mono text-[11px]">.txt</code>, and image files for OCR are
                        stored momentarily under randomized temporary filenames during text extraction and
                        deleted immediately in a <code className="font-mono text-[11px]">finally</code>{' '}
                        block. Binary files are never uploaded to Cloud Firestore.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        3. Anonymous Auth Isolation &amp; Ephemeral Mode
                      </h3>
                      <p className="mt-1">
                        When History persistence is enabled, analyses are scoped to your Firebase
                        Anonymous Auth UID (<code className="font-mono text-[11px]">ownerUid</code>).
                        The backend verifies your ID token on every History request and restricts listing,
                        opening, and deleting to records created by your session. Check{' '}
                        <strong>Analyze without saving</strong> to skip Firestore persistence completely.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        4. Third-Party AI Processing
                      </h3>
                      <p className="mt-1">
                        Contract analysis uses the Google Gemini API from the Express backend only. Your
                        browser does not receive or store server API keys or Firebase Admin service-account
                        credentials.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeModal === 'terms' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                      Terms &amp; Conditions
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Important boundaries on AI-assisted contract analysis and informational outputs.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
                      <h3 className="font-semibold">
                        1. Informational Purposes Only — Not Legal Advice
                      </h3>
                      <p className="mt-1">
                        ContractLens provides AI-generated plain-English and Hindi summaries, deterministic
                        risk scores, exit-impact calculations, and sample counter-clauses strictly for
                        informational and educational purposes. Using this platform does not create an
                        attorney-client relationship.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        2. No Determinations of Legality or Enforceability
                      </h3>
                      <p className="mt-1">
                        ContractLens never declares that any clause is definitely legal or definitely
                        illegal. Under Indian law, for example, post-employment non-compete restrictions are
                        generally void under Section 27 of the Indian Contract Act, 1872, whereas service or
                        training bonds may be enforceable depending on their specific wording and actual
                        reasonable costs. Always consult a qualified lawyer in your jurisdiction before
                        signing, negotiating, or exiting a contract.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        3. Verification, OCR &amp; Sample Disclaimers
                      </h3>
                      <p className="mt-1">
                        Although ContractLens verifies quotations against the source text and strips
                        unmatched quotes (marking those claims <em>Unverified</em>), OCR extraction from
                        photos/scans and AI interpretation can contain omissions or inaccuracies. Built-in
                        sample contracts are fictional examples created solely for demonstration.
                      </p>
                    </div>

                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                        4. Open-Source License &amp; Limitation of Liability
                      </h3>
                      <p className="mt-1">
                        ContractLens is provided &ldquo;as is&rdquo; without warranty of any kind under the
                        MIT License. You remain solely responsible for reviewing your final agreements and
                        negotiation communications before sending or signing them.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
