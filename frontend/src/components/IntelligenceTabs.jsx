import { AlertTriangle, BookOpenCheck, CheckSquare, ListChecks } from 'lucide-react';
import { CitationsTab } from './CitationsTab.jsx';
import { KeyFactsTab } from './KeyFactsTab.jsx';
import { MissingProtectionsTab } from './MissingProtectionsTab.jsx';
import { RedFlagsTab } from './RedFlagsTab.jsx';

export function IntelligenceTabs({
  analysis,
  explanationLang,
  activeTab,
  onChangeTab,
  severityFilter,
  onChangeSeverityFilter,
  onLocateQuote,
  selectedFlagIds,
  onToggleSelectFlag,
  selectedMissing,
  onToggleSelectMissing,
}) {
  const tabs = [
    {
      id: 'red-flags',
      label: 'Red Flags',
      count: analysis.red_flags.length,
      icon: AlertTriangle,
    },
    {
      id: 'key-facts',
      label: 'Key Facts',
      count: analysis.key_facts.length,
      icon: ListChecks,
    },
    {
      id: 'missing',
      label: 'Missing Protections',
      count: analysis.missing_protections.length,
      icon: CheckSquare,
    },
    {
      id: 'citations',
      label: 'Sources & Citations',
      count: analysis.citations.length,
      icon: BookOpenCheck,
    },
  ];

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-[#11141B]">
      {/* Tab bar */}
      <div className="flex overflow-x-auto border-b border-zinc-200/80 px-2 pt-2 dark:border-zinc-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-indigo-600 text-zinc-900 dark:border-indigo-400 dark:text-zinc-50'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                  active
                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="custom-scrollbar max-h-[600px] overflow-y-auto p-4 lg:max-h-[680px]">
        {activeTab === 'red-flags' && (
          <RedFlagsTab
            redFlags={analysis.red_flags}
            hindiRedFlags={analysis.hindi_explanations?.red_flags}
            explanationLang={explanationLang}
            severityFilter={severityFilter}
            onChangeSeverityFilter={onChangeSeverityFilter}
            onLocateQuote={onLocateQuote}
            selectedFlagIds={selectedFlagIds}
            onToggleSelectFlag={onToggleSelectFlag}
          />
        )}
        {activeTab === 'key-facts' && (
          <KeyFactsTab keyFacts={analysis.key_facts} onLocateQuote={onLocateQuote} />
        )}
        {activeTab === 'missing' && (
          <MissingProtectionsTab
            missingProtections={analysis.missing_protections}
            selectedMissing={selectedMissing}
            onToggleSelectMissing={onToggleSelectMissing}
          />
        )}
        {activeTab === 'citations' && (
          <CitationsTab citations={analysis.citations} onLocateQuote={onLocateQuote} />
        )}
      </div>
    </section>
  );
}
