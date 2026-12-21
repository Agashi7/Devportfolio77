import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  AllSectionCopy,
  FooterContent,
  HeroContent,
  ProofMetric,
  WebsiteCmsState,
} from '../../utils/storage';
import {
  CARD_CLS,
  FieldLabel,
  INPUT_CLS,
  ImageUploadControl,
  MONO_INPUT_CLS,
  PRIMARY_BTN_CLS,
  SUB_PANEL_CLS,
} from './AdminShared';

interface HeroAndCopyEditorProps {
  cms: WebsiteCmsState;
  onSave: (patch: Partial<WebsiteCmsState>, toastMessage: string) => void;
}

const SECTION_LABELS: { key: keyof AllSectionCopy; label: string }[] = [
  { key: 'craft', label: 'Interactive Demo Lab' },
  { key: 'skills', label: 'Technical Skills' },
  { key: 'services', label: 'Core Services' },
  { key: 'work', label: 'Case Studies' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'starterKits', label: 'Ready-to-Launch Blueprints' },
  { key: 'estimator', label: 'Scope Estimator' },
  { key: 'process', label: 'Process & Engagement' },
  { key: 'contact', label: 'Contact Section' },
];

export function HeroAndCopyEditor({ cms, onSave }: HeroAndCopyEditorProps) {
  const [hero, setHero] = useState<HeroContent>(cms.hero);
  const [heroImage, setHeroImage] = useState(cms.profile.heroImage);
  const [metrics, setMetrics] = useState<ProofMetric[]>(cms.proofMetrics);
  const [sections, setSections] = useState<AllSectionCopy>(cms.sectionCopy);
  const [footer, setFooter] = useState<FooterContent>(cms.footer);
  const [trustInput, setTrustInput] = useState(cms.hero.trustNotes.join('\n'));

  useEffect(() => {
    setHero(cms.hero);
    setHeroImage(cms.profile.heroImage);
    setMetrics(cms.proofMetrics);
    setSections(cms.sectionCopy);
    setFooter(cms.footer);
    setTrustInput(cms.hero.trustNotes.join('\n'));
  }, [cms]);

  const handleSaveHero = (e: FormEvent) => {
    e.preventDefault();
    const trustNotes = trustInput
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    onSave(
      {
        hero: { ...hero, trustNotes },
        profile: { ...cms.profile, heroImage },
        proofMetrics: metrics,
      },
      'Hero, avatar & proof metrics updated',
    );
  };

  const handleSaveSections = (e: FormEvent) => {
    e.preventDefault();
    onSave({ sectionCopy: sections }, 'Section headings updated');
  };

  const handleSaveFooter = (e: FormEvent) => {
    e.preventDefault();
    onSave({ footer }, 'Contact & footer copy updated');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Hero, Headings &amp; Footer Copy
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Edit your hero headline, buttons, waving avatar image, KPI strip, every section heading, and footer copy.
        </p>
      </div>

      {/* Hero + Proof Metrics */}
      <form
        onSubmit={handleSaveHero}
        className={`${CARD_CLS} p-6 space-y-5`}
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Hero Banner &amp; Avatar</h2>

        <div>
          <FieldLabel>Hero Headline</FieldLabel>
          <input
            type="text"
            value={hero.headline}
            onChange={(e) => setHero({ ...hero, headline: e.target.value })}
            className={INPUT_CLS}
          />
        </div>

        <div>
          <FieldLabel>Hero Lead Paragraph</FieldLabel>
          <textarea
            rows={3}
            value={hero.subheadline}
            onChange={(e) => setHero({ ...hero, subheadline: e.target.value })}
            className={INPUT_CLS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Primary Button Label</FieldLabel>
            <input
              type="text"
              value={hero.primaryCtaLabel}
              onChange={(e) => setHero({ ...hero, primaryCtaLabel: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel>Secondary Link Label</FieldLabel>
            <input
              type="text"
              value={hero.secondaryCtaLabel}
              onChange={(e) => setHero({ ...hero, secondaryCtaLabel: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </div>

        <ImageUploadControl
          label="Hero Avatar Image (URL or upload PNG/JPG/WebP)"
          value={heroImage}
          onChange={setHeroImage}
        />

        <div>
          <FieldLabel>Trust Strip Items (one per line)</FieldLabel>
          <textarea
            rows={2}
            value={trustInput}
            onChange={(e) => setTrustInput(e.target.value)}
            className={INPUT_CLS}
          />
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Hero KPI Proof Metrics ({metrics.length})
            </h3>
            <button
              type="button"
              onClick={() =>
                setMetrics([...metrics, { value: '10+', label: 'New proof metric' }])
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Metric
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {metrics.map((metric, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 p-2.5 ${SUB_PANEL_CLS}`}
              >
                <input
                  type="text"
                  value={metric.value}
                  onChange={(e) => {
                    const next = [...metrics];
                    next[idx] = { ...metric, value: e.target.value };
                    setMetrics(next);
                  }}
                  aria-label={`Metric ${idx + 1} value`}
                  className={`${MONO_INPUT_CLS} w-20 shrink-0`}
                />
                <input
                  type="text"
                  value={metric.label}
                  onChange={(e) => {
                    const next = [...metrics];
                    next[idx] = { ...metric, label: e.target.value };
                    setMetrics(next);
                  }}
                  aria-label={`Metric ${idx + 1} label`}
                  className={INPUT_CLS}
                />
                <button
                  type="button"
                  onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))}
                  aria-label="Delete metric"
                  className="p-1.5 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="submit" className={PRIMARY_BTN_CLS}>
            Save Hero &amp; Metrics
          </button>
        </div>
      </form>

      {/* Section Headings */}
      <form
        onSubmit={handleSaveSections}
        className={`${CARD_CLS} p-6 space-y-4`}
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          All Section Headings &amp; Kickers
        </h2>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {SECTION_LABELS.map(({ key, label }) => {
            const entry = sections[key];
            return (
              <div key={key} className="py-4 first:pt-1 last:pb-1 space-y-2.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{label}</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <FieldLabel>Kicker</FieldLabel>
                    <input
                      type="text"
                      value={entry.kicker}
                      onChange={(e) =>
                        setSections({
                          ...sections,
                          [key]: { ...entry, kicker: e.target.value },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <FieldLabel>Heading</FieldLabel>
                    <input
                      type="text"
                      value={entry.title}
                      onChange={(e) =>
                        setSections({
                          ...sections,
                          [key]: { ...entry, title: e.target.value },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
                {(key === 'craft' || key === 'contact') && (
                  <div>
                    <FieldLabel>Supporting Description</FieldLabel>
                    <textarea
                      rows={2}
                      value={entry.subtitle}
                      onChange={(e) =>
                        setSections({
                          ...sections,
                          [key]: { ...entry, subtitle: e.target.value },
                        })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button type="submit" className={PRIMARY_BTN_CLS}>
            Save Section Headings
          </button>
        </div>
      </form>

      {/* Contact & Footer Copy */}
      <form
        onSubmit={handleSaveFooter}
        className={`${CARD_CLS} p-6 space-y-4`}
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Contact Card &amp; Footer Copy
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Contact Form Heading</FieldLabel>
            <input
              type="text"
              value={footer.contactHeading}
              onChange={(e) => setFooter({ ...footer, contactHeading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel>Newsletter Heading</FieldLabel>
            <input
              type="text"
              value={footer.newsletterTitle}
              onChange={(e) => setFooter({ ...footer, newsletterTitle: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
        </div>

        <div>
          <FieldLabel>Contact Form Helper Text</FieldLabel>
          <input
            type="text"
            value={footer.contactSubheading}
            onChange={(e) => setFooter({ ...footer, contactSubheading: e.target.value })}
            className={INPUT_CLS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Footer Brand Tagline</FieldLabel>
            <textarea
              rows={2}
              value={footer.tagline}
              onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel>Newsletter Description</FieldLabel>
            <textarea
              rows={2}
              value={footer.newsletterDescription}
              onChange={(e) =>
                setFooter({ ...footer, newsletterDescription: e.target.value })
              }
              className={INPUT_CLS}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="submit" className={PRIMARY_BTN_CLS}>
            Save Footer &amp; Contact Copy
          </button>
        </div>
      </form>
    </div>
  );
}
