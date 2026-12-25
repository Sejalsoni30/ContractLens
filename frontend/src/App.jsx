import { useEffect, useState } from 'react';
import { AnalysisDashboard } from './components/AnalysisDashboard.jsx';
import { AnalysisLoadingStepper } from './components/AnalysisLoadingStepper.jsx';
import { CompareView } from './components/CompareView.jsx';
import { FooterDisclaimer } from './components/FooterDisclaimer.jsx';
import { FooterModal } from './components/FooterModal.jsx';
import { HistoryView } from './components/HistoryView.jsx';
import { Navbar } from './components/Navbar.jsx';
import { OfferCompareView } from './components/OfferCompareView.jsx';
import { PrintReportView } from './components/PrintReportView.jsx';
import { UploadWorkspace } from './components/UploadWorkspace.jsx';
import { SAMPLE_CONTRACTS } from './data/sampleContracts.js';
import {
  analyzePastedText,
  analyzeSampleContract,
  analyzeUploadedFile,
  fetchHealth,
  fetchSamples,
} from './services/api.js';
import { subscribeToAuthState } from './services/firebaseAuth.js';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('contractlens-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

const DEFAULT_PREFERENCES = {
  defaultAnalyzeWithoutSaving: false,
  defaultIncludeHindi: false,
};

function getInitialPreferences() {
  try {
    const raw = localStorage.getItem('contractlens-preferences');
    if (raw) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PREFERENCES;
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [preferences, setPreferences] = useState(getInitialPreferences);
  const [activeFooterModal, setActiveFooterModal] = useState(null);
  const [activeView, setActiveView] = useState('analyze');
  const [health, setHealth] = useState(null);
  const [samples, setSamples] = useState(SAMPLE_CONTRACTS);
  const [authState, setAuthState] = useState({ status: 'signing_in', uid: null, error: null });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingSourceLabel, setLoadingSourceLabel] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeRecord, setActiveRecord] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');

    try {
      localStorage.setItem('contractlens-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('contractlens-preferences', JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(setAuthState);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchHealth()
      .then((data) => {
        if (!mounted) return;
        setHealth(data);
        return fetchSamples().then((sampleData) => {
          if (mounted && Array.isArray(sampleData?.samples) && sampleData.samples.length > 0) {
            setSamples(sampleData.samples);
          }
        });
      })
      .catch((err) => {
        if (!mounted) return;
        if (err?.code === 'API_URL_NOT_CONFIGURED') {
          setErrorMessage(err.message);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const runAnalysis = async (label, apiFn) => {
    setIsAnalyzing(true);
    setLoadingSourceLabel(label);
    setErrorMessage('');
    setActiveView('analyze');

    try {
      const result = await apiFn();
      setActiveRecord(result);
    } catch (err) {
      setErrorMessage(
        err?.message ||
          'Unable to reach the ContractLens backend API. Verify the Express server is running.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeFile = ({ file, title, analyzeWithoutSaving, includeHindi }) =>
    runAnalysis(title || file.name, () =>
      analyzeUploadedFile({ file, title, analyzeWithoutSaving, includeHindi })
    );

  const handleAnalyzeText = ({ contractText, title, analyzeWithoutSaving, includeHindi }) =>
    runAnalysis(title || 'Pasted Contract Text', () =>
      analyzePastedText({ contractText, title, analyzeWithoutSaving, includeHindi })
    );

  const handleAnalyzeSample = ({ sampleId, analyzeWithoutSaving, includeHindi }) => {
    const sample = samples.find((s) => s.id === sampleId);
    return runAnalysis(`${sample?.title || 'Sample Contract'} (Fictional Demo)`, () =>
      analyzeSampleContract({ sampleId, analyzeWithoutSaving, includeHindi })
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50/70 text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        hasResult={Boolean(activeRecord)}
        health={health}
        authState={authState}
      />

      <main className="no-print flex-1">
        {activeView === 'analyze' && (
          <>
            {isAnalyzing ? (
              <div className="px-4 py-8 sm:px-6">
                <AnalysisLoadingStepper sourceLabel={loadingSourceLabel} />
              </div>
            ) : activeRecord ? (
              <AnalysisDashboard
                record={activeRecord}
                health={health}
                authState={authState}
                onUpdatePersistence={(persistence) =>
                  setActiveRecord((prev) => (prev ? { ...prev, persistence } : prev))
                }
                onUpdateAnalysis={(analysis) =>
                  setActiveRecord((prev) => (prev ? { ...prev, analysis } : prev))
                }
                onNewAnalysis={() => {
                  setActiveRecord(null);
                  setErrorMessage('');
                }}
                onOpenCompare={() => setActiveView('compare')}
              />
            ) : (
              <UploadWorkspace
                samples={samples}
                health={health}
                authState={authState}
                preferences={preferences}
                isAnalyzing={isAnalyzing}
                errorMessage={errorMessage}
                onClearError={() => setErrorMessage('')}
                onAnalyzeFile={handleAnalyzeFile}
                onAnalyzeText={handleAnalyzeText}
                onAnalyzeSample={handleAnalyzeSample}
                onOpenOfferCompare={() => setActiveView('compare-offers')}
              />
            )}
          </>
        )}

        {activeView === 'compare-offers' && (
          <OfferCompareView
            activeRecord={activeRecord}
            samples={samples}
            authState={authState}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            activeRecord={activeRecord}
            onGoToAnalyze={() => setActiveView('analyze')}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            authState={authState}
            onOpenRecord={(record) => {
              setActiveRecord(record);
              setErrorMessage('');
              setActiveView('analyze');
            }}
            onGoToAnalyze={() => setActiveView('analyze')}
          />
        )}
      </main>

      <FooterDisclaimer onOpenModal={setActiveFooterModal} />

      <FooterModal
        activeModal={activeFooterModal}
        onClose={() => setActiveFooterModal(null)}
        onSwitchTab={setActiveFooterModal}
        theme={theme}
        onChangeTheme={setTheme}
        preferences={preferences}
        onUpdatePreferences={(patch) =>
          setPreferences((prev) => ({ ...prev, ...patch }))
        }
        onResetPreferences={() => {
          setPreferences(DEFAULT_PREFERENCES);
          setTheme('light');
          try {
            localStorage.removeItem('contractlens-preferences');
            localStorage.removeItem('contractlens-theme');
          } catch {
            // ignore
          }
        }}
        authState={authState}
        health={health}
      />

      <PrintReportView record={activeRecord} />
    </div>
  );
}
