import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Mail,
  MessageSquare,
  X,
} from 'lucide-react';
import {
  FREELANCER_PROFILE,
  STARTER_KITS,
  type CurrencyCode,
} from '../data/freelancerData';
import type {
  FreelancerProfile,
  InquiryTrack,
  SavedInquiry,
} from '../utils/storage';

export interface InquiryPrefill {
  track?: InquiryTrack;
  subject?: string;
  budget?: string;
  timeline?: string;
  details?: string;
}

interface InquiryModalProps {
  open: boolean;
  prefill: InquiryPrefill | null;
  currency: CurrencyCode;
  profile?: FreelancerProfile;
  starterKits?: typeof STARTER_KITS;
  onClose: () => void;
  onSubmitInquiry: (inquiry: SavedInquiry) => void;
}

const TRACK_OPTIONS: {
  id: InquiryTrack;
  title: string;
  description: string;
}[] = [
  {
    id: 'project',
    title: 'Start a Custom Project',
    description: 'Website, mobile app, Claude AI chatbot, or RAG & Vector DB pipeline built from scratch.',
  },
  {
    id: 'kit',
    title: 'Customize a Blueprint Kit',
    description: 'Launch StudioWeb, AppLaunch, ClaudeBot, or VectorRAG + MCP tailored to your stack.',
  },
  {
    id: 'call',
    title: 'Book a 25-Min Discovery Call',
    description: 'Walk through your website, app, or AI architecture directly with me — zero pitch.',
  },
];

const BUDGET_PRESETS_USD = [
  'Under $1,500',
  '$1,500 – $3,000',
  '$3,000 – $6,000',
  '$6,000+',
];

const BUDGET_PRESETS_INR = [
  'Under ₹1,00,000',
  '₹1,00,000 – ₹2,50,000',
  '₹2,50,000 – ₹5,00,000',
  '₹5,00,000+',
];

const TIMELINE_OPTIONS = [
  'Within 2 weeks',
  '1 month',
  '2–3 months',
  'Flexible / Exploring',
];

