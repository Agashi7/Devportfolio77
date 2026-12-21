import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Calculator,
  Check,
  Code2,
  Download,
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  MessageSquareQuote,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  formatMoney,
  type CaseStudy,
  type CurrencyCode,
  type ServiceItem,
  type SkillItem,
  type StarterKit,
} from '../data/freelancerData';
import type {
  FreelancerProfile,
  InquiryStatus,
  SavedInquiry,
  ThemeMode,
  WebsiteCmsState,
} from '../utils/storage';
import {
  CARD_CLS,
  FieldLabel,
  INPUT_CLS,
  ImageUploadControl,
  MONO_INPUT_CLS,
  PRIMARY_BTN_CLS,
  SECONDARY_BTN_CLS,
} from './admin/AdminShared';
import { HeroAndCopyEditor } from './admin/HeroAndCopyEditor';
import { DemoLabEditor } from './admin/DemoLabEditor';
import { TestimonialsProcessEditor } from './admin/TestimonialsProcessEditor';
import { EstimatorEditor } from './admin/EstimatorEditor';

type AdminTabId =
  | 'overview'
  | 'inquiries'
  | 'hero-copy'
  | 'case-studies'
  | 'services'
  | 'skills'
  | 'demo-lab'
  | 'estimator'
  | 'social-pricing'
  | 'settings';

interface AdminPortalProps {
  cms: WebsiteCmsState;
  currency: CurrencyCode;
  theme: ThemeMode;
  inquiries: SavedInquiry[];
  subscribedEmail: string | null;
  adminEmail?: string | null;
  syncMessage?: string;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onUpdateCms: (next: WebsiteCmsState) => void;
  onResetCms: () => void;
  onAddInquiry: (inquiry: SavedInquiry) => void;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => void;
  onDeleteInquiry: (id: string) => void;
  onSignOut?: () => void;
  onExitAdmin: () => void;
}

interface AdminNavItem {
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}

const ADMIN_NAV_GROUPS: { group: string; items: AdminNavItem[] }[] = [
  {
    group: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'inquiries', label: 'Client Inquiries', icon: Inbox },
    ],
  },
  {
    group: 'Content & Sections',
    items: [
      { id: 'hero-copy', label: 'Hero & Copy', icon: Type },
      { id: 'case-studies', label: 'Portfolio Work', icon: FolderKanban },
      { id: 'services', label: 'Services & Kits', icon: Briefcase },
      { id: 'skills', label: 'Skills Stack', icon: Code2 },
    ],
  },
  {
    group: 'Interactive Tools',
    items: [
      { id: 'demo-lab', label: 'Demo Lab', icon: Sparkles },
      { id: 'estimator', label: 'Estimator', icon: Calculator },
    ],
  },
  {
    group: 'Trust & System',
    items: [
      { id: 'social-pricing', label: 'Testimonials & Plans', icon: MessageSquareQuote },
      { id: 'settings', label: 'Site Settings', icon: Settings },
    ],
  },
];

const ADMIN_NAV: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

const INQUIRY_STATUSES: InquiryStatus[] = ['New', 'Replied', 'Scoped', 'Archived'];

const AVAILABILITY_PRESETS = [
  'Available for Website, Mobile & AI Builds',
  '2 Project Slots Open This Month',
  'Limited AI & RAG Sprint Availability',
  'Booked Until Next Month — Accepting Waitlist',
];

const SKILL_ACCENTS: Record<SkillItem['category'], string> = {
  Frontend: '#2563EB',
  Backend: '#0D9488',
  'AI, RAG & MCP': '#EA580C',
  Mobile: '#1D4ED8',
};

