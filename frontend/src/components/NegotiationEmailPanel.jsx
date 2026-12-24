import { Check, Copy, Mail, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildNegotiationEmail } from '../utils/negotiationEmail.js';

export function NegotiationEmailPanel({
  analysis,
  selectedFlagIds,
  onToggleSelectFlag,
  selectedMissing,
}) {
  const [recipientName, setRecipientName] = useState('HR / Hiring Team');
  const [senderName, setSenderName] = useState('');
  const [emailDraft, setEmailDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedFlags = analysis.red_flags.filter((f) => selectedFlagIds.has(f.id));
  const selectedMissingArr = Array.from(selectedMissing);

  const regenerateDraft = () => {
    setEmailDraft(
      buildNegotiationEmail({
        documentType: analysis.document_type,
        recipientName,
        senderName,
        selectedFlags,
        selectedMissing: selectedMissingArr,
      })
    );
  };

  useEffect(() => {
    regenerateDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysis, selectedFlagIds, selectedMissing, recipientName, senderName]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Mail className="h-4 w-4 text-indigo-500" />
            Negotiation Email Generator
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Select red flags above or below to draft a polite, constructive clarification email.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={regenerateDraft}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Draft
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400 dark:text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Email!' : 'Copy Email'}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Recipient / Salutation
              </label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g., Priya / Talent Team"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Your Name (Optional)
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="[Your Name]"
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              Included Issues ({selectedFlags.length} flags, {selectedMissingArr.length} missing)
            </p>
            <div className="custom-scrollbar max-h-52 space-y-1.5 overflow-y-auto pr-1">
              {analysis.red_flags.map((flag) => (
                <label
                  key={flag.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50/70 px-2.5 py-2 text-xs hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <input
                    type="checkbox"
                    checked={selectedFlagIds.has(flag.id)}
                    onChange={() => onToggleSelectFlag(flag.id)}
                    className="h-3.5 w-3.5 rounded border-zinc-300 text-indigo-600"
                  />
                  <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                    {flag.clause_title}
                  </span>
                  <span className="ml-auto shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                    {flag.severity}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Draft Textarea */}
        <div className="lg:col-span-8">
          <textarea
            rows={12}
            value={emailDraft}
            onChange={(e) => setEmailDraft(e.target.value)}
            className="custom-scrollbar w-full rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 font-sans text-xs leading-relaxed text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200"
          />
        </div>
      </div>
    </section>
  );
}