export function InquiryModal({
  open,
  prefill,
  currency,
  profile = FREELANCER_PROFILE,
  starterKits = STARTER_KITS,
  onClose,
  onSubmitInquiry,
}: InquiryModalProps) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [track, setTrack] = useState<InquiryTrack>('project');
  const [subject, setSubject] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('1 month');
  const [details, setDetails] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<SavedInquiry | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const initialTrack = prefill?.track ?? 'project';
    setTrack(initialTrack);
    setSubject(prefill?.subject ?? (initialTrack === 'kit' ? starterKits[0]?.name ?? '' : ''));
    setBudget(prefill?.budget ?? '');
    setTimeline(prefill?.timeline ?? '1 month');
    setDetails(prefill?.details ?? '');
    setError('');
    setSubmittedRecord(null);
    setCopied(false);

    // If prefilled with a concrete track or subject, jump straight to Step 1
    if (prefill?.track || prefill?.subject || prefill?.details) {
      setStep(1);
    } else {
      setStep(0);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, prefill, onClose]);

  if (!open) return null;

  const budgetPresets = currency === 'INR' ? BUDGET_PRESETS_INR : BUDGET_PRESETS_USD;

  const handleSelectTrack = (selected: InquiryTrack) => {
    setTrack(selected);
    setError('');
    if (selected === 'kit' && !subject) {
      setSubject(starterKits[0]?.name ?? '');
    }
    setStep(1);
  };

  const handleContinueToContact = () => {
    setError('');
    if (track === 'kit' && !subject.trim()) {
      setError('Please pick a starter kit.');
      return;
    }
    if (track === 'project' && !subject.trim() && !details.trim()) {
      setError('Add a short project title or description so I can prepare.');
      return;
    }
    setStep(2);
  };

  const handleFinalSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const record: SavedInquiry = {
      id: `inq_${Date.now()}`,
      createdAt: new Date().toISOString(),
      track,
      name: cleanName,
      email: cleanEmail,
      phone: phone.trim(),
      company: company.trim(),
      subject:
        subject.trim() ||
        (track === 'call' ? '25-Min Discovery Call' : 'Custom Freelance Project'),
      budget: budget.trim() || 'To be discussed',
      timeline,
      details: details.trim() || 'No additional notes provided.',
      currency,
    };

    onSubmitInquiry(record);
    setSubmittedRecord(record);
    setStep(3);
  };

  const buildBriefText = (rec: SavedInquiry) =>
    [
      `Hi ${profile.brandName} — new project brief from ${rec.name}`,
      `Track: ${rec.track === 'kit' ? 'Starter Kit' : rec.track === 'call' ? 'Discovery Call' : 'Custom Project'}`,
      `Topic: ${rec.subject}`,
      `Budget: ${rec.budget}`,
      `Timeline: ${rec.timeline}`,
      rec.company ? `Company: ${rec.company}` : null,
      `Email: ${rec.email}${rec.phone ? ` · Phone: ${rec.phone}` : ''}`,
      `Notes: ${rec.details}`,
    ]
      .filter(Boolean)
      .join('\n');

  const handleCopyBrief = async () => {
    if (!submittedRecord) return;
    try {
      await navigator.clipboard.writeText(buildBriefText(submittedRecord));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const progressPercent = step === 0 ? 25 : step === 1 ? 55 : step === 2 ? 85 : 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111A2E] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar & progress */}
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Direct to {profile.fullName} · Replies within 24 hours
              </p>
              <h3
                id="inquiry-modal-title"
                className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {step === 0 && 'How can I help with your project?'}
                {step === 1 &&
                  (track === 'kit'
                    ? 'Select kit & launch details'
                    : track === 'call'
                      ? 'Pick a topic for our call'
                      : 'Tell me about what you are building')}
                {step === 2 && 'Where should I send your fixed-price scope?'}
                {step === 3 && 'Project brief saved & ready to send'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry modal"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-4 h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F6CBD] dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Step 0: Track chooser */}
        {step === 0 && (
          <div className="p-6 space-y-3">
            {TRACK_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectTrack(opt.id)}
                className="w-full text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#0F6CBD] dark:hover:border-blue-500 hover:bg-sky-50/40 dark:hover:bg-blue-950/30 transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white mb-1">
                    {opt.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Scope details */}
        {step === 1 && (
          <div className="p-6 space-y-5">
            {track === 'kit' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Which Starter Kit?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {starterKits.map((kit) => (
                    <button
                      key={kit.id}
                      type="button"
                      onClick={() => setSubject(`${kit.name} (${kit.subtitle})`)}
                      className={`text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer ${
                        subject.startsWith(kit.name)
                          ? 'border-[#0F6CBD] dark:border-blue-500 bg-sky-50/50 dark:bg-blue-950/40 text-slate-900 dark:text-white font-medium'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {kit.name}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {kit.subtitle}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="modal-subject"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {track === 'call' ? 'Main goal for the call' : 'Project title or focus'}
                </label>
                <input
                  id="modal-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={
                    track === 'call'
                      ? 'e.g., Scope a Claude RAG chatbot over our PDF manuals'
                      : 'e.g., React + Tailwind website with FastAPI AI support chat'
                  }
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
                />
              </div>
            )}

            {track !== 'call' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Target budget ({currency})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {budgetPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudget(preset)}
                      className={`px-3 py-2 text-xs font-mono tabular-nums rounded-lg border transition-colors text-left cursor-pointer ${
                        budget === preset
                          ? 'border-[#0F6CBD] dark:border-blue-500 bg-sky-50/60 dark:bg-blue-950/40 text-slate-900 dark:text-white font-medium'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                {budget && !budgetPresets.includes(budget) && (
                  <p className="mt-2 text-xs font-mono text-[#0F6CBD] dark:text-blue-400 tabular-nums">
                    Locked from estimator: {budget}
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Preferred timeline
              </label>
              <div className="flex flex-wrap gap-2">
                {TIMELINE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTimeline(opt)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      timeline === opt
                        ? 'border-[#0F6CBD] dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-details"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Brief notes (features, links, or questions)
              </label>
              <textarea
                id="modal-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share key screens, integrations, or an existing site URL..."
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={handleContinueToContact}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Contact details */}
        {step === 2 && (
          <form onSubmit={handleFinalSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="modal-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Your name *
                </label>
                <input
                  id="modal-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Menon"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label
                  htmlFor="modal-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Work email *
                </label>
                <input
                  id="modal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@company.com"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="modal-phone"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  WhatsApp or phone (optional)
                </label>
                <input
                  id="modal-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label
                  htmlFor="modal-company"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Company or brand (optional)
                </label>
                <input
                  id="modal-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Brightline Clinics"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F6CBD] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#0F6CBD]/15 dark:focus:ring-blue-500/20"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                Save &amp; Send Brief
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation + Direct dispatch options */}
        {step === 3 && submittedRecord && (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Check className="w-4 h-4 text-[#0F6CBD] dark:text-blue-400" />
                Brief saved locally for {submittedRecord.name}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {submittedRecord.subject} · {submittedRecord.budget} ·{' '}
                {submittedRecord.timeline}
              </p>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Your brief is stored in your browser under Saved Briefs. Send it directly via WhatsApp or email for an immediate response:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href={`https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(buildBriefText(submittedRecord))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp Now
              </a>
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent(`Project Brief: ${submittedRecord.subject}`)}&body=${encodeURIComponent(buildBriefText(submittedRecord))}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                Open Email
              </a>
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#0F6CBD] dark:text-blue-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Brief'}
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