export function AdminPortal({
  cms,
  currency,
  theme,
  inquiries,
  subscribedEmail,
  adminEmail,
  syncMessage,
  onCurrencyChange,
  onThemeChange,
  onUpdateCms,
  onResetCms,
  onAddInquiry,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onSignOut,
  onExitAdmin,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [importError, setImportError] = useState('');

  // Inquiries state
  const [inqSearch, setInqSearch] = useState('');
  const [inqStatusFilter, setInqStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [showAddInquiry, setShowAddInquiry] = useState(false);
  const [newInqName, setNewInqName] = useState('');
  const [newInqEmail, setNewInqEmail] = useState('');
  const [newInqSubject, setNewInqSubject] = useState('');
  const [newInqBudget, setNewInqBudget] = useState('$1,500');
  const [newInqNotes, setNewInqNotes] = useState('');

  // Case Study form state (add + full edit)
  const [workSearch, setWorkSearch] = useState('');
  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [workDraft, setWorkDraft] = useState<CaseStudy | null>(null);
  const [workStackText, setWorkStackText] = useState('');

  // Services full edit state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceItem | null>(null);
  const [serviceDeliverablesText, setServiceDeliverablesText] = useState('');
  const [serviceStackText, setServiceStackText] = useState('');

  // Blueprint Kits full edit state
  const [editingKitId, setEditingKitId] = useState<string | null>(null);
  const [kitDraft, setKitDraft] = useState<StarterKit | null>(null);
  const [kitHighlightsText, setKitHighlightsText] = useState('');

  // Skills form state (add + edit existing)
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<'All' | SkillItem['category']>('All');
  const [editingSkillIndex, setEditingSkillIndex] = useState<number | null>(null);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<SkillItem['category']>('AI, RAG & MCP');
  const [newSkillFocus, setNewSkillFocus] = useState('');
  const [newSkillAccent, setNewSkillAccent] = useState('#EA580C');

  // Profile Settings draft state
  const [profileDraft, setProfileDraft] = useState<FreelancerProfile>(() => ({
    ...cms.profile,
  }));

  useEffect(() => {
    setProfileDraft({ ...cms.profile });
  }, [cms.profile]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen]);

  const showSavedToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 2600);
  };

  const applyCmsPatch = (patch: Partial<WebsiteCmsState>, message: string) => {
    onUpdateCms({ ...cms, ...patch });
    showSavedToast(message);
  };

  const currentNav = ADMIN_NAV.find((n) => n.id === activeTab) ?? ADMIN_NAV[0];

  const newInquiriesCount = inquiries.filter(
    (item) => (item.status ?? 'New') === 'New',
  ).length;

  const filteredInquiries = useMemo(() => {
    const q = inqSearch.trim().toLowerCase();
    return inquiries.filter((item) => {
      const st = item.status ?? 'New';
      const matchesStatus = inqStatusFilter === 'All' || st === inqStatusFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [inquiries, inqSearch, inqStatusFilter]);

  const selectedInquiry =
    inquiries.find((item) => item.id === selectedInquiryId) ??
    filteredInquiries[0] ??
    null;

  const filteredCaseStudies = useMemo(() => {
    const q = workSearch.trim().toLowerCase();
    if (!q) return cms.caseStudies;
    return cms.caseStudies.filter(
      (cs) =>
        cs.title.toLowerCase().includes(q) ||
        cs.client.toLowerCase().includes(q) ||
        cs.category.toLowerCase().includes(q) ||
        cs.stack.some((s) => s.toLowerCase().includes(q)),
    );
  }, [cms.caseStudies, workSearch]);

  const filteredSkills = useMemo(() => {
    return cms.skills
      .map((skill, index) => ({ skill, index }))
      .filter(
        ({ skill }) =>
          skillCategoryFilter === 'All' || skill.category === skillCategoryFilter,
      );
  }, [cms.skills, skillCategoryFilter]);

  const renderStatusText = (status: InquiryStatus) => {
    if (status === 'New')
      return <span className="font-medium text-[#1D4ED8] dark:text-blue-400">New</span>;
    if (status === 'Replied')
      return <span className="font-medium text-[#D97706] dark:text-amber-400">Replied</span>;
    if (status === 'Scoped')
      return <span className="font-medium text-[#16A34A] dark:text-emerald-400">Scoped</span>;
    return <span className="font-medium text-slate-500 dark:text-slate-400">Archived</span>;
  };

  const handleExportInquiriesCsv = () => {
    const headers = ['Date', 'Client', 'Email', 'Phone', 'Track', 'Topic', 'Budget', 'Timeline', 'Status', 'Notes'];
    const rows = filteredInquiries.map((r) => [
      new Date(r.createdAt).toLocaleDateString('en-US'),
      r.name,
      r.email,
      r.phone,
      r.track,
      r.subject,
      r.budget,
      r.timeline,
      r.status ?? 'New',
      r.details,
    ]);
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agashi-client-inquiries.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCmsJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agashi-portfolio-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    showSavedToast('Full website backup downloaded');
  };

  const handleImportCmsJson = (file: File | undefined) => {
    setImportError('');
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<WebsiteCmsState>;
        if (!parsed.profile || !Array.isArray(parsed.services)) {
          setImportError('Invalid backup JSON file.');
          return;
        }
        onUpdateCms({ ...cms, ...parsed });
        showSavedToast('Website backup restored');
      } catch {
        setImportError('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleCreateManualInquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!newInqName.trim() || !newInqEmail.trim() || !newInqSubject.trim()) return;
    onAddInquiry({
      id: `inq_${Date.now()}`,
      createdAt: new Date().toISOString(),
      track: 'project',
      status: 'New',
      name: newInqName.trim(),
      email: newInqEmail.trim(),
      phone: '',
      company: '',
      subject: newInqSubject.trim(),
      budget: newInqBudget.trim() || 'To be discussed',
      timeline: '2–4 weeks',
      details: newInqNotes.trim() || 'Added directly via Admin Portal.',
      currency,
    });
    setNewInqName('');
    setNewInqEmail('');
    setNewInqSubject('');
    setNewInqNotes('');
    setShowAddInquiry(false);
    showSavedToast('Client inquiry added');
  };

  // Case study open add / edit
  const openNewCaseStudy = () => {
    const fresh: CaseStudy = {
      id: `cs_${Date.now()}`,
      title: '',
      client: '',
      category: 'AI Chatbots',
      year: String(new Date().getFullYear()),
      duration: '3 weeks',
      headlineMetric: '',
      summary: '',
      challenge: '',
      solution: '',
      outcome: '',
      stack: ['React', 'Tailwind CSS', 'FastAPI', 'Claude'],
      image: '',
      imageAlt: '',
    };
    setEditingWorkId('__new__');
    setWorkDraft(fresh);
    setWorkStackText(fresh.stack.join(', '));
  };

  const openEditCaseStudy = (study: CaseStudy) => {
    setEditingWorkId(study.id);
    setWorkDraft({ ...study, stack: [...study.stack] });
    setWorkStackText(study.stack.join(', '));
  };

  const handleSaveCaseStudy = (e: FormEvent) => {
    e.preventDefault();
    if (!workDraft || !workDraft.title.trim() || !workDraft.summary.trim()) return;
    const cleaned: CaseStudy = {
      ...workDraft,
      title: workDraft.title.trim(),
      client: workDraft.client.trim() || 'Client Project',
      headlineMetric: workDraft.headlineMetric.trim() || 'Delivered on milestone',
      summary: workDraft.summary.trim(),
      challenge: workDraft.challenge.trim() || workDraft.summary.trim(),
      solution: workDraft.solution.trim() || `Engineered with ${workStackText}.`,
      outcome: workDraft.outcome.trim() || workDraft.headlineMetric.trim(),
      stack: workStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const nextStudies =
      editingWorkId === '__new__'
        ? [cleaned, ...cms.caseStudies]
        : cms.caseStudies.map((item) => (item.id === cleaned.id ? cleaned : item));
    applyCmsPatch(
      { caseStudies: nextStudies },
      editingWorkId === '__new__'
        ? 'Case study published to website'
        : 'Case study updated on live site',
    );
    setEditingWorkId(null);
    setWorkDraft(null);
  };

  const handleDeleteCaseStudy = (id: string) => {
    applyCmsPatch(
      { caseStudies: cms.caseStudies.filter((item) => item.id !== id) },
      'Case study removed',
    );
  };

  // Service open add / edit
  const openNewService = () => {
    const fresh: ServiceItem = {
      id: `srv_${Date.now()}`,
      index: String(cms.services.length + 1).padStart(2, '0'),
      title: '',
      summary: '',
      startingUsd: 1200,
      startingInr: 95000,
      turnaround: '2–3 weeks',
      deliverables: ['Responsive UI', 'API integration', 'Full Git handoff'],
      stack: ['React', 'Tailwind CSS', 'Node.js'],
    };
    setEditingServiceId('__new__');
    setServiceDraft(fresh);
    setServiceDeliverablesText(fresh.deliverables.join('\n'));
    setServiceStackText(fresh.stack.join(', '));
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingServiceId(srv.id);
    setServiceDraft({ ...srv, deliverables: [...srv.deliverables], stack: [...srv.stack] });
    setServiceDeliverablesText(srv.deliverables.join('\n'));
    setServiceStackText(srv.stack.join(', '));
  };

  const handleSaveServiceDraft = (e: FormEvent) => {
    e.preventDefault();
    if (!serviceDraft || !serviceDraft.title.trim()) return;
    const cleaned: ServiceItem = {
      ...serviceDraft,
      title: serviceDraft.title.trim(),
      deliverables: serviceDeliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      stack: serviceStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const nextServices =
      editingServiceId === '__new__'
        ? [...cms.services, cleaned]
        : cms.services.map((s) => (s.id === cleaned.id ? cleaned : s));
    applyCmsPatch(
      { services: nextServices },
      editingServiceId === '__new__' ? 'Service added to website' : 'Service updated on live site',
    );
    setEditingServiceId(null);
    setServiceDraft(null);
  };

  const handleDeleteService = (id: string) => {
    if (cms.services.length <= 1) return;
    applyCmsPatch(
      { services: cms.services.filter((s) => s.id !== id) },
      'Service removed',
    );
  };

  // Kit open add / edit
  const openNewKit = () => {
    const fresh: StarterKit = {
      id: `kit_${Date.now()}`,
      name: '',
      subtitle: '',
      category: 'Websites',
      tagline: '',
      selfHostedUsd: 750,
      selfHostedInr: 60000,
      customSetupUsd: 1400,
      customSetupInr: 110000,
      deliveryDays: '6 days',
      deployments: 'Built with React, Tailwind & FastAPI',
      modules: [{ name: 'Core Module', description: 'Ready-to-customize foundation.' }],
      highlights: ['100% source ownership'],
      faqs: [{ q: 'Can this be customized?', a: 'Yes, colors, copy, and integrations are tailored.' }],
    };
    setEditingKitId('__new__');
    setKitDraft(fresh);
    setKitHighlightsText(fresh.highlights.join('\n'));
  };

  const openEditKit = (kit: StarterKit) => {
    setEditingKitId(kit.id);
    setKitDraft({
      ...kit,
      modules: kit.modules.map((m) => ({ ...m })),
      highlights: [...kit.highlights],
      faqs: kit.faqs.map((f) => ({ ...f })),
    });
    setKitHighlightsText(kit.highlights.join('\n'));
  };

  const handleSaveKitDraft = (e: FormEvent) => {
    e.preventDefault();
    if (!kitDraft || !kitDraft.name.trim()) return;
    const cleaned: StarterKit = {
      ...kitDraft,
      name: kitDraft.name.trim(),
      highlights: kitHighlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };
    const nextKits =
      editingKitId === '__new__'
        ? [...cms.starterKits, cleaned]
        : cms.starterKits.map((k) => (k.id === cleaned.id ? cleaned : k));
    applyCmsPatch(
      { starterKits: nextKits },
      editingKitId === '__new__' ? 'Blueprint kit added' : 'Blueprint kit updated on live site',
    );
    setEditingKitId(null);
    setKitDraft(null);
  };

  const handleDeleteKit = (id: string) => {
    if (cms.starterKits.length <= 1) return;
    applyCmsPatch(
      { starterKits: cms.starterKits.filter((k) => k.id !== id) },
      'Blueprint kit removed',
    );
  };

  // Skills add / edit / delete
  const handleSubmitSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newSkillFocus.trim()) return;
    const item: SkillItem = {
      name: newSkillName.trim(),
      category: newSkillCategory,
      focus: newSkillFocus.trim(),
      accentHex: newSkillAccent || SKILL_ACCENTS[newSkillCategory],
    };
    const nextSkills =
      editingSkillIndex !== null
        ? cms.skills.map((s, idx) => (idx === editingSkillIndex ? item : s))
        : [...cms.skills, item];
    applyCmsPatch(
      { skills: nextSkills },
      editingSkillIndex !== null ? 'Skill updated' : 'Skill added to portfolio',
    );
    setEditingSkillIndex(null);
    setNewSkillName('');
    setNewSkillFocus('');
    setNewSkillAccent(SKILL_ACCENTS[newSkillCategory]);
  };

  const startEditSkill = (skill: SkillItem, index: number) => {
    setEditingSkillIndex(index);
    setNewSkillName(skill.name);
    setNewSkillCategory(skill.category);
    setNewSkillFocus(skill.focus);
    setNewSkillAccent(skill.accentHex);
  };

  const handleDeleteSkill = (index: number) => {
    applyCmsPatch(
      { skills: cms.skills.filter((_, i) => i !== index) },
      'Skill removed',
    );
    if (editingSkillIndex === index) {
      setEditingSkillIndex(null);
      setNewSkillName('');
      setNewSkillFocus('');
    }
  };

  const handleSaveProfileSettings = (e: FormEvent) => {
    e.preventDefault();
    applyCmsPatch({ profile: { ...profileDraft } }, 'Website profile & contact settings saved');
  };

  const handleQuickAvailability = (availability: string) => {
    const nextProfile = { ...cms.profile, availability };
    setProfileDraft(nextProfile);
    applyCmsPatch({ profile: nextProfile }, 'Live availability banner updated');
  };

  const handleResetAll = () => {
    onResetCms();
    showSavedToast('Website content restored to defaults');
  };

  const activeGroup =
    ADMIN_NAV_GROUPS.find((g) => g.items.some((i) => i.id === activeTab))?.group ??
    'Workspace';

  const selectTab = (id: AdminTabId) => {
    setActiveTab(id);
    setMobileDrawerOpen(false);
  };

  const renderNavGroups = (compact: boolean) => (
    <div className="space-y-5">
      {ADMIN_NAV_GROUPS.map(({ group, items }) => (
        <div key={group}>
          {!compact && (
            <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {group}
            </div>
          )}
          <div className="space-y-0.5">
            {items.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={compact ? item.label : undefined}
                  aria-label={item.label}
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center ${
                    compact ? 'justify-center px-2' : 'justify-between px-3'
                  } py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white dark:bg-blue-600'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </span>
                  {!compact && item.id === 'inquiries' && newInquiriesCount > 0 && (
                    <span
                      className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                        active ? 'text-blue-100' : 'text-[#1D4ED8] dark:text-blue-400'
                      }`}
                    >
                      {newInquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  const initials = cms.profile.brandName
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col justify-between bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Sidebar Brand Header */}
          <div
            className={`h-14 border-b border-slate-200 dark:border-slate-800 flex items-center ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
            }`}
          >
            {!sidebarCollapsed && (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {initials || 'AA'}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
                    {cms.profile.brandName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Portfolio Admin
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Grouped Navigation */}
          <nav
            aria-label="Admin portal sections"
            className="flex-1 overflow-y-auto px-3 py-4"
          >
            {renderNavGroups(sidebarCollapsed)}
          </nav>
        </div>

        {/* Sidebar Footer Profile & Actions */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {!sidebarCollapsed && (
            <div className="px-2 py-1.5 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                  {cms.profile.fullName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {adminEmail || cms.profile.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          )}

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title={sidebarCollapsed ? 'Sign out of Admin' : undefined}
              aria-label="Sign out of Admin"
              className={`w-full inline-flex items-center justify-center gap-2 ${
                sidebarCollapsed ? 'px-2' : 'px-3.5'
              } py-2 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50/70 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 hover:bg-red-100/70 dark:hover:bg-red-950/50 rounded-lg transition-colors whitespace-nowrap cursor-pointer`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          )}

          <button
            type="button"
            onClick={onExitAdmin}
            title={sidebarCollapsed ? 'Return to Public Website' : undefined}
            aria-label="Return to Public Website"
            className={`w-full inline-flex items-center justify-center gap-2 ${
              sidebarCollapsed ? 'px-2' : 'px-3.5'
            } py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Public Website</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <aside
            className="w-[272px] max-w-[85vw] h-full bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col min-h-0 flex-1">
              <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#1D4ED8] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                    {initials || 'AA'}
                  </div>
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    {cms.profile.brandName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {renderNavGroups(false)}
              </nav>
            </div>
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              {adminEmail && (
                <div className="px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Signed in: <span className="font-medium text-slate-700 dark:text-slate-200">{adminEmail}</span>
                </div>
              )}
              {onSignOut && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onSignOut();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50/70 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 hover:bg-red-100/70 dark:hover:bg-red-950/50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              )}
              <button
                type="button"
                onClick={onExitAdmin}
                className={`${SECONDARY_BTN_CLS} w-full py-2`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Return to Public Website
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="hidden sm:inline whitespace-nowrap shrink-0">{activeGroup}</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900 dark:text-white truncate">
              {currentNav.label}
            </span>
            {(syncMessage || toast) && (
              <span className="hidden md:inline-flex items-center gap-1 ml-3 text-xs font-medium text-[#16A34A] dark:text-emerald-400 whitespace-nowrap">
                <Check className="w-3.5 h-3.5" />
                {syncMessage || toast}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <div
              className="hidden sm:inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
              role="group"
              aria-label="Admin currency display"
            >
              {(['USD', 'INR'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currency === code
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onExitAdmin}
              className={`${PRIMARY_BTN_CLS} py-1.5 px-3.5`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Website</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Website Overview
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Every section of {cms.profile.brandName} is editable from this portal—hero copy, KPI metrics, demos, skills, services, kits, case studies, testimonials, estimator, pricing plans, and contact details.
                </p>
              </div>

              <div className={`grid grid-cols-2 md:grid-cols-5 ${CARD_CLS} divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden`}>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Client Inquiries</div>
                  <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {inquiries.length}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">New Unread</div>
                  <div className="font-mono text-2xl font-semibold text-[#1D4ED8] dark:text-blue-400 tabular-nums">
                    {newInquiriesCount}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Case Studies</div>
                  <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {cms.caseStudies.length}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Services &amp; Kits</div>
                  <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {cms.services.length + cms.starterKits.length}
                  </div>
                </div>
                <div className="p-4 col-span-2 md:col-span-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Listed Skills</div>
                  <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                    {cms.skills.length}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className={`lg:col-span-7 ${CARD_CLS} overflow-hidden`}>
                  <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Recent Client Inquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Open Inbox →
                    </button>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="p-8 text-center space-y-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No client inquiries submitted yet. Briefs sent through your contact form or estimator appear here automatically.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('inquiries');
                          setShowAddInquiry(true);
                        }}
                        className={`${PRIMARY_BTN_CLS} py-1.5 px-3.5`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Log First Inquiry
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/40">
                            <th className="py-2.5 px-4 font-medium">Client</th>
                            <th className="py-2.5 px-4 font-medium">Scope</th>
                            <th className="py-2.5 px-4 font-medium text-right">Budget</th>
                            <th className="py-2.5 px-4 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                          {inquiries.slice(0, 5).map((item) => (
                            <tr
                              key={item.id}
                              onClick={() => {
                                setSelectedInquiryId(item.id);
                                setActiveTab('inquiries');
                              }}
                              className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                            >
                              <td className="py-2.5 px-4">
                                <div className="font-medium text-slate-900 dark:text-white">{item.name}</div>
                                <div className="text-slate-500 dark:text-slate-400">{item.email}</div>
                              </td>
                              <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 max-w-[180px] truncate">
                                {item.subject}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {item.budget}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                {renderStatusText(item.status ?? 'New')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div className={`${CARD_CLS} p-5 space-y-3`}>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Hero Availability Status
                    </h2>
                    <div className="space-y-2">
                      {AVAILABILITY_PRESETS.map((preset) => {
                        const active = cms.profile.availability === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleQuickAvailability(preset)}
                            className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                              active
                                ? 'border-[#1D4ED8] dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/50 text-slate-900 dark:text-white font-medium'
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <span>{preset}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={`${CARD_CLS} p-5 space-y-2`}>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Newsletter Updates
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {subscribedEmail
                        ? `Active subscriber registered: ${subscribedEmail}`
                        : 'No footer newsletter subscriber saved in this browser yet.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. CLIENT INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Client Inquiries &amp; Briefs
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Submissions from your website contact form, scope estimator, and discovery call modal.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleExportInquiriesCsv}
                    disabled={filteredInquiries.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddInquiry((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Inquiry
                  </button>
                </div>
              </div>

              {showAddInquiry && (
                <form
                  onSubmit={handleCreateManualInquiry}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                >
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Log a Client Inquiry Manually
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      value={newInqName}
                      onChange={(e) => setNewInqName(e.target.value)}
                      placeholder="Client name *"
                      className={INPUT_CLS}
                    />
                    <input
                      type="email"
                      required
                      value={newInqEmail}
                      onChange={(e) => setNewInqEmail(e.target.value)}
                      placeholder="Client email *"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      required
                      value={newInqSubject}
                      onChange={(e) => setNewInqSubject(e.target.value)}
                      placeholder="Project scope (e.g., RAG Chatbot) *"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={newInqBudget}
                      onChange={(e) => setNewInqBudget(e.target.value)}
                      placeholder="Budget (e.g., $1,800)"
                      className={INPUT_CLS}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={newInqNotes}
                    onChange={(e) => setNewInqNotes(e.target.value)}
                    placeholder="Project notes or requirements..."
                    className={INPUT_CLS}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddInquiry(false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      Save Inquiry
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-950/50">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={inqSearch}
                      onChange={(e) => setInqSearch(e.target.value)}
                      placeholder="Search client or scope..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg w-fit overflow-x-auto max-w-full">
                    {(['All', ...INQUIRY_STATUSES] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setInqStatusFilter(st)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          inqStatusFilter === st
                            ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {inquiries.length === 0
                        ? 'Your inquiry inbox is currently empty.'
                        : 'No client inquiries match your current search or filter.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
                    <div className="lg:col-span-7 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-950/40">
                            <th className="py-2.5 px-4 font-medium">Client</th>
                            <th className="py-2.5 px-4 font-medium">Topic</th>
                            <th className="py-2.5 px-4 font-medium text-right">Budget</th>
                            <th className="py-2.5 px-4 font-medium">Status</th>
                            <th className="py-2.5 px-4 font-medium text-right">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                          {filteredInquiries.map((item) => {
                            const active = selectedInquiry?.id === item.id;
                            return (
                              <tr
                                key={item.id}
                                onClick={() => setSelectedInquiryId(item.id)}
                                className={`cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-blue-50/60 dark:bg-blue-950/40'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                }`}
                              >
                                <td className="py-2.5 px-4">
                                  <div className="font-medium text-slate-900 dark:text-white">{item.name}</div>
                                  <div className="text-slate-500 dark:text-slate-400">{item.email}</div>
                                </td>
                                <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 max-w-[160px] truncate">
                                  {item.subject}
                                </td>
                                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                  {item.budget}
                                </td>
                                <td className="py-2.5 px-4 whitespace-nowrap">
                                  {renderStatusText(item.status ?? 'New')}
                                </td>
                                <td className="py-2.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteInquiry(item.id);
                                      showSavedToast('Inquiry deleted');
                                    }}
                                    aria-label={`Delete inquiry from ${item.name}`}
                                    className="p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {selectedInquiry && (
                      <div className="lg:col-span-5 p-5 space-y-4 bg-slate-50/30 dark:bg-slate-950/40">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                              {new Date(selectedInquiry.createdAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                              {selectedInquiry.subject}
                            </h3>
                          </div>
                          <select
                            aria-label="Update inquiry status"
                            value={selectedInquiry.status ?? 'New'}
                            onChange={(e) => {
                              onUpdateInquiryStatus(
                                selectedInquiry.id,
                                e.target.value as InquiryStatus,
                              );
                              showSavedToast('Inquiry status updated');
                            }}
                            className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500"
                          >
                            {INQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 border-t border-slate-200 dark:border-slate-800 pt-3">
                          <div>
                            <strong className="text-slate-900 dark:text-white">Client:</strong> {selectedInquiry.name}
                            {selectedInquiry.company ? ` (${selectedInquiry.company})` : ''}
                          </div>
                          <div>
                            <strong className="text-slate-900 dark:text-white">Email:</strong> {selectedInquiry.email}
                          </div>
                          {selectedInquiry.phone && (
                            <div>
                              <strong className="text-slate-900 dark:text-white">Phone:</strong> {selectedInquiry.phone}
                            </div>
                          )}
                          <div>
                            <strong className="text-slate-900 dark:text-white">Budget / Timeline:</strong>{' '}
                            <span className="font-mono tabular-nums">
                              {selectedInquiry.budget} · {selectedInquiry.timeline}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {selectedInquiry.details}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(`Re: ${selectedInquiry.subject}`)}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            Reply via Email
                          </a>
                          <a
                            href={`https://wa.me/${cms.profile.whatsappNumber}?text=${encodeURIComponent(`Hi ${selectedInquiry.name}, following up on your brief: ${selectedInquiry.subject}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg whitespace-nowrap"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            WhatsApp Follow-Up
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. HERO & COPY */}
          {activeTab === 'hero-copy' && (
            <HeroAndCopyEditor cms={cms} onSave={applyCmsPatch} />
          )}

          {/* 4. PORTFOLIO CASE STUDIES (FULL EDIT + IMAGE UPLOAD) */}
          {activeTab === 'case-studies' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Portfolio Case Studies
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Add, fully edit (including challenge, solution, outcome &amp; images), or remove case studies.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openNewCaseStudy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Case Study
                </button>
              </div>

              {editingWorkId && workDraft && (
                <form
                  onSubmit={handleSaveCaseStudy}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                >
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {editingWorkId === '__new__'
                      ? 'Publish New Portfolio Case Study'
                      : `Editing: ${workDraft.title}`}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="lg:col-span-2">
                      <FieldLabel>Project Title *</FieldLabel>
                      <input
                        type="text"
                        required
                        value={workDraft.title}
                        onChange={(e) => setWorkDraft({ ...workDraft, title: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Client / Industry</FieldLabel>
                      <input
                        type="text"
                        value={workDraft.client}
                        onChange={(e) => setWorkDraft({ ...workDraft, client: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Category</FieldLabel>
                      <select
                        value={workDraft.category}
                        onChange={(e) =>
                          setWorkDraft({
                            ...workDraft,
                            category: e.target.value as CaseStudy['category'],
                          })
                        }
                        className={INPUT_CLS}
                      >
                        <option value="Websites">Websites</option>
                        <option value="Mobile Apps">Mobile Apps</option>
                        <option value="AI Chatbots">AI Chatbots</option>
                        <option value="RAG & MCP">RAG &amp; MCP</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <FieldLabel>Year</FieldLabel>
                      <input
                        type="text"
                        value={workDraft.year}
                        onChange={(e) => setWorkDraft({ ...workDraft, year: e.target.value })}
                        className={MONO_INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Duration</FieldLabel>
                      <input
                        type="text"
                        value={workDraft.duration}
                        onChange={(e) => setWorkDraft({ ...workDraft, duration: e.target.value })}
                        className={MONO_INPUT_CLS}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel>Headline Outcome Metric</FieldLabel>
                      <input
                        type="text"
                        value={workDraft.headlineMetric}
                        onChange={(e) =>
                          setWorkDraft({ ...workDraft, headlineMetric: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>Card Summary *</FieldLabel>
                    <textarea
                      rows={2}
                      required
                      value={workDraft.summary}
                      onChange={(e) => setWorkDraft({ ...workDraft, summary: e.target.value })}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <FieldLabel>Challenge</FieldLabel>
                      <textarea
                        rows={2}
                        value={workDraft.challenge}
                        onChange={(e) => setWorkDraft({ ...workDraft, challenge: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Solution</FieldLabel>
                      <textarea
                        rows={2}
                        value={workDraft.solution}
                        onChange={(e) => setWorkDraft({ ...workDraft, solution: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Outcome</FieldLabel>
                      <textarea
                        rows={2}
                        value={workDraft.outcome}
                        onChange={(e) => setWorkDraft({ ...workDraft, outcome: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>Tech Stack (comma-separated)</FieldLabel>
                      <input
                        type="text"
                        value={workStackText}
                        onChange={(e) => setWorkStackText(e.target.value)}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Image Alt Text</FieldLabel>
                      <input
                        type="text"
                        value={workDraft.imageAlt ?? ''}
                        onChange={(e) => setWorkDraft({ ...workDraft, imageAlt: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>
                  <ImageUploadControl
                    label="Project Cover Image (URL or upload)"
                    value={workDraft.image ?? ''}
                    onChange={(image) => setWorkDraft({ ...workDraft, image })}
                  />
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWorkId(null);
                        setWorkDraft(null);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      {editingWorkId === '__new__' ? 'Publish to Website' : 'Save Case Study'}
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex items-center justify-between gap-4">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={workSearch}
                      onChange={(e) => setWorkSearch(e.target.value)}
                      placeholder="Filter case studies..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500"
                    />
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {filteredCaseStudies.length} published
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-950/40">
                        <th className="py-2.5 px-4 font-medium">Project Title</th>
                        <th className="py-2.5 px-4 font-medium">Category</th>
                        <th className="py-2.5 px-4 font-medium">Stack</th>
                        <th className="py-2.5 px-4 font-medium text-right">Duration</th>
                        <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {filteredCaseStudies.map((study) => (
                        <tr key={study.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-2.5 px-4">
                            <div className="font-medium text-slate-900 dark:text-white">{study.title}</div>
                            <div className="text-slate-500 dark:text-slate-400">{study.headlineMetric}</div>
                          </td>
                          <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {study.category}
                          </td>
                          <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                            {study.stack.join(' · ')}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {study.duration}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditCaseStudy(study)}
                                className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCaseStudy(study.id)}
                                aria-label={`Remove ${study.title}`}
                                className="p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. SERVICES & KITS (FULL EDIT) */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Services &amp; Blueprint Kits
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Add, delete, or edit every field—including deliverables, tech stacks, INR/USD rates, modules, highlights, and FAQs.
                </p>
              </div>

              {/* Services */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Core Freelance Services ({cms.services.length})
                  </h2>
                  <button
                    type="button"
                    onClick={openNewService}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Service
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-950/40">
                        <th className="py-2.5 px-4 font-medium">Service</th>
                        <th className="py-2.5 px-4 font-medium text-right">Starting Price</th>
                        <th className="py-2.5 px-4 font-medium">Turnaround</th>
                        <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {cms.services.map((srv) => (
                        <tr key={srv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-2.5 px-4">
                            <div className="font-medium text-slate-900 dark:text-white">
                              {srv.index}. {srv.title}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400 max-w-md truncate">{srv.summary}</div>
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {formatMoney(srv.startingUsd, srv.startingInr, currency)}
                          </td>
                          <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {srv.turnaround}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditService(srv)}
                                className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={cms.services.length <= 1}
                                onClick={() => handleDeleteService(srv.id)}
                                aria-label={`Delete ${srv.title}`}
                                className="p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 disabled:opacity-30 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {editingServiceId && serviceDraft && (
                  <form
                    onSubmit={handleSaveServiceDraft}
                    className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-3"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {editingServiceId === '__new__'
                        ? 'Add New Service'
                        : `Editing: ${serviceDraft.title}`}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-2">
                        <FieldLabel>Index</FieldLabel>
                        <input
                          type="text"
                          value={serviceDraft.index}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, index: e.target.value })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <FieldLabel>Title *</FieldLabel>
                        <input
                          type="text"
                          required
                          value={serviceDraft.title}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, title: e.target.value })
                          }
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <FieldLabel>USD</FieldLabel>
                        <input
                          type="number"
                          value={serviceDraft.startingUsd}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              startingUsd: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <FieldLabel>INR</FieldLabel>
                        <input
                          type="number"
                          value={serviceDraft.startingInr}
                          onChange={(e) =>
                            setServiceDraft({
                              ...serviceDraft,
                              startingInr: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <FieldLabel>Turnaround</FieldLabel>
                        <input
                          type="text"
                          value={serviceDraft.turnaround}
                          onChange={(e) =>
                            setServiceDraft({ ...serviceDraft, turnaround: e.target.value })
                          }
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <FieldLabel>Stack (comma-separated)</FieldLabel>
                        <input
                          type="text"
                          value={serviceStackText}
                          onChange={(e) => setServiceStackText(e.target.value)}
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>Summary</FieldLabel>
                      <textarea
                        rows={2}
                        value={serviceDraft.summary}
                        onChange={(e) =>
                          setServiceDraft({ ...serviceDraft, summary: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <FieldLabel>Deliverables (one per line)</FieldLabel>
                      <textarea
                        rows={3}
                        value={serviceDeliverablesText}
                        onChange={(e) => setServiceDeliverablesText(e.target.value)}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(null);
                          setServiceDraft(null);
                        }}
                        className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                      >
                        Save Service
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Blueprint Starter Kits */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Ready-to-Launch Blueprint Kits ({cms.starterKits.length})
                  </h2>
                  <button
                    type="button"
                    onClick={openNewKit}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Blueprint Kit
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-950/40">
                        <th className="py-2.5 px-4 font-medium">Kit Name</th>
                        <th className="py-2.5 px-4 font-medium">Category</th>
                        <th className="py-2.5 px-4 font-medium text-right">License</th>
                        <th className="py-2.5 px-4 font-medium text-right">Custom Launch</th>
                        <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {cms.starterKits.map((kit) => (
                        <tr key={kit.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-2.5 px-4">
                            <div className="font-medium text-slate-900 dark:text-white">{kit.name}</div>
                            <div className="text-slate-500 dark:text-slate-400">{kit.subtitle}</div>
                          </td>
                          <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {kit.category}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {formatMoney(kit.selfHostedUsd, kit.selfHostedInr, currency)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {formatMoney(kit.customSetupUsd, kit.customSetupInr, currency)}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditKit(kit)}
                                className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={cms.starterKits.length <= 1}
                                onClick={() => handleDeleteKit(kit.id)}
                                aria-label={`Delete ${kit.name}`}
                                className="p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 disabled:opacity-30 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {editingKitId && kitDraft && (
                  <form
                    onSubmit={handleSaveKitDraft}
                    className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-4"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {editingKitId === '__new__'
                        ? 'Add Blueprint Kit'
                        : `Editing Kit: ${kitDraft.name}`}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <FieldLabel>Name *</FieldLabel>
                        <input
                          type="text"
                          required
                          value={kitDraft.name}
                          onChange={(e) => setKitDraft({ ...kitDraft, name: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <FieldLabel>Subtitle</FieldLabel>
                        <input
                          type="text"
                          value={kitDraft.subtitle}
                          onChange={(e) => setKitDraft({ ...kitDraft, subtitle: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Category</FieldLabel>
                        <select
                          value={kitDraft.category}
                          onChange={(e) =>
                            setKitDraft({
                              ...kitDraft,
                              category: e.target.value as StarterKit['category'],
                            })
                          }
                          className={INPUT_CLS}
                        >
                          <option value="Websites">Websites</option>
                          <option value="Mobile Apps">Mobile Apps</option>
                          <option value="AI Chatbots">AI Chatbots</option>
                          <option value="RAG Systems">RAG Systems</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <FieldLabel>Tagline</FieldLabel>
                        <input
                          type="text"
                          value={kitDraft.tagline}
                          onChange={(e) => setKitDraft({ ...kitDraft, tagline: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Stack Note</FieldLabel>
                        <input
                          type="text"
                          value={kitDraft.deployments}
                          onChange={(e) =>
                            setKitDraft({ ...kitDraft, deployments: e.target.value })
                          }
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div>
                        <FieldLabel>License USD</FieldLabel>
                        <input
                          type="number"
                          value={kitDraft.selfHostedUsd}
                          onChange={(e) =>
                            setKitDraft({
                              ...kitDraft,
                              selfHostedUsd: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>License INR</FieldLabel>
                        <input
                          type="number"
                          value={kitDraft.selfHostedInr}
                          onChange={(e) =>
                            setKitDraft({
                              ...kitDraft,
                              selfHostedInr: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Custom USD</FieldLabel>
                        <input
                          type="number"
                          value={kitDraft.customSetupUsd}
                          onChange={(e) =>
                            setKitDraft({
                              ...kitDraft,
                              customSetupUsd: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Custom INR</FieldLabel>
                        <input
                          type="number"
                          value={kitDraft.customSetupInr}
                          onChange={(e) =>
                            setKitDraft({
                              ...kitDraft,
                              customSetupInr: Number(e.target.value) || 0,
                            })
                          }
                          className={MONO_INPUT_CLS}
                        />
                      </div>
                      <div>
                        <FieldLabel>Delivery Days</FieldLabel>
                        <input
                          type="text"
                          value={kitDraft.deliveryDays}
                          onChange={(e) =>
                            setKitDraft({ ...kitDraft, deliveryDays: e.target.value })
                          }
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    {/* Modules editor */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Modules ({kitDraft.modules.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setKitDraft({
                              ...kitDraft,
                              modules: [
                                ...kitDraft.modules,
                                { name: 'New Module', description: 'Module description' },
                              ],
                            })
                          }
                          className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          + Add Module
                        </button>
                      </div>
                      {kitDraft.modules.map((mod, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={mod.name}
                            onChange={(e) => {
                              const next = [...kitDraft.modules];
                              next[idx] = { ...mod, name: e.target.value };
                              setKitDraft({ ...kitDraft, modules: next });
                            }}
                            className={`${INPUT_CLS} sm:col-span-4`}
                            placeholder="Module name"
                          />
                          <input
                            type="text"
                            value={mod.description}
                            onChange={(e) => {
                              const next = [...kitDraft.modules];
                              next[idx] = { ...mod, description: e.target.value };
                              setKitDraft({ ...kitDraft, modules: next });
                            }}
                            className={`${INPUT_CLS} sm:col-span-7`}
                            placeholder="Description"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setKitDraft({
                                ...kitDraft,
                                modules: kitDraft.modules.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="Remove module"
                            className="sm:col-span-1 justify-self-end p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div>
                      <FieldLabel>Highlights (one per line)</FieldLabel>
                      <textarea
                        rows={2}
                        value={kitHighlightsText}
                        onChange={(e) => setKitHighlightsText(e.target.value)}
                        className={INPUT_CLS}
                      />
                    </div>

                    {/* FAQs editor */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          FAQs ({kitDraft.faqs.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setKitDraft({
                              ...kitDraft,
                              faqs: [...kitDraft.faqs, { q: 'Question?', a: 'Answer.' }],
                            })
                          }
                          className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          + Add FAQ
                        </button>
                      </div>
                      {kitDraft.faqs.map((faq, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={faq.q}
                            onChange={(e) => {
                              const next = [...kitDraft.faqs];
                              next[idx] = { ...faq, q: e.target.value };
                              setKitDraft({ ...kitDraft, faqs: next });
                            }}
                            className={`${INPUT_CLS} sm:col-span-5`}
                            placeholder="Question"
                          />
                          <input
                            type="text"
                            value={faq.a}
                            onChange={(e) => {
                              const next = [...kitDraft.faqs];
                              next[idx] = { ...faq, a: e.target.value };
                              setKitDraft({ ...kitDraft, faqs: next });
                            }}
                            className={`${INPUT_CLS} sm:col-span-6`}
                            placeholder="Answer"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setKitDraft({
                                ...kitDraft,
                                faqs: kitDraft.faqs.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="Remove FAQ"
                            className="sm:col-span-1 justify-self-end p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingKitId(null);
                          setKitDraft(null);
                        }}
                        className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                      >
                        Save Kit
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* 6. SKILLS STACK (ADD + INLINE EDIT EXISTING + REMOVE) */}
          {activeTab === 'skills' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Skills Stack Manager
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Add, edit existing skills, adjust accent colors, or remove entries from your Technical Skills &amp; Stack grid.
                </p>
              </div>

              <form
                onSubmit={handleSubmitSkill}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              >
                <div className="sm:col-span-3">
                  <FieldLabel>Skill Name *</FieldLabel>
                  <input
                    type="text"
                    required
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g., Next.js or Qdrant"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>Category</FieldLabel>
                  <select
                    value={newSkillCategory}
                    onChange={(e) => {
                      const cat = e.target.value as SkillItem['category'];
                      setNewSkillCategory(cat);
                      if (editingSkillIndex === null) {
                        setNewSkillAccent(SKILL_ACCENTS[cat]);
                      }
                    }}
                    className={INPUT_CLS}
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="AI, RAG & MCP">AI, RAG &amp; MCP</option>
                    <option value="Mobile">Mobile</option>
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <FieldLabel>What you build with it *</FieldLabel>
                  <input
                    type="text"
                    required
                    value={newSkillFocus}
                    onChange={(e) => setNewSkillFocus(e.target.value)}
                    placeholder="e.g., Hybrid retrieval & metadata filtering"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-1">
                  <FieldLabel>Color</FieldLabel>
                  <input
                    type="color"
                    value={newSkillAccent}
                    onChange={(e) => setNewSkillAccent(e.target.value)}
                    className="w-full h-[34px] p-0.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                  />
                </div>
                <div className="sm:col-span-2 flex gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    {editingSkillIndex !== null ? 'Update' : 'Add Skill'}
                  </button>
                  {editingSkillIndex !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSkillIndex(null);
                        setNewSkillName('');
                        setNewSkillFocus('');
                      }}
                      className="px-2.5 py-2 text-xs text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg overflow-x-auto max-w-full">
                    {(['All', 'Frontend', 'Backend', 'AI, RAG & MCP', 'Mobile'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSkillCategoryFilter(cat)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            skillCategoryFilter === cat
                              ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      ),
                    )}
                  </div>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                    {filteredSkills.length} skills
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-950/40">
                        <th className="py-2.5 px-4 font-medium">Skill</th>
                        <th className="py-2.5 px-4 font-medium">Layer</th>
                        <th className="py-2.5 px-4 font-medium">Focus</th>
                        <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                      {filteredSkills.map(({ skill, index }) => (
                        <tr key={`${skill.name}_${index}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            {skill.name}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {skill.category}
                          </td>
                          <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{skill.focus}</td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => startEditSkill(skill, index)}
                                className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSkill(index)}
                                aria-label={`Remove ${skill.name}`}
                                className="p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. DEMO LAB */}
          {activeTab === 'demo-lab' && (
            <DemoLabEditor demoLab={cms.demoLab} onSave={applyCmsPatch} />
          )}

          {/* 8. ESTIMATOR */}
          {activeTab === 'estimator' && (
            <EstimatorEditor
              projectTypes={cms.estimatorProjectTypes}
              addons={cms.estimatorAddons}
              onSave={applyCmsPatch}
            />
          )}

          {/* 9. TESTIMONIALS, PROCESS & ENGAGEMENT PLANS */}
          {activeTab === 'social-pricing' && (
            <TestimonialsProcessEditor
              testimonials={cms.testimonials}
              processSteps={cms.processSteps}
              engagementModels={cms.engagementModels}
              onSave={applyCmsPatch}
            />
          )}

          {/* 10. SITE SETTINGS + BACKUP EXPORT/IMPORT */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Website Profile, Backup &amp; Contact Settings
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Changes made here update your portfolio header, hero, contact cards, and WhatsApp links immediately.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportCmsJson}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export JSON
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    Import JSON
                    <input
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={(e) => {
                        handleImportCmsJson(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Defaults
                  </button>
                </div>
              </div>

              {importError && (
                <p className="text-xs text-[#DC2626] dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-4 py-2">
                  {importError}
                </p>
              )}

              <form
                onSubmit={handleSaveProfileSettings}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Brand Name (Header Wordmark)</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.brandName}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, brandName: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>Full Display Name</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.fullName}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, fullName: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Role Title</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.role}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, role: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>Hero Availability Status</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.availability}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, availability: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Contact Email</FieldLabel>
                    <input
                      type="email"
                      value={profileDraft.email}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, email: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>Location Label</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.location}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, location: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <FieldLabel>Primary Phone</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.phoneIndia}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, phoneIndia: e.target.value })
                      }
                      className={MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>Global Phone</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.phoneGlobal}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, phoneGlobal: e.target.value })
                      }
                      className={MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>WhatsApp Digits (no +)</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.whatsappNumber}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className={MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel>Working Hours</FieldLabel>
                    <input
                      type="text"
                      value={profileDraft.hours}
                      onChange={(e) =>
                        setProfileDraft({ ...profileDraft, hours: e.target.value })
                      }
                      className={INPUT_CLS}
                    />
                  </div>
                </div>

                <ImageUploadControl
                  label="Hero Avatar Image (URL or upload)"
                  value={profileDraft.heroImage}
                  onChange={(heroImage) => setProfileDraft({ ...profileDraft, heroImage })}
                />

                <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                  >
                    Save Website Settings
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
