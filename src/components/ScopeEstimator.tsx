import { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  ESTIMATOR_ADDONS,
  ESTIMATOR_PROJECT_TYPES,
  formatMoney,
  type CurrencyCode,
  type EstimatorAddon,
  type EstimatorProjectType,
} from '../data/freelancerData';
import {
  DEFAULT_SECTION_COPY,
  type SectionHeadingCopy,
} from '../utils/storage';

export interface EstimateSummary {
  projectTypeLabel: string;
  addons: string[];
  pace: 'standard' | 'priority';
  priceRange: string;
  weeksLabel: string;
}

interface ScopeEstimatorProps {
  currency: CurrencyCode;
  projectTypes?: EstimatorProjectType[];
  addons?: EstimatorAddon[];
  headingCopy?: SectionHeadingCopy;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onLockEstimate: (summary: EstimateSummary) => void;
}

const TYPE_ACCENTS: Record<string, string> = {
  'website-dev': '#0D9488',
  'mobile-app': '#1D4ED8',
  'ai-chatbot': '#EA580C',
  'rag-system': '#059669',
};

export function ScopeEstimator({
  currency,
  projectTypes = ESTIMATOR_PROJECT_TYPES,
  addons = ESTIMATOR_ADDONS,
  headingCopy = DEFAULT_SECTION_COPY.estimator,
  onCurrencyChange,
  onLockEstimate,
}: ScopeEstimatorProps) {
  const safeTypes = projectTypes.length > 0 ? projectTypes : ESTIMATOR_PROJECT_TYPES;
  const [selectedTypeId, setSelectedTypeId] = useState<string>(
    safeTypes[2]?.id ?? safeTypes[0].id,
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(() =>
    addons.slice(0, 2).map((a) => a.id),
  );
  const [pace, setPace] = useState<'standard' | 'priority'>('standard');

  const activeType =
    safeTypes.find((item) => item.id === selectedTypeId) ?? safeTypes[0];

  const activeAddons = addons.filter((addon) =>
    selectedAddonIds.includes(addon.id),
  );

  const rawUsd =
    activeType.baseUsd + activeAddons.reduce((sum, item) => sum + item.usd, 0);
  const rawInr =
    activeType.baseInr + activeAddons.reduce((sum, item) => sum + item.inr, 0);
  const rawWeeks =
    activeType.baseWeeks + activeAddons.reduce((sum, item) => sum + item.weeks, 0);

  const paceMultiplier = pace === 'priority' ? 1.2 : 1;
  const lowUsd = Math.round((rawUsd * paceMultiplier) / 50) * 50;
  const highUsd = Math.round((rawUsd * paceMultiplier * 1.18) / 50) * 50;
  const lowInr = Math.round((rawInr * paceMultiplier) / 1000) * 1000;
  const highInr = Math.round((rawInr * paceMultiplier * 1.18) / 1000) * 1000;

  const minWeeks = Math.max(
    1,
    Math.round(pace === 'priority' ? rawWeeks * 0.75 : rawWeeks),
  );
  const maxWeeks = Math.max(minWeeks + 1, Math.ceil(minWeeks * 1.25));

  const priceRange = `${formatMoney(lowUsd, lowInr, currency)} – ${formatMoney(highUsd, highInr, currency)}`;
  const weeksLabel = `${minWeeks}–${maxWeeks} weeks`;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetEstimator = () => {
    setSelectedTypeId(safeTypes[2]?.id ?? safeTypes[0].id);
    setSelectedAddonIds(addons.slice(0, 2).map((a) => a.id));
    setPace('standard');
  };

  const handleLock = () => {
    onLockEstimate({
      projectTypeLabel: activeType.label,
      addons: activeAddons.map((a) => a.label),
      pace,
      priceRange,
      weeksLabel,
    });
  };

  const activeAccent = TYPE_ACCENTS[activeType.id] ?? '#1D4ED8';

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E1525]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
              {headingCopy.kicker}
            </p>
            <h2
              id="estimator-heading"
              className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {headingCopy.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div
              className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800"
              role="group"
              aria-label="Currency selector"
            >
              {(['USD', 'INR'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === code
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code === 'USD' ? 'USD ($)' : 'INR (₹)'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetEstimator}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Reset estimator"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left configuration */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                01. Choose a starting build
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {safeTypes.map((type) => {
                  const selected = type.id === activeType.id;
                  const accent = TYPE_ACCENTS[type.id] ?? '#1D4ED8';
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedTypeId(type.id)}
                      style={
                        selected
                          ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` }
                          : undefined
                      }
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FAFBFD] dark:bg-slate-900'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <span className="font-semibold text-sm text-slate-900 dark:text-white">
                          {type.label}
                        </span>
                        <span
                          className="font-mono text-xs font-medium tabular-nums shrink-0"
                          style={{ color: accent }}
                        >
                          {formatMoney(type.baseUsd, type.baseInr, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {type.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                02. Add capabilities you need
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {addons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      aria-pressed={checked}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        checked
                          ? 'bg-blue-50/50 dark:bg-blue-950/35 border-blue-500/60 dark:border-blue-500/70 text-slate-900 dark:text-white'
                          : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                            checked
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </span>
                        <span className="text-xs font-medium leading-snug">
                          {addon.label}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        +{formatMoney(addon.usd, addon.inr, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
                03. Delivery pace
              </h3>
              <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200/80 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPace('standard')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pace === 'standard'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Standard Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setPace('priority')}
                  className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pace === 'priority'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Priority Sprint (+20%)
                </button>
              </div>
            </div>
          </div>

          {/* Right live estimate readout */}
          <div className="lg:col-span-5 bg-[#0B1120] dark:bg-slate-950 border border-transparent dark:border-slate-800 text-slate-100 rounded-2xl p-6 md:p-8 lg:sticky lg:top-24 overflow-hidden">
            <div
              className="h-1 w-full rounded-full mb-6"
              style={{
                background: `linear-gradient(90deg, ${activeAccent}, #059669, #F59E0B)`,
              }}
            />

            <p className="text-xs font-medium text-slate-400 mb-1">
              Estimated Fixed-Price Range
            </p>
            <div className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums mb-2">
              {priceRange}
            </div>
            <p className="text-sm text-slate-300 mb-6">
              Typical delivery:{' '}
              <span className="font-mono font-medium text-emerald-400 tabular-nums">
                {weeksLabel}
              </span>{' '}
              · Split into 2–3 milestones
            </p>

            <div className="border-t border-slate-800 pt-5 mb-6 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-200">{activeType.label}</span>
                <span className="font-mono text-xs tabular-nums text-white">
                  {formatMoney(activeType.baseUsd, activeType.baseInr, currency)}
                </span>
              </div>
              {activeAddons.map((addon) => (
                <div
                  key={addon.id}
                  className="flex items-center justify-between gap-4 text-slate-400"
                >
                  <span className="truncate">{addon.label}</span>
                  <span className="font-mono text-xs tabular-nums text-slate-300 shrink-0">
                    +{formatMoney(addon.usd, addon.inr, currency)}
                  </span>
                </div>
              ))}
              {pace === 'priority' && (
                <div className="flex items-center justify-between gap-4 text-amber-300">
                  <span>Priority dedicated sprint</span>
                  <span className="font-mono text-xs tabular-nums shrink-0">+20%</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLock}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Lock In This Estimate
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Includes written specification, Day-1 NDA, full Git code ownership, and 30-day post-launch warranty.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
