import { AlertCircle, CheckCircle2, EyeOff, FileText, FileUp, Lock, ShieldAlert, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { SampleContractsStrip } from './SampleContractsStrip.jsx';

export function UploadWorkspace({
  samples,
  health,
  authState,
  isAnalyzing,
  errorMessage,
  onClearError,
  onAnalyzeFile,
  onAnalyzeText,
  onAnalyzeSample,
}) {
  const [title, setTitle] = useState('');
  const [contractText, setContractText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');
  const [analyzeWithoutSaving, setAnalyzeWithoutSaving] = useState(false);
  const fileInputRef = useRef(null);

  const maxFileSizeMb = health?.limits?.maxFileSizeMb || 5;
  const maxContractChars = health?.limits?.maxContractChars || 120000;
  const firestoreAvailable = health?.firestore?.available;
  const authReady = authState?.status === 'signed_in';

  const validateAndSelectFile = (file) => {
    setLocalError('');
    onClearError?.();
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'txt') {
      setLocalError(`Unsupported file ".${ext || 'unknown'}". Only .pdf and .txt files are supported.`);
      return;
    }

    const maxBytes = maxFileSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setLocalError(`File "${file.name}" exceeds the ${maxFileSizeMb} MB limit.`);
      return;
    }

    if (file.size === 0) {
      setLocalError(`File "${file.name}" is empty.`);
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      validateAndSelectFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    onClearError?.();

    if (selectedFile) {
      onAnalyzeFile({ file: selectedFile, title: title.trim(), analyzeWithoutSaving });
      return;
    }

    const cleaned = contractText.trim();
    if (cleaned.length < 30) {
      setLocalError('Please upload a .pdf/.txt contract or paste at least 30 characters of contract text.');
      return;
    }
    if (cleaned.length > maxContractChars) {
      setLocalError(`Pasted text exceeds the ${maxContractChars.toLocaleString()} character limit.`);
      return;
    }

    onAnalyzeText({ contractText: cleaned, title: title.trim(), analyzeWithoutSaving });
  };

  const combinedError = localError || errorMessage;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero header */}
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          <ShieldAlert className="h-3.5 w-3.5 text-indigo-500" />
          Plain-English Risk &amp; Clause Intelligence for Students, Freelancers &amp; Tenants
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          Spot hidden contract traps before you sign.
        </h1>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          Upload a PDF/TXT agreement or paste contract text. ContractLens flags risky clauses—like
          service bonds, unpaid overtime, uncapped revisions, broad IP grabs, and deposit traps—with
          verified verbatim quotes and balanced counter-clauses.
        </p>
      </div>

      {/* Privacy & PII Masking Notice */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-200">
        <span className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            <strong>Privacy Guard:</strong> Aadhaar, PAN, phone, and bank account numbers are
            automatically masked on the backend before AI processing or storage.
          </span>
        </span>
      </div>

      {/* Error banner */}
      {combinedError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{combinedError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setLocalError('');
              onClearError?.();
            }}
            className="rounded-md p-0.5 text-rose-600 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-900/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Upload + Paste Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6 dark:border-zinc-800 dark:bg-[#11141B]"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          {/* File Dropzone */}
          <div className="space-y-3 lg:col-span-5">
            <label className="block text-xs font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-300">
              1. Upload Contract File
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30'
                  : selectedFile
                    ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20'
                    : 'border-zinc-200 bg-zinc-50/70 hover:border-zinc-300 hover:bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,application/pdf,text/plain"
                className="hidden"
                onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
              />

              {selectedFile ? (
                <div className="space-y-2.5">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="max-w-[230px] truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Ready to parse
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    <X className="h-3 w-3" /> Remove file
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-2xs dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      Drop PDF or TXT here, or browse
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Text-based .pdf or .txt · Max {maxFileSizeMb} MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="contract-title"
                className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                Optional Label (e.g., &ldquo;Acme Offer Letter&rdquo;)
              </label>
              <input
                id="contract-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Auto-detected from document if empty"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* Paste Textarea */}
          <div className="flex flex-col space-y-2 lg:col-span-7">
            <div className="flex items-center justify-between">
              <label
                htmlFor="contract-text-input"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-300"
              >
                <FileText className="h-3.5 w-3.5" />
                2. Or Paste Contract Text
              </label>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {contractText.length.toLocaleString()} / {maxContractChars.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="contract-text-input"
              rows={9}
              disabled={Boolean(selectedFile)}
              value={contractText}
              onChange={(e) => {
                setLocalError('');
                onClearError?.();
                setContractText(e.target.value);
              }}
              placeholder={
                selectedFile
                  ? `Using uploaded file "${selectedFile.name}". Remove the file to paste text instead.`
                  : 'Paste your offer letter, freelance contract, NDA, or rental agreement text here...'
              }
              className="custom-scrollbar w-full flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 placeholder:font-sans placeholder:text-sm placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:bg-zinc-900"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center dark:border-zinc-800/80">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={analyzeWithoutSaving}
              onChange={(e) => setAnalyzeWithoutSaving(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
            <span className="font-medium">Analyze without saving</span>
            {!analyzeWithoutSaving && (!firestoreAvailable || !authReady) && (
              <span className="text-zinc-400 dark:text-zinc-500">
                (Firestore/Auth not configured — runs ephemeral)
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <FileUp className="h-4 w-4" />
            Analyze Contract
          </button>
        </div>
      </form>

      {/* One-Click Demo Contracts */}
      <SampleContractsStrip
        samples={samples}
        disabled={isAnalyzing}
        onSelectSample={(id) => onAnalyzeSample({ sampleId: id, analyzeWithoutSaving })}
      />
    </div>
  );
}
