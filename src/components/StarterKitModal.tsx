import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import {
  formatMoney,
  type CurrencyCode,
  type StarterKit,
} from '../data/freelancerData';

interface StarterKitModalProps {
  kit: StarterKit | null;
  currency: CurrencyCode;
  onClose: () => void;
  onRequestKit: (kit: StarterKit, tier: 'self-hosted' | 'custom-setup') => void;
}

export function StarterKitModal({
  kit,
  currency,
  onClose,
  onRequestKit,
}: StarterKitModalProps) {
  const [tier, setTier] = useState<'self-hosted' | 'custom-setup'>('custom-setup');
  const [activeTab, setActiveTab] = useState<'modules' | 'faq'>('modules');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (!kit) return;
    setTier('custom-setup');
    setActiveTab('modules');
    setOpenFaqIndex(0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [kit, onClose]);

  if (!kit) return null;

  const currentPrice =
    tier === 'self-hosted'
      ? formatMoney(kit.selfHostedUsd, kit.selfHostedInr, currency)
      : formatMoney(kit.customSetupUsd, kit.customSetupInr, currency);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111A2E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {kit.category} · {kit.deployments} · Delivery in {kit.deliveryDays}
            </p>
            <h3
              id="kit-modal-title"
              className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {kit.name} — {kit.subtitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close starter kit details"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {kit.tagline}
          </p>

          {/* Tier toggle */}
          <div className="p-5 bg-slate-50 dark:bg-slate-900/70 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div
                className="inline-flex p-1 bg-white dark:bg-[#0B1120] rounded-lg border border-slate-200 dark:border-slate-800"
                role="group"
                aria-label="License tier"
              >
                <button
                  type="button"
                  onClick={() => setTier('self-hosted')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tier === 'self-hosted'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Source License
                </button>
                <button
                  type="button"
                  onClick={() => setTier('custom-setup')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tier === 'custom-setup'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Custom Setup &amp; Launch
                </button>
              </div>
              <div className="font-mono text-2xl font-medium text-slate-900 dark:text-white tabular-nums">
                {currentPrice}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {tier === 'self-hosted'
                ? 'Full TypeScript + PostgreSQL source repository with deployment docs so your team can self-host immediately.'
                : 'I brand the app for your business, migrate your existing spreadsheet data, deploy on your cloud account, and include 30 days of support.'}
            </p>
          </div>

          {/* Highlights */}
          <ul className="space-y-2">
            {kit.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
              >
                <Check className="w-4 h-4 text-[#0F6CBD] dark:text-blue-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Tabs */}
          <div>
            <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('modules')}
                className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'modules'
                    ? 'border-[#0F6CBD] dark:border-blue-500 text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Included Modules ({kit.modules.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('faq')}
                className={`pb-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'faq'
                    ? 'border-[#0F6CBD] dark:border-blue-500 text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Common Questions ({kit.faqs.length})
              </button>
            </div>

            {activeTab === 'modules' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {kit.modules.map((mod) => (
                  <div
                    key={mod.name}
                    className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                  >
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                      {mod.name}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl">
                {kit.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.q} className="p-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 dark:text-white cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
          <span className="text-xs text-slate-600 dark:text-slate-400">
            One-time fixed fee · Full source code transferred to your Git repo
          </span>
          <button
            type="button"
            onClick={() => onRequestKit(kit, tier)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request {kit.name}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
