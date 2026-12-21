import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  FileText,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Moon,
  Phone,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  formatMoney,
  type CaseStudy,
  type CurrencyCode,
  type StarterKit,
} from './data/freelancerData';
import {
  deleteSavedInquiry,
  loadCmsState,
  loadCurrencyPreference,
  loadNewsletterEmail,
  loadSavedInquiries,
  loadThemePreference,
  resetCmsState,
  saveCmsState,
  saveCurrencyPreference,
  saveInquiry,
  saveNewsletterEmail,
  saveThemePreference,
  updateInquiryStatus,
  type InquiryStatus,
  type SavedInquiry,
  type ThemeMode,
  type WebsiteCmsState,
} from './utils/storage';
import { ResilientImage } from './components/ResilientImage';
import { LiveCraftStudio } from './components/LiveCraftStudio';
import { SkillsSection } from './components/SkillsSection';
import { AdminPortal } from './components/AdminPortal';
import { AdminLoginPage } from './components/AdminLoginPage';
import { ScopeEstimator, type EstimateSummary } from './components/ScopeEstimator';
import { StarterKitModal } from './components/StarterKitModal';
import { CaseStudyModal } from './components/CaseStudyModal';
import { InquiryModal, type InquiryPrefill } from './components/InquiryModal';
import { SavedBriefsDrawer } from './components/SavedBriefsDrawer';
import {
  auth,
  checkIsAuthorizedAdmin,
  deleteInquiryFromFirestore,
  fetchInquiriesForAdmin,
  fetchPublishedCms,
  publishCmsToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
  submitInquiryToFirestore,
  subscribeEmailToFirestore,
  updateInquiryStatusInFirestore,
} from './lib/firebase';

type WorkFilter = 'All' | CaseStudy['category'];
type KitFilter = 'All' | StarterKit['category'];

const WORK_CATEGORIES: WorkFilter[] = [
  'All',
  'Websites',
  'Mobile Apps',
  'AI Chatbots',
  'RAG & MCP',
];

const KIT_CATEGORIES: KitFilter[] = [
  'All',
  'Websites',
  'Mobile Apps',
  'AI Chatbots',
  'RAG Systems',
];

const NAV_LINKS = [
  { href: '#skills', label: 'Skills' },
  { href: '#services', label: 'Services' },
  { href: '#work', label: 'Work' },
  { href: '#starter-kits', label: 'Blueprints' },
  { href: '#estimator', label: 'Estimator' },
];

const SKILL_WORK_QUERY_MAP: Record<string, string> = {
  HTML5: 'HTML',
  CSS3: 'CSS',
  'JavaScript (ES6+)': 'JavaScript',
  'LLM Systems': 'LLM',
  'RAG Pipelines': 'RAG',
  'MCP (Model Context Protocol)': 'MCP',
  'Vector Databases': 'Vector DB',
  'Mobile App Development': 'Mobile App',
};

const METRIC_COLORS = ['#2563EB', '#059669', '#EA580C', '#0D9488'];

const SERVICE_ACCENTS = [
  '#2563EB',
  '#0D9488',
  '#EA580C',
  '#059669',
];

const KIT_ACCENTS: Record<StarterKit['category'], string> = {
  Websites: '#2563EB',
  'Mobile Apps': '#0D9488',
  'AI Chatbots': '#EA580C',
  'RAG Systems': '#059669',
};

