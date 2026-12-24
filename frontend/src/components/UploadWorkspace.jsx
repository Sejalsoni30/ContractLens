import {
  AlertCircle,
  CheckCircle2,
  EyeOff,
  FileText,
  FileUp,
  Languages,
  Loader2,
  Lock,
  ScanText,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { extractDocumentText } from '../services/api.js';
import { LandingFeatureShowcase } from './LandingFeatureShowcase.jsx';
import { LandingHero } from './LandingHero.jsx';
import { SampleContractsStrip } from './SampleContractsStrip.jsx';

const SUPPORTED_EXTS = new Set(['pdf', 'txt', 'png', 'jpg', 'jpeg', 'webp']);
const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp']);

export function UploadWorkspace({
  samples,
  health,
  authState,
  preferences,
  isAnalyzing,
  errorMessage,
  onClearError,
  onAnalyzeFile,
  onAnalyzeText,
  onAnalyzeSample,
  onOpenOfferCompare,
}) {
  const [title, setTitle] = useState('');
  const [contractText, setContractText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');
  const [analyzeWithoutSaving, setAnalyzeWithoutSaving] = useState(() =>
    Boolean(preferences?.defaultAnalyzeWithoutSaving)
  );
  const [includeHindi, setIncludeHindi] = useState(() =>
    Boolean(preferences?.defaultIncludeHindi)
  );

  useEffect(() => {
    if (preferences) {
      setAnalyzeWithoutSaving(Boolean(preferences.defaultAnalyzeWithoutSaving));
      setIncludeHindi(Boolean(preferences.defaultIncludeHindi));
    }
  }, [preferences?.defaultAnalyzeWithoutSaving, preferences?.defaultIncludeHindi]);

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionBanner, setExtractionBanner] = useState(null);

  const fileInputRef = useRef(null);
  const analyzerRef = useRef(null);

  const scrollToAnalyzer = () => {
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (errorMessage || localError || extractionBanner) {
      scrollToAnalyzer();
    }
  }, [errorMessage, localError, extractionBanner]);

  const maxFileSizeMb = health?.limits?.maxFileSizeMb || 5;
  const maxContractChars = health?.limits?.maxContractChars || 120000;
  const firestoreAvailable = health?.firestore?.available;
  const authReady = authState?.status === 'signed_in';

  const runExtractionPreview = async (file) => {
    setIsExtracting(true);
    setLocalError('');
    onClearError?.();

    try {
      const res = await extractDocumentText({ file });
      setContractText(res.text || '');
      if (!title.trim() && res.filename) {
        setTitle(res.filename);
      }
      setExtractionBanner({
        filename: res.filename,
        extractionMethod: res.extractionMethod,
        ocrApplied: Boolean(res.ocrApplied),
        ocrConfidence: res.ocrConfidence,
        pageCount: res.pageCount,
      });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return res;
    } catch (err) {
      setLocalError(err?.message || 'Could not extract text from uploaded file.');
      return null;
    } finally {
      setIsExtracting(false);
    }
  };

  const validateAndSelectFile = async (file) => {
    setLocalError('');
    setExtractionBanner(null);
    onClearError?.();
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!SUPPORTED_EXTS.has(ext)) {
      setLocalError(
        `Unsupported file ".${ext || 'unknown'}". Accepted formats: .pdf, .txt, .png, .jpg, .jpeg, .webp.`
      );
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

    // For photo uploads, run OCR immediately so the user can check and fix extracted text before analysis
    if (IMAGE_EXTS.has(ext)) {
      await runExtractionPreview(file);
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    onClearError?.();

    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop()?.toLowerCase() || '';
      if (ext === 'pdf') {
        // Extract first: if scanned PDF triggers OCR, pause so user checks extracted text before analysis
        const res = await runExtractionPreview(selectedFile);
        if (!res) return;
        if (res.ocrApplied) {
          return;
        }
        onAnalyzeText({
          contractText: res.text,
          title: title.trim() || res.filename,
          analyzeWithoutSaving,
          includeHindi,
        });
        return;
      }

      onAnalyzeFile({
        file: selectedFile,
        title: title.trim(),
        analyzeWithoutSaving,
        includeHindi,
      });
      return;
    }

    const cleaned = contractText.trim();
    if (cleaned.length < 30) {
      setLocalError(
        'Please upload a contract file (.pdf, .txt, or photo) or paste at least 30 characters of contract text.'
      );
      return;
    }
    if (cleaned.length > maxContractChars) {
      setLocalError(`Pasted text exceeds the ${maxContractChars.toLocaleString()} character limit.`);
      return;
    }

    onAnalyzeText({
      contractText: cleaned,
      title: title.trim(),
      analyzeWithoutSaving,
      includeHindi,
    });
  };

  const combinedError = localError || errorMessage;

  return (
    <div>
      {/* Hackathon-grade Landing Hero + Interactive Clause Preview */}
      <LandingHero
        onJumpToAnalyzer={scrollToAnalyzer}
        onRunQuickDemo={(sampleId) =>
          onAnalyzeSample({ sampleId, analyzeWithoutSaving, includeHindi })
        }
        onOpenOfferCompare={onOpenOfferCompare}
        isBusy={isAnalyzing || isExtracting}
      />

      {/* Live Contract Analyzer Workspace */}
      <div
        id="analyzer-workspace"
        ref={analyzerRef}
        className="mx-auto max-w-5xl scroll-mt-16 space-y-6 px-4 py-10 sm:px-6 sm:py-12"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              Live Contract Workspace
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Upload, scan, or paste your agreement
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Supports text PDFs, scanned PDFs/photos (OCR), or raw text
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

      {/* Firebase Auth Setup Notice (non-blocking) */}
      {authState?.status === 'error' && authState?.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Firebase Auth Notice:</strong> {authState.error} (You can still use{' '}
            <strong>Analyze without saving</strong> once the backend API is connected.)
          </span>
        </div>
      )}

      {/* OCR / Extraction Review Banner */}
      {extractionBanner && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/35 dark:text-indigo-100">
          <div className="flex items-start gap-2.5">
            <ScanText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <div className="space-y-0.5">
              <p className="font-semibold">
                {extractionBanner.ocrApplied
                  ? `OCR Text Ready for Review (${extractionBanner.filename}${
                      extractionBanner.ocrConfidence ? ` · ~${extractionBanner.ocrConfidence}% confidence` : ''
                    })`
                  : `Text Extracted from ${extractionBanner.filename}`}
              </p>
              <p className="opacity-90">
                Please check and correct any formatting or OCR typos in the text box below, then
                click <strong>Analyze Contract</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExtractionBanner(null)}
            className="rounded-md p-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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
              1. Upload PDF, TXT, or Photo (OCR)
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => !isExtracting && fileInputRef.current?.click()}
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
                accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
              />

              {isExtracting ? (
                <div className="space-y-2.5">
                  <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-500" />
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Extracting text (running OCR if scanned)...
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    You will review the extracted text before analysis.
                  </p>
                </div>
              ) : selectedFile ? (
                <div className="space-y-2.5">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="max-w-[230px] truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB · Ready
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        runExtractionPreview(selectedFile);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <ScanText className="h-3 w-3" /> Extract &amp; Review Text
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      <X className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-2xs dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      Drop PDF, TXT, or Photo here
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Supports OCR on scanned PDFs &amp; PNG/JPG/WEBP · Max {maxFileSizeMb} MB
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

          {/* Paste / Extracted Textarea */}
          <div className="flex flex-col space-y-2 lg:col-span-7">
            <div className="flex items-center justify-between">
              <label
                htmlFor="contract-text-input"
                className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-300"
              >
                <FileText className="h-3.5 w-3.5" />
                2. Paste or Review Extracted Text
              </label>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {contractText.length.toLocaleString()} / {maxContractChars.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="contract-text-input"
              rows={9}
              disabled={Boolean(selectedFile) || isExtracting}
              value={contractText}
              onChange={(e) => {
                setLocalError('');
                onClearError?.();
                setContractText(e.target.value);
              }}
              placeholder={
                selectedFile
                  ? `Using uploaded file "${selectedFile.name}". Click "Extract & Review Text" to inspect/edit before analyzing.`
                  : 'Paste your offer letter, freelance contract, NDA, or rental agreement text here...'
              }
              className="custom-scrollbar w-full flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 placeholder:font-sans placeholder:text-sm placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:bg-zinc-900"
            />
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-zinc-100 pt-4 md:flex-row md:items-center dark:border-zinc-800/80">
          <div className="flex flex-wrap items-center gap-4">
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
                <span className="text-zinc-400 dark:text-zinc-500">(runs ephemeral)</span>
              )}
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={includeHindi}
                onChange={(e) => setIncludeHindi(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <Languages className="h-3.5 w-3.5 text-indigo-500" />
              <span className="font-medium">Include हिंदी (Hindi) explanations</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || isExtracting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <FileUp className="h-4 w-4" />
            {extractionBanner ? 'Confirm & Analyze Reviewed Text' : 'Analyze Contract'}
          </button>
        </div>
      </form>

      {/* One-Click Demo Contracts */}
      <SampleContractsStrip
        samples={samples}
        disabled={isAnalyzing || isExtracting}
        onSelectSample={(id) =>
          onAnalyzeSample({ sampleId: id, analyzeWithoutSaving, includeHindi })
        }
      />
      </div>

      {/* Pipeline, Personas, Capabilities Bento & Final CTA */}
      <LandingFeatureShowcase
        onSelectPersonaDemo={(sampleId) =>
          onAnalyzeSample({ sampleId, analyzeWithoutSaving, includeHindi })
        }
        onJumpToAnalyzer={scrollToAnalyzer}
        onOpenOfferCompare={onOpenOfferCompare}
        isBusy={isAnalyzing || isExtracting}
      />
    </div>
  );
}