export default function App() {
  const [viewMode, setViewMode] = useState<'public' | 'admin-login' | 'admin'>(() => {
    if (typeof window === 'undefined') return 'public';
    const hash = window.location.hash;
    const params = new URLSearchParams(window.location.search);
    if (hash === '#admin-login' || params.get('admin') === 'login') return 'admin-login';
    if (hash === '#admin' || params.get('admin') === '1') return 'admin';
    return 'public';
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInquiries, setAdminInquiries] = useState<SavedInquiry[]>([]);
  const [syncMessage, setSyncMessage] = useState('');

  const [cms, setCms] = useState<WebsiteCmsState>(() => loadCmsState());
  const [currency, setCurrency] = useState<CurrencyCode>(() => loadCurrencyPreference());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Portfolio filtering
  const [workFilter, setWorkFilter] = useState<WorkFilter>('All');
  const [workQuery, setWorkQuery] = useState('');
  const [activeCaseStudy, setActiveCaseStudy] = useState<CaseStudy | null>(null);

  // Starter Kits filtering
  const [kitFilter, setKitFilter] = useState<KitFilter>('All');
  const [activeKit, setActiveKit] = useState<StarterKit | null>(null);

  // Inquiry modal & saved briefs
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryPrefill, setInquiryPrefill] = useState<InquiryPrefill | null>(null);
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>(() =>
    loadSavedInquiries(),
  );
  const [briefsDrawerOpen, setBriefsDrawerOpen] = useState(false);

  // Inline contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactScope, setContactScope] = useState(
    'Website Development (HTML, CSS, React, Tailwind)',
  );
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  // Persistent footer newsletter
  const [newsletterInput, setNewsletterInput] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(() =>
    loadNewsletterEmail(),
  );
  const [newsletterError, setNewsletterError] = useState('');

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#admin-login') {
        setViewMode('admin-login');
      } else if (window.location.hash === '#admin') {
        setViewMode('admin');
      } else if (window.location.hash === '#top' || window.location.hash === '') {
        setViewMode('public');
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  // Firebase Auth readiness & admin role verification
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setAuthUser(user);
      if (user) {
        const authorized = await checkIsAuthorizedAdmin(user);
        if (!active) return;
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
        setAdminInquiries([]);
      }
      setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Load published CMS content from Firestore once on startup
  useEffect(() => {
    let active = true;
    fetchPublishedCms()
      .then((remoteCms) => {
        if (!active || !remoteCms) return;
        setCms(saveCmsState(remoteCms));
      })
      .catch(() => {
        // Fallback smoothly to cached/default content if offline or unseeded
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch private inquiries strictly when verified admin opens Admin Portal
  useEffect(() => {
    if (!authReady || !authUser || !isAdmin || viewMode !== 'admin') return;
    let active = true;
    fetchInquiriesForAdmin()
      .then((items) => {
        if (active) setAdminInquiries(items);
      })
      .catch(() => {
        // Handled by structured Firestore error handler
      });
    return () => {
      active = false;
    };
  }, [authReady, authUser, isAdmin, viewMode]);

  useEffect(() => {
    saveThemePreference(theme);
  }, [theme]);

  const showSyncStatus = (msg: string) => {
    setSyncMessage(msg);
    window.setTimeout(() => {
      setSyncMessage((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const openAdminLoginOrPortal = () => {
    if (authUser && isAdmin) {
      setViewMode('admin');
      if (window.location.hash !== '#admin') {
        window.history.replaceState(null, '', '#admin');
      }
    } else {
      setViewMode('admin-login');
      if (window.location.hash !== '#admin-login') {
        window.history.replaceState(null, '', '#admin-login');
      }
    }
    window.scrollTo(0, 0);
  };

  const enterAdminPortal = () => {
    if (!authUser || !isAdmin) {
      openAdminLoginOrPortal();
      return;
    }
    setViewMode('admin');
    if (window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
    }
    window.scrollTo(0, 0);
  };

  const exitAdminPortal = () => {
    setViewMode('public');
    if (
      window.location.hash === '#admin' ||
      window.location.hash === '#admin-login'
    ) {
      window.history.replaceState(null, '', '#top');
    }
    window.scrollTo(0, 0);
  };

  const handleAdminSignIn = async () => {
    const user = await signInAdminWithGoogle();
    const authorized = await checkIsAuthorizedAdmin(user);
    setAuthUser(user);
    setIsAdmin(authorized);
    if (authorized) {
      setViewMode('admin');
      window.history.replaceState(null, '', '#admin');
      window.scrollTo(0, 0);
    }
  };

  const handleAdminSignOut = async () => {
    await signOutAdmin();
    setAuthUser(null);
    setIsAdmin(false);
    setAdminInquiries([]);
    setViewMode('admin-login');
    window.history.replaceState(null, '', '#admin-login');
    window.scrollTo(0, 0);
  };

  const handleUpdateCms = (next: WebsiteCmsState) => {
    setCms(saveCmsState(next));
    if (authUser && isAdmin) {
      showSyncStatus('Saving to cloud…');
      void publishCmsToFirestore(next, authUser.uid)
        .then(() => showSyncStatus('Saved to cloud'))
        .catch(() => showSyncStatus('Saved locally (cloud sync failed)'));
    }
  };

  const handleResetCms = () => {
    const defaults = resetCmsState();
    setCms(defaults);
    if (authUser && isAdmin) {
      showSyncStatus('Resetting cloud content…');
      void publishCmsToFirestore(defaults, authUser.uid)
        .then(() => showSyncStatus('Cloud reset complete'))
        .catch(() => showSyncStatus('Reset locally (cloud sync failed)'));
    }
  };

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    saveCurrencyPreference(next);
  };

  const openInquiry = (prefill: InquiryPrefill | null = null) => {
    setInquiryPrefill(prefill);
    setInquiryOpen(true);
    setMobileMenuOpen(false);
  };

  const handleSaveInquiry = (record: SavedInquiry) => {
    // Keep visitor's local receipt copy in their browser drawer
    const nextLocal = saveInquiry(record);
    setSavedInquiries(nextLocal);
    if (authUser && isAdmin && viewMode === 'admin') {
      setAdminInquiries((prev) => [{ status: 'New', ...record }, ...prev]);
    }
    void submitInquiryToFirestore(record).catch(() => {
      // Local copy remains saved even if network fails
    });
  };

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus) => {
    const nextLocal = updateInquiryStatus(id, status);
    setSavedInquiries(nextLocal);
    setAdminInquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    if (authUser && isAdmin) {
      void updateInquiryStatusInFirestore(id, status).catch(() => {
        // Error surfaced in logs by handleFirestoreError
      });
    }
  };

  const handleDeleteInquiry = (id: string) => {
    const nextLocal = deleteSavedInquiry(id);
    setSavedInquiries(nextLocal);
    setAdminInquiries((prev) => prev.filter((item) => item.id !== id));
    if (authUser && isAdmin) {
      void deleteInquiryFromFirestore(id).catch(() => {
        // Error surfaced in logs by handleFirestoreError
      });
    }
  };

  const handleLockEstimate = (summary: EstimateSummary) => {
    const addonsLine =
      summary.addons.length > 0
        ? `Add-ons: ${summary.addons.join(', ')}. `
        : '';
    openInquiry({
      track: 'project',
      subject: summary.projectTypeLabel,
      budget: summary.priceRange,
      timeline: summary.weeksLabel,
      details: `${addonsLine}Pace: ${summary.pace === 'priority' ? 'Priority Sprint' : 'Standard Schedule'}.`,
    });
  };

  const handleRequestKit = (
    kit: StarterKit,
    tier: 'self-hosted' | 'custom-setup',
  ) => {
    const price =
      tier === 'self-hosted'
        ? formatMoney(kit.selfHostedUsd, kit.selfHostedInr, currency)
        : formatMoney(kit.customSetupUsd, kit.customSetupInr, currency);
    setActiveKit(null);
    openInquiry({
      track: 'kit',
      subject: `${kit.name} (${kit.subtitle})`,
      budget: price,
      timeline: 'Within 2 weeks',
      details: `Selected tier: ${tier === 'self-hosted' ? 'Source License' : 'Custom Setup & Launch'}.`,
    });
  };

  const handleBuildSimilar = (study: CaseStudy) => {
    setActiveCaseStudy(null);
    openInquiry({
      track: 'project',
      subject: `Project similar to ${study.title}`,
      details: `Interested in a build with similar scope (${study.category}, stack: ${study.stack.join(', ')}).`,
    });
  };

  const handleSelectSkillForWork = (skillName: string) => {
    const mappedQuery = SKILL_WORK_QUERY_MAP[skillName] ?? skillName;
    setWorkFilter('All');
    setWorkQuery(mappedQuery);
    const workSection = document.getElementById('work');
    if (workSection) {
      workSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredStudies = useMemo(() => {
    const q = workQuery.trim().toLowerCase();
    return cms.caseStudies.filter((study) => {
      const matchesCategory = workFilter === 'All' || study.category === workFilter;
      const matchesQuery =
        !q ||
        study.title.toLowerCase().includes(q) ||
        study.summary.toLowerCase().includes(q) ||
        study.client.toLowerCase().includes(q) ||
        study.stack.some((tech) => tech.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [cms.caseStudies, workFilter, workQuery]);

  const filteredKits = useMemo(() => {
    if (kitFilter === 'All') return cms.starterKits;
    return cms.starterKits.filter((kit) => kit.category === kitFilter);
  }, [cms.starterKits, kitFilter]);

  const handleInlineContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactError('');
    setContactSuccess(false);

    if (!contactName.trim()) {
      setContactError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (contactMessage.trim().length < 10) {
      setContactError('Please share at least a sentence about your project.');
      return;
    }

    const record: SavedInquiry = {
      id: `inq_${Date.now()}`,
      createdAt: new Date().toISOString(),
      track: 'project',
      name: contactName.trim(),
      email: contactEmail.trim(),
      phone: '',
      company: '',
      subject: contactScope,
      budget: 'From contact form',
      timeline: 'To be discussed',
      details: contactMessage.trim(),
      currency,
    };

    handleSaveInquiry(record);
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const clean = newsletterInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setNewsletterError('Enter a valid email address.');
      return;
    }
    saveNewsletterEmail(clean);
    setSubscribedEmail(clean);
    setNewsletterInput('');
    void subscribeEmailToFirestore(clean).catch(() => {
      // Saved locally as fallback
    });
  };

  const handleUnsubscribe = () => {
    saveNewsletterEmail(null);
    setSubscribedEmail(null);
  };

  if (viewMode === 'admin-login' || (viewMode === 'admin' && (!authReady || !authUser || !isAdmin))) {
    return (
      <AdminLoginPage
        brandName={cms.profile.brandName}
        fullName={cms.profile.fullName}
        theme={theme}
        authLoading={!authReady}
        user={authUser}
        isAuthorizedAdmin={isAdmin}
        onThemeChange={setTheme}
        onSignIn={handleAdminSignIn}
        onSignOut={handleAdminSignOut}
        onEnterPortal={enterAdminPortal}
        onBackToSite={exitAdminPortal}
      />
    );
  }

  if (viewMode === 'admin' && authUser && isAdmin) {
    return (
      <AdminPortal
        cms={cms}
        currency={currency}
        theme={theme}
        inquiries={adminInquiries}
        subscribedEmail={subscribedEmail}
        adminEmail={authUser.email}
        syncMessage={syncMessage}
        onCurrencyChange={handleCurrencyChange}
        onThemeChange={setTheme}
        onUpdateCms={handleUpdateCms}
        onResetCms={handleResetCms}
        onAddInquiry={handleSaveInquiry}
        onUpdateInquiryStatus={handleUpdateInquiryStatus}
        onDeleteInquiry={handleDeleteInquiry}
        onSignOut={handleAdminSignOut}
        onExitAdmin={exitAdminPortal}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 + accessible skip link */}
      <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 dark:bg-[#0B1120]/90 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:px-3 focus:py-1.5 focus:bg-slate-900 focus:text-white focus:rounded-lg focus:text-xs"
          >
            Skip to content
          </a>

          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {cms.profile.brandName}
          </a>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openInquiry(null)}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book a Discovery Call
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-6 py-4 space-y-3">
            <nav className="flex flex-col space-y-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 hover:text-[#1D4ED8] dark:hover:text-blue-400"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Appearance
              </span>
              <button
                type="button"
                onClick={handleToggleTheme}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-600" />
                    Dark
                  </>
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={() => openInquiry(null)}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
            >
              Book a Discovery Call
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section on Warm Sunlit Ground */}
        <section className="hero-lit-ground pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 lg:items-center">
              {/* Left typography column */}
              <div className="lg:col-span-7 flex flex-col justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
                    {cms.profile.role} · {cms.profile.availability}
                  </p>
                  <h1 className="text-[clamp(2.35rem,4.1vw,3.65rem)] leading-[1.07] font-semibold tracking-tight text-slate-900 dark:text-white mb-6">
                    {cms.hero.headline}
                  </h1>
                  <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                    {cms.hero.subheadline}
                  </p>

                  <div className="flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => openInquiry(null)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {cms.hero.primaryCtaLabel}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                      href="#craft"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-blue-400 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                    >
                      {cms.hero.secondaryCtaLabel}
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span>{cms.profile.location}</span>
                    {cms.hero.trustNotes.map((note, idx) => (
                      <span key={`${note}-${idx}`} className="contents">
                        <span aria-hidden="true">·</span>
                        <span>{note}</span>
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleTheme}
                    aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" />
                        <span>Dark</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right circular glowing cartoon avatar */}
              <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-[390px] lg:h-[390px] rounded-full bg-white dark:bg-slate-900 p-2 shadow-[0_0_55px_rgba(37,99,235,0.42)] dark:shadow-[0_0_65px_rgba(59,130,246,0.38)] ring-2 ring-[#3B82F6]/35 dark:ring-blue-500/40 overflow-hidden">
                  <ResilientImage
                    src={cms.profile.heroImage}
                    alt={`Cartoon avatar of ${cms.profile.brandName} waving warmly`}
                    fallbackTitle={cms.profile.brandName}
                    className="w-full h-full rounded-full object-cover object-top scale-[1.03]"
                  />
                </div>
              </div>
            </div>

            {/* Full-width 4-column KPI proof strip with colorful top hairlines */}
            <div className="mt-12 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
              {cms.proofMetrics.map((metric, idx) => (
                <div
                  key={`${metric.label}-${idx}`}
                  className="pt-5 border-t-2"
                  style={{ borderColor: METRIC_COLORS[idx % METRIC_COLORS.length] }}
                >
                  <div className="font-mono text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white tabular-nums mb-1">
                    {metric.value}
                  </div>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-snug">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Interactive Craft App Frame (#craft) */}
        <LiveCraftStudio
          currency={currency}
          demoLab={cms.demoLab}
          headingCopy={cms.sectionCopy.craft}
          onBuildSimilar={(topic, budget) =>
            openInquiry({
              track: 'project',
              subject: `${topic} — Custom Build`,
              budget,
            })
          }
        />

        {/* Core Skills Section (#skills) */}
        <SkillsSection
          skills={cms.skills}
          headingCopy={cms.sectionCopy.skills}
          onSelectSkillForWork={handleSelectSkillForWork}
        />

        {/* Core Services Section on Sky-Lit Ground */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="sky-lit-ground py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800/80"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
                  {cms.sectionCopy.services.kicker}
                </p>
                <h2
                  id="services-heading"
                  className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
                >
                  {cms.sectionCopy.services.title}
                </h2>
              </div>

              <div
                className="inline-flex items-center p-1 bg-white dark:bg-[#111A2E] rounded-lg border border-slate-200/80 dark:border-slate-800 self-start md:self-auto"
                role="group"
                aria-label="Pricing currency"
              >
                {(['USD', 'INR'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrencyChange(code)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      currency === code
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {code === 'USD' ? 'USD ($)' : 'INR (₹)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cms.services.map((service, idx) => {
                const accent = SERVICE_ACCENTS[idx % SERVICE_ACCENTS.length];
                return (
                  <article
                    key={service.id}
                    className="bg-white dark:bg-[#111A2E] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-6 md:p-7 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <span
                          className="font-mono text-xs font-semibold tabular-nums"
                          style={{ color: accent }}
                        >
                          {service.index}.
                        </span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          From {formatMoney(service.startingUsd, service.startingInr, currency)} · {service.turnaround}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3">
                        {service.title}
                      </h3>

                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                        {service.summary}
                      </p>

                      <ul className="space-y-1.5 mb-5">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                          >
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5"
                              style={{ color: accent }}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {service.stack.join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openInquiry({
                            track: 'project',
                            subject: service.title,
                            budget: `From ${formatMoney(service.startingUsd, service.startingInr, currency)}`,
                            timeline: service.turnaround,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        style={{ color: accent }}
                      >
                        Request scope
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dark-Band Case Study Showcase (#work) */}
        <section
          id="work"
          aria-labelledby="work-heading"
          className="py-20 lg:py-28 bg-[#0B1120] dark:bg-[#080D18] text-slate-100 dark:border-y dark:border-slate-800/80"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-amber-400 mb-2">
                  {cms.sectionCopy.work.kicker}
                </p>
                <h2
                  id="work-heading"
                  className="text-3xl md:text-4xl font-semibold tracking-tight text-white"
                >
                  {cms.sectionCopy.work.title}
                </h2>
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={workQuery}
                  onChange={(e) => setWorkQuery(e.target.value)}
                  placeholder="Search stack or project..."
                  aria-label="Search case studies"
                  className="w-full pl-10 pr-3.5 py-2 text-sm bg-slate-900 border border-slate-700 rounded-xl text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Interactive category filter buttons */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto max-w-full w-fit mb-10">
              {WORK_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setWorkFilter(category)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    workFilter === category
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {filteredStudies.length === 0 ? (
              <div className="p-12 text-center bg-slate-900/70 border border-slate-800 rounded-2xl">
                <p className="text-sm text-slate-300 mb-3">
                  No case studies match &ldquo;{workQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setWorkFilter('All');
                    setWorkQuery('');
                  }}
                  className="text-xs font-semibold text-blue-400 hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStudies.map((study, idx) => {
                  const isLead = idx === 0 && workFilter === 'All' && !workQuery;
                  return (
                    <article
                      key={study.id}
                      className={`group bg-[#111A2E] border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition-colors ${
                        isLead ? 'md:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      <div>
                        {study.image && (
                          <button
                            type="button"
                            onClick={() => setActiveCaseStudy(study)}
                            className={`block w-full bg-slate-900 overflow-hidden text-left cursor-pointer ${
                              isLead ? 'aspect-[16/9]' : 'aspect-[4/3]'
                            }`}
                            aria-label={`View full case study for ${study.title}`}
                          >
                            <ResilientImage
                              src={study.image}
                              alt={study.imageAlt ?? study.title}
                              fallbackTitle={study.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </button>
                        )}

                        <div className="p-6">
                          <p className="text-xs text-slate-400 mb-2">
                            {study.category} · {study.client} · {study.duration}
                          </p>
                          <h3 className="text-xl font-semibold tracking-tight text-white mb-2">
                            {study.title}
                          </h3>
                          <p className="text-sm text-slate-300 leading-relaxed mb-4">
                            {study.summary}
                          </p>
                          <p className="text-xs font-mono font-medium text-emerald-400 tabular-nums">
                            Outcome: {study.headlineMetric}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
                        <span className="text-xs text-slate-400 truncate">
                          {study.stack.slice(0, 4).join(' · ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveCaseStudy(study)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Read case study
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Claim-to-proof adjacent Client Testimonials inside dark-band */}
            <div className="mt-20 pt-16 border-t border-slate-800">
              <div className="max-w-2xl mb-10">
                <p className="text-sm font-medium text-emerald-400 mb-2">
                  {cms.sectionCopy.testimonials.kicker}
                </p>
                <h3 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
                  {cms.sectionCopy.testimonials.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {cms.testimonials.map((item) => (
                  <blockquote
                    key={item.id}
                    className="bg-[#111A2E] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="font-mono text-xs font-medium text-amber-400 tabular-nums mb-4">
                        {item.outcomeMetric}
                      </p>
                      <p className="text-sm text-slate-200 leading-relaxed mb-6">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>
                    <footer className="pt-4 border-t border-slate-800">
                      <div className="text-sm font-semibold text-white">
                        {item.author}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {item.role}, {item.company} · {item.location}
                      </div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Ready-to-Launch Starter Kits on Warm Sand Ground */}
        <section
          id="starter-kits"
          aria-labelledby="kits-heading"
          className="sand-lit-ground py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800/80"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#EA580C] dark:text-orange-400 mb-2">
                  {cms.sectionCopy.starterKits.kicker}
                </p>
                <h2
                  id="kits-heading"
                  className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
                >
                  {cms.sectionCopy.starterKits.title}
                </h2>
              </div>

              <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#111A2E] rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-x-auto max-w-full w-fit">
                {KIT_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setKitFilter(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      kitFilter === category
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredKits.map((kit) => {
                const accent = KIT_ACCENTS[kit.category];
                return (
                  <article
                    key={kit.id}
                    className="p-6 md:p-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#111A2E] flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <p className="text-xs font-medium" style={{ color: accent }}>
                          {kit.category} · {kit.deployments}
                        </p>
                        <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                          From {formatMoney(kit.selfHostedUsd, kit.selfHostedInr, currency)}
                        </span>
                      </div>

                      <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white mb-1">
                        {kit.name} — {kit.subtitle}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                        {kit.tagline}
                      </p>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6">
                        {kit.modules.map((mod) => (
                          <li
                            key={mod.name}
                            className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200"
                          >
                            <Check
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: accent }}
                            />
                            <span>{mod.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        Custom launch in {kit.deliveryDays}
                      </span>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => setActiveKit(kit)}
                          className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline whitespace-nowrap cursor-pointer"
                        >
                          View modules
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestKit(kit, 'custom-setup')}
                          className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap cursor-pointer hover:underline"
                          style={{ color: accent }}
                        >
                          Book demo
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Scope & Fixed-Price Estimator */}
        <ScopeEstimator
          currency={currency}
          projectTypes={cms.estimatorProjectTypes}
          addons={cms.estimatorAddons}
          headingCopy={cms.sectionCopy.estimator}
          onCurrencyChange={handleCurrencyChange}
          onLockEstimate={handleLockEstimate}
        />

        {/* Process & Engagement Models on Sky-Lit Ground */}
        <section
          id="process"
          aria-labelledby="process-heading"
          className="sky-lit-ground py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800/80"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-14">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
                {cms.sectionCopy.process.kicker}
              </p>
              <h2
                id="process-heading"
                className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
              >
                {cms.sectionCopy.process.title}
              </h2>
            </div>

            {/* 4-step workflow */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
              {cms.processSteps.map((item, idx) => (
                <div
                  key={`${item.step}-${idx}`}
                  className="pt-5 border-t-2"
                  style={{ borderColor: METRIC_COLORS[idx % METRIC_COLORS.length] }}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <span
                      className="font-mono text-sm font-semibold tabular-nums"
                      style={{ color: METRIC_COLORS[idx % METRIC_COLORS.length] }}
                    >
                      {item.step}.
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.duration}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            {/* 3 Engagement Models */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {cms.engagementModels.map((model, idx) => {
                const isFeatured = idx === 0;
                return (
                  <div
                    key={model.id}
                    className={`p-6 md:p-7 rounded-2xl border flex flex-col justify-between ${
                      isFeatured
                        ? 'bg-[#0B1120] dark:bg-[#080D18] text-white border-slate-800 dark:border-blue-500/40'
                        : 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-xs mb-2 ${
                          isFeatured ? 'text-amber-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {model.cadence}
                      </p>
                      <h3
                        className={`text-xl font-semibold mb-1 ${
                          isFeatured ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {model.name}
                      </h3>
                      <div
                        className={`font-mono text-2xl font-semibold tabular-nums mb-4 ${
                          isFeatured ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {currency === 'INR' ? model.priceInr : model.priceUsd}
                      </div>
                      <p
                        className={`text-sm leading-relaxed mb-6 ${
                          isFeatured ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {model.bestFor}
                      </p>
                      <ul className="space-y-2 mb-8">
                        {model.points.map((point) => (
                          <li
                            key={point}
                            className={`flex items-start gap-2.5 text-sm ${
                              isFeatured ? 'text-slate-200' : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <Check
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isFeatured ? 'text-emerald-400' : 'text-[#1D4ED8] dark:text-blue-400'
                              }`}
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openInquiry({
                          track: 'project',
                          subject: model.name,
                          budget: currency === 'INR' ? model.priceInr : model.priceUsd,
                        })
                      }
                      className={`w-full py-2.5 px-4 text-sm font-medium rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                        isFeatured
                          ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 hover:text-[#1D4ED8] dark:hover:text-blue-400'
                      }`}
                    >
                      {model.ctaLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Direct Contact Section */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800/80 bg-[#FFFDF9] dark:bg-[#0B1120]"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left info */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
                    {cms.sectionCopy.contact.kicker}
                  </p>
                  <h2
                    id="contact-heading"
                    className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white mb-4"
                  >
                    {cms.sectionCopy.contact.title}
                  </h2>
                  <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cms.sectionCopy.contact.subtitle}
                  </p>
                </div>

                <div className="space-y-3.5 pt-2 text-sm text-slate-700 dark:text-slate-300">
                  <a
                    href={`mailto:${cms.profile.email}`}
                    className="flex items-center gap-3 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
                    <span>{cms.profile.email}</span>
                  </a>
                  <a
                    href={`tel:${cms.profile.phoneIndia.replace(/\s+/g, '')}`}
                    className="flex items-center gap-3 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors font-mono text-xs tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                    <span>
                      {cms.profile.phoneIndia} (India) · {cms.profile.phoneGlobal} (AU)
                    </span>
                  </a>
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                    <Clock className="w-4 h-4 text-[#EA580C] dark:text-orange-400 shrink-0" />
                    <span>{cms.profile.hours}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-[#0D9488] dark:text-teal-400 shrink-0" />
                    <span>{cms.profile.location}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={`https://wa.me/${cms.profile.whatsappNumber}?text=${encodeURIComponent(`Hi ${cms.profile.brandName}, I'd like to discuss a freelance project.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#059669] hover:bg-[#047857] rounded-xl transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Message on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setBriefsDrawerOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-[#111A2E] border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    Saved Briefs ({savedInquiries.length})
                  </button>
                </div>
              </div>

              {/* Right validated brief form */}
              <div className="lg:col-span-7 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                  {cms.footer.contactHeading}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                  {cms.footer.contactSubheading}
                </p>

                <form onSubmit={handleInlineContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Your name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Email address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="aarav@company.com"
                        className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-scope"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      What are you looking to build?
                    </label>
                    <select
                      id="contact-scope"
                      value={contactScope}
                      onChange={(e) => setContactScope(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20"
                    >
                      <option>Website Development (HTML, CSS, React, Tailwind)</option>
                      <option>Mobile App Development</option>
                      <option>AI Chatbot (Claude, LLM, FastAPI)</option>
                      <option>RAG System, Vector DB &amp; MCP</option>
                      <option>Node.js / Express or FastAPI Backend</option>
                      <option>Monthly Freelance Retainer</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Project summary &amp; target timeline *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Share what you're building, target launch date, and any reference links..."
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20"
                    />
                  </div>

                  {contactError && (
                    <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                      {contactError}
                    </p>
                  )}

                  {contactSuccess && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl px-4 py-3">
                      <span className="flex items-center gap-2 font-medium">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Brief saved. You can review or send it directly anytime.
                      </span>
                      <button
                        type="button"
                        onClick={() => setBriefsDrawerOpen(true)}
                        className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer text-left"
                      >
                        Open Saved Briefs
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => openInquiry({ track: 'call' })}
                      className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline cursor-pointer"
                    >
                      Prefer a guided 3-step quote?
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Save Project Brief
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Closing Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#080D18]">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-slate-800">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {cms.profile.brandName}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
                {cms.footer.tagline}
              </p>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200 mb-3">
                Navigation
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-200 mb-2">
                {cms.footer.newsletterTitle}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
                {cms.footer.newsletterDescription}
              </p>

              {subscribedEmail ? (
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    Subscribed:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {subscribedEmail}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleUnsubscribe}
                    className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={newsletterInput}
                      onChange={(e) => setNewsletterInput(e.target.value)}
                      placeholder="you@company.com"
                      aria-label="Email for availability updates"
                      required
                      className="flex-1 min-w-0 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </div>
                  {newsletterError && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {newsletterError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>
              © {new Date().getFullYear()} {cms.profile.fullName} · {cms.profile.location}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleToggleTheme}
                className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    Dark Mode
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setBriefsDrawerOpen(true)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Saved Briefs ({savedInquiries.length})
              </button>
              <a
                href={`mailto:${cms.profile.email}`}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {cms.profile.email}
              </a>
              <button
                type="button"
                onClick={openAdminLoginOrPortal}
                className="font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline transition-colors cursor-pointer"
              >
                {authUser && isAdmin ? 'Admin Portal' : 'Admin Login'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <StarterKitModal
        kit={activeKit}
        currency={currency}
        onClose={() => setActiveKit(null)}
        onRequestKit={handleRequestKit}
      />
      <CaseStudyModal
        study={activeCaseStudy}
        onClose={() => setActiveCaseStudy(null)}
        onBuildSimilar={handleBuildSimilar}
      />
      <InquiryModal
        open={inquiryOpen}
        prefill={inquiryPrefill}
        currency={currency}
        profile={cms.profile}
        starterKits={cms.starterKits}
        onClose={() => setInquiryOpen(false)}
        onSubmitInquiry={handleSaveInquiry}
      />
      <SavedBriefsDrawer
        open={briefsDrawerOpen}
        inquiries={savedInquiries}
        whatsappNumber={cms.profile.whatsappNumber}
        onClose={() => setBriefsDrawerOpen(false)}
        onDelete={handleDeleteInquiry}
      />
    </div>
  );
}
