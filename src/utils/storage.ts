import {
  CASE_STUDIES,
  ENGAGEMENT_MODELS,
  ESTIMATOR_ADDONS,
  ESTIMATOR_PROJECT_TYPES,
  FREELANCER_PROFILE,
  PROCESS_STEPS,
  PROOF_METRICS,
  SERVICES,
  SKILLS,
  STARTER_KITS,
  TESTIMONIALS,
  type CaseStudy,
  type CurrencyCode,
  type EngagementModel,
  type EstimatorAddon,
  type EstimatorProjectType,
  type ServiceItem,
  type SkillItem,
  type StarterKit,
  type Testimonial,
} from '../data/freelancerData';

export type InquiryTrack = 'project' | 'kit' | 'call';
export type InquiryStatus = 'New' | 'Replied' | 'Scoped' | 'Archived';

export interface SavedInquiry {
  id: string;
  createdAt: string;
  track: InquiryTrack;
  status?: InquiryStatus;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  budget: string;
  timeline: string;
  details: string;
  currency: CurrencyCode;
}

export type FreelancerProfile = typeof FREELANCER_PROFILE;

export interface ProofMetric {
  value: string;
  label: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  duration: string;
  description: string;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  trustNotes: string[];
}

export interface FooterContent {
  tagline: string;
  newsletterTitle: string;
  newsletterDescription: string;
  contactHeading: string;
  contactSubheading: string;
}

export interface SectionHeadingCopy {
  kicker: string;
  title: string;
  subtitle: string;
}

export interface AllSectionCopy {
  craft: SectionHeadingCopy;
  skills: SectionHeadingCopy;
  services: SectionHeadingCopy;
  work: SectionHeadingCopy;
  testimonials: SectionHeadingCopy;
  starterKits: SectionHeadingCopy;
  estimator: SectionHeadingCopy;
  process: SectionHeadingCopy;
  contact: SectionHeadingCopy;
}

export type StudioModuleId = 'chatbot' | 'rag' | 'mcp' | 'mobile-web';

export interface DemoModuleMeta {
  id: StudioModuleId;
  name: string;
  domain: string;
  accentHex: string;
  summary: string;
  budgetUsd: number;
  budgetInr: number;
}

export interface DemoChatbotPrompt {
  id: string;
  user: string;
  reply: string;
  tool: string;
  latency: string;
}

export interface DemoRagChunk {
  doc: string;
  score: string;
  excerpt: string;
}

export interface DemoRagQuery {
  id: string;
  question: string;
  answer: string;
  chunks: DemoRagChunk[];
}

export interface DemoMcpTool {
  name: string;
  server: string;
  input: string;
  output: string;
}

export interface DemoAppTask {
  id: string;
  label: string;
  stack: string;
  done: boolean;
}

export interface DemoLabContent {
  modules: DemoModuleMeta[];
  chatbotPrompts: DemoChatbotPrompt[];
  ragQueries: DemoRagQuery[];
  mcpTools: DemoMcpTool[];
  appViewTasks: DemoAppTask[];
}

export interface WebsiteCmsState {
  profile: FreelancerProfile;
  hero: HeroContent;
  proofMetrics: ProofMetric[];
  sectionCopy: AllSectionCopy;
  demoLab: DemoLabContent;
  services: ServiceItem[];
  skills: SkillItem[];
  caseStudies: CaseStudy[];
  testimonials: Testimonial[];
  starterKits: StarterKit[];
  processSteps: ProcessStep[];
  engagementModels: EngagementModel[];
  estimatorProjectTypes: EstimatorProjectType[];
  estimatorAddons: EstimatorAddon[];
  footer: FooterContent;
}

export const DEFAULT_HERO_CONTENT: HeroContent = {
  headline: 'Websites, mobile apps & Claude AI systems built directly with you.',
  subheadline:
    'I engineer fast websites (HTML, CSS, JavaScript, React, Tailwind), mobile apps, Node.js & Express APIs, and Python + FastAPI AI chatbots and RAG systems with Vector DBs & MCP.',
  primaryCtaLabel: 'Book a Discovery Call',
  secondaryCtaLabel: 'Explore live AI & app demos',
  trustNotes: [
    'Day-1 NDA & 100% IP transfer',
    'Direct Slack & WhatsApp access',
  ],
};

export const DEFAULT_SECTION_COPY: AllSectionCopy = {
  craft: {
    kicker: 'Interactive Mockup Lab',
    title: 'Test the AI chatbots, RAG search & app UIs I build',
    subtitle:
      'Switch between live interactive demos for Claude chatbots, Vector DB retrieval, MCP tool calls, and responsive web/mobile apps.',
  },
  skills: {
    kicker: 'Technical Skills & Stack',
    title: 'Every layer from semantic HTML to Claude, RAG & MCP',
    subtitle: '',
  },
  services: {
    kicker: 'Core Freelance Offerings',
    title: 'Four focused services with transparent starting prices',
    subtitle: '',
  },
  work: {
    kicker: 'Selected Case Studies',
    title: 'Shipped products with measurable business outcomes',
    subtitle: '',
  },
  testimonials: {
    kicker: 'Client Feedback',
    title: 'Direct collaboration, verified in production',
    subtitle: '',
  },
  starterKits: {
    kicker: 'Ready-to-Launch Blueprints',
    title: 'Ship websites, mobile apps, Claude bots & RAG systems faster',
    subtitle: '',
  },
  estimator: {
    kicker: 'Transparent Fixed-Price Planning',
    title: 'Estimate your scope and timeline before we talk',
    subtitle: '',
  },
  process: {
    kicker: 'Working Directly With Me',
    title: 'Predictable weekly sprints and transparent ways to hire me',
    subtitle: '',
  },
  contact: {
    kicker: 'Start a Conversation',
    title: 'Tell me what you want to ship next',
    subtitle:
      'Whether you need a custom website, a mobile app, a Claude chatbot, or a private RAG & Vector DB pipeline, you work directly with me from architecture to launch.',
  },
};

export const DEFAULT_FOOTER_CONTENT: FooterContent = {
  tagline:
    'Independent developer building websites, mobile apps, Claude AI chatbots, and RAG & MCP systems directly with clients.',
  newsletterTitle: 'Monthly Availability & Engineering Notes',
  newsletterDescription:
    'One short note a month when client slots open and new blueprint kits ship.',
  contactHeading: 'Send a quick project note',
  contactSubheading:
    'Saved immediately to your browser so you never lose your draft, with one-click WhatsApp & email follow-up.',
};

export const DEFAULT_DEMO_LAB: DemoLabContent = {
  modules: [
    {
      id: 'chatbot',
      name: 'Claude AI Chatbot',
      domain: 'Claude · FastAPI · React',
      accentHex: '#EA580C',
      summary:
        'Streaming customer & sales assistant powered by Claude, Python FastAPI, and live booking tool calls.',
      budgetUsd: 1500,
      budgetInr: 115000,
    },
    {
      id: 'rag',
      name: 'RAG Vector Search',
      domain: 'RAG · Vector DB · Python',
      accentHex: '#059669',
      summary:
        'Semantic document retrieval with similarity scores and verified source citations.',
      budgetUsd: 1850,
      budgetInr: 145000,
    },
    {
      id: 'mcp',
      name: 'MCP Tool Server',
      domain: 'MCP · Express · FastAPI',
      accentHex: '#D97706',
      summary:
        'Model Context Protocol bridge letting Claude inspect orders, trigger tickets, and query APIs safely.',
      budgetUsd: 1650,
      budgetInr: 128000,
    },
    {
      id: 'mobile-web',
      name: 'Mobile & Web App',
      domain: 'React · Tailwind · Node.js',
      accentHex: '#2563EB',
      summary:
        'Responsive React & Tailwind CSS interfaces synced with Node.js & Express APIs across desktop and mobile.',
      budgetUsd: 1800,
      budgetInr: 140000,
    },
  ],
  chatbotPrompts: [
    {
      id: 'pricing',
      user: 'Can you build a Claude chatbot connected to our PDF docs?',
      reply:
        'Yes — I index your PDFs into a Vector DB with Python & FastAPI, then wire Claude to answer user questions with exact document citations inside a React + Tailwind widget.',
      tool: 'estimate_scope({ type: "rag_chatbot", stack: ["Claude", "FastAPI", "Vector DB"] })',
      latency: '1.1s first token',
    },
    {
      id: 'mobile',
      user: 'Does the chatbot also work inside a mobile app?',
      reply:
        'Yes. Because the FastAPI streaming endpoint outputs clean SSE/JSON events, both your React website and mobile app share the exact same assistant and conversation memory.',
      tool: 'check_channels({ targets: ["web_react", "mobile_app"] })',
      latency: '0.8s first token',
    },
    {
      id: 'mcp',
      user: 'Can Claude look up live customer orders during a chat?',
      reply:
        'Yes — I expose your Node.js / Express order endpoints through a typed MCP server so Claude calls approved read/write tools safely instead of guessing.',
      tool: 'mcp.call("get_order_status", { order_id: "ORD-4821" })',
      latency: '0.9s tool round-trip',
    },
  ],
  ragQueries: [
    {
      id: 'sla',
      question: 'What is our refund & SLA policy for delayed enterprise shipments?',
      answer:
        'Shipments delayed over 48 hours qualify for an automatic 15% freight credit once verified against carrier timestamps. Claims must be logged within 7 business days.',
      chunks: [
        {
          doc: 'Logistics_SLA_2026.pdf · Page 4',
          score: '0.94',
          excerpt:
            'Delays exceeding 48h trigger a 15% invoice credit upon carrier scan verification.',
        },
        {
          doc: 'Customer_Credit_SOP.md · Sec 2.1',
          score: '0.88',
          excerpt:
            'Account managers or automated support bots must submit claims within 7 business days.',
        },
      ],
    },
    {
      id: 'onboarding',
      question: 'How do new vendors connect via the Express webhook endpoint?',
      answer:
        'Vendors authenticate with an HMAC-SHA256 signature header (`X-Signature`) and POST JSON payloads to `/api/v1/webhooks/dispatch`. Retries back off exponentially up to 5 attempts.',
      chunks: [
        {
          doc: 'Partner_API_Guide.pdf · Page 11',
          score: '0.96',
          excerpt: 'Sign raw body bytes with HMAC-SHA256 and pass in X-Signature header.',
        },
        {
          doc: 'Express_Gateway_Runbook.md · Sec 4',
          score: '0.91',
          excerpt:
            'Endpoint /api/v1/webhooks/dispatch acknowledges 202 Accepted within 150ms.',
        },
      ],
    },
  ],
  mcpTools: [
    {
      name: 'search_knowledge_base',
      server: 'rag-vector-mcp (Python / FastAPI)',
      input:
        '{\n  "query": "warranty coverage period",\n  "top_k": 3,\n  "namespace": "policies_2026"\n}',
      output:
        '{\n  "matches": 3,\n  "top_score": 0.94,\n  "source": "Warranty_Terms_v3.pdf#p7"\n}',
    },
    {
      name: 'get_customer_bookings',
      server: 'core-api-mcp (Node.js / Express)',
      input:
        '{\n  "customer_email": "priya@brightline.in",\n  "status": "upcoming"\n}',
      output:
        '{\n  "count": 2,\n  "next_slot": "2026-12-19T10:30:00Z",\n  "channel": "mobile_app"\n}',
    },
    {
      name: 'create_support_handoff',
      server: 'core-api-mcp (Node.js / Express)',
      input:
        '{\n  "priority": "high",\n  "summary": "Custom FastAPI RAG quote requested"\n}',
      output:
        '{\n  "ticket_id": "SUP-1042",\n  "assigned_to": "agashi_a",\n  "status": "queued"\n}',
    },
  ],
  appViewTasks: [
    {
      id: 't1',
      label: 'Responsive Tailwind landing & checkout flow',
      stack: 'HTML · CSS · React · Tailwind',
      done: true,
    },
    {
      id: 't2',
      label: 'Express auth & booking REST endpoints',
      stack: 'Node.js · Express',
      done: true,
    },
    {
      id: 't3',
      label: 'FastAPI Claude streaming & Vector DB search',
      stack: 'Python · FastAPI · RAG',
      done: false,
    },
  ],
};

const INQUIRIES_KEY = 'agashi_saved_inquiries_v1';
const NEWSLETTER_KEY = 'agashi_newsletter_email_v1';
const CURRENCY_KEY = 'agashi_currency_pref_v1';
const CMS_KEY = 'agashi_site_cms_v1';

export function getDefaultCmsState(): WebsiteCmsState {
  return {
    profile: { ...FREELANCER_PROFILE },
    hero: {
      ...DEFAULT_HERO_CONTENT,
      trustNotes: [...DEFAULT_HERO_CONTENT.trustNotes],
    },
    proofMetrics: PROOF_METRICS.map((m) => ({ ...m })),
    sectionCopy: {
      craft: { ...DEFAULT_SECTION_COPY.craft },
      skills: { ...DEFAULT_SECTION_COPY.skills },
      services: { ...DEFAULT_SECTION_COPY.services },
      work: { ...DEFAULT_SECTION_COPY.work },
      testimonials: { ...DEFAULT_SECTION_COPY.testimonials },
      starterKits: { ...DEFAULT_SECTION_COPY.starterKits },
      estimator: { ...DEFAULT_SECTION_COPY.estimator },
      process: { ...DEFAULT_SECTION_COPY.process },
      contact: { ...DEFAULT_SECTION_COPY.contact },
    },
    demoLab: {
      modules: DEFAULT_DEMO_LAB.modules.map((m) => ({ ...m })),
      chatbotPrompts: DEFAULT_DEMO_LAB.chatbotPrompts.map((p) => ({ ...p })),
      ragQueries: DEFAULT_DEMO_LAB.ragQueries.map((q) => ({
        ...q,
        chunks: q.chunks.map((c) => ({ ...c })),
      })),
      mcpTools: DEFAULT_DEMO_LAB.mcpTools.map((t) => ({ ...t })),
      appViewTasks: DEFAULT_DEMO_LAB.appViewTasks.map((t) => ({ ...t })),
    },
    services: SERVICES.map((item) => ({
      ...item,
      deliverables: [...item.deliverables],
      stack: [...item.stack],
    })),
    skills: SKILLS.map((item) => ({ ...item })),
    caseStudies: CASE_STUDIES.map((item) => ({ ...item, stack: [...item.stack] })),
    testimonials: TESTIMONIALS.map((t) => ({ ...t })),
    starterKits: STARTER_KITS.map((item) => ({
      ...item,
      modules: item.modules.map((m) => ({ ...m })),
      highlights: [...item.highlights],
      faqs: item.faqs.map((f) => ({ ...f })),
    })),
    processSteps: PROCESS_STEPS.map((p) => ({ ...p })),
    engagementModels: ENGAGEMENT_MODELS.map((e) => ({
      ...e,
      points: [...e.points],
    })),
    estimatorProjectTypes: ESTIMATOR_PROJECT_TYPES.map((p) => ({ ...p })),
    estimatorAddons: ESTIMATOR_ADDONS.map((a) => ({ ...a })),
    footer: { ...DEFAULT_FOOTER_CONTENT },
  };
}

export function loadCmsState(): WebsiteCmsState {
  const defaults = getDefaultCmsState();
  try {
    const raw = window.localStorage.getItem(CMS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<WebsiteCmsState>;
    return {
      profile: parsed.profile
        ? { ...defaults.profile, ...parsed.profile }
        : defaults.profile,
      hero: parsed.hero
        ? {
            ...defaults.hero,
            ...parsed.hero,
            trustNotes: Array.isArray(parsed.hero.trustNotes)
              ? parsed.hero.trustNotes
              : defaults.hero.trustNotes,
          }
        : defaults.hero,
      proofMetrics: Array.isArray(parsed.proofMetrics)
        ? parsed.proofMetrics
        : defaults.proofMetrics,
      sectionCopy: parsed.sectionCopy
        ? {
            craft: { ...defaults.sectionCopy.craft, ...parsed.sectionCopy.craft },
            skills: { ...defaults.sectionCopy.skills, ...parsed.sectionCopy.skills },
            services: { ...defaults.sectionCopy.services, ...parsed.sectionCopy.services },
            work: { ...defaults.sectionCopy.work, ...parsed.sectionCopy.work },
            testimonials: {
              ...defaults.sectionCopy.testimonials,
              ...parsed.sectionCopy.testimonials,
            },
            starterKits: {
              ...defaults.sectionCopy.starterKits,
              ...parsed.sectionCopy.starterKits,
            },
            estimator: {
              ...defaults.sectionCopy.estimator,
              ...parsed.sectionCopy.estimator,
            },
            process: { ...defaults.sectionCopy.process, ...parsed.sectionCopy.process },
            contact: { ...defaults.sectionCopy.contact, ...parsed.sectionCopy.contact },
          }
        : defaults.sectionCopy,
      demoLab: parsed.demoLab
        ? {
            modules:
              Array.isArray(parsed.demoLab.modules) && parsed.demoLab.modules.length > 0
                ? parsed.demoLab.modules
                : defaults.demoLab.modules,
            chatbotPrompts: Array.isArray(parsed.demoLab.chatbotPrompts)
              ? parsed.demoLab.chatbotPrompts
              : defaults.demoLab.chatbotPrompts,
            ragQueries: Array.isArray(parsed.demoLab.ragQueries)
              ? parsed.demoLab.ragQueries
              : defaults.demoLab.ragQueries,
            mcpTools: Array.isArray(parsed.demoLab.mcpTools)
              ? parsed.demoLab.mcpTools
              : defaults.demoLab.mcpTools,
            appViewTasks: Array.isArray(parsed.demoLab.appViewTasks)
              ? parsed.demoLab.appViewTasks
              : defaults.demoLab.appViewTasks,
          }
        : defaults.demoLab,
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : defaults.services,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0
          ? parsed.skills
          : defaults.skills,
      caseStudies: Array.isArray(parsed.caseStudies)
        ? parsed.caseStudies
        : defaults.caseStudies,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : defaults.testimonials,
      starterKits:
        Array.isArray(parsed.starterKits) && parsed.starterKits.length > 0
          ? parsed.starterKits
          : defaults.starterKits,
      processSteps: Array.isArray(parsed.processSteps)
        ? parsed.processSteps
        : defaults.processSteps,
      engagementModels: Array.isArray(parsed.engagementModels)
        ? parsed.engagementModels
        : defaults.engagementModels,
      estimatorProjectTypes:
        Array.isArray(parsed.estimatorProjectTypes) &&
        parsed.estimatorProjectTypes.length > 0
          ? parsed.estimatorProjectTypes
          : defaults.estimatorProjectTypes,
      estimatorAddons: Array.isArray(parsed.estimatorAddons)
        ? parsed.estimatorAddons
        : defaults.estimatorAddons,
      footer: parsed.footer ? { ...defaults.footer, ...parsed.footer } : defaults.footer,
    };
  } catch {
    return defaults;
  }
}

export function saveCmsState(state: WebsiteCmsState): WebsiteCmsState {
  try {
    window.localStorage.setItem(CMS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  return state;
}

export function resetCmsState(): WebsiteCmsState {
  const defaults = getDefaultCmsState();
  try {
    window.localStorage.removeItem(CMS_KEY);
  } catch {
    // Ignore storage errors
  }
  return defaults;
}

export function loadSavedInquiries(): SavedInquiry[] {
  try {
    const raw = window.localStorage.getItem(INQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiry(inquiry: SavedInquiry): SavedInquiry[] {
  const existing = loadSavedInquiries();
  const normalized: SavedInquiry = { status: 'New', ...inquiry };
  const next = [normalized, ...existing].slice(0, 50);
  try {
    window.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): SavedInquiry[] {
  const next = loadSavedInquiries().map((item) =>
    item.id === id ? { ...item, status } : item,
  );
  try {
    window.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function deleteSavedInquiry(id: string): SavedInquiry[] {
  const next = loadSavedInquiries().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadNewsletterEmail(): string | null {
  try {
    return window.localStorage.getItem(NEWSLETTER_KEY);
  } catch {
    return null;
  }
}

export function saveNewsletterEmail(email: string | null): void {
  try {
    if (email) {
      window.localStorage.setItem(NEWSLETTER_KEY, email);
    } else {
      window.localStorage.removeItem(NEWSLETTER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadCurrencyPreference(): CurrencyCode {
  try {
    const saved = window.localStorage.getItem(CURRENCY_KEY);
    if (saved === 'INR' || saved === 'USD') return saved;
  } catch {
    // Ignore
  }
  return 'USD';
}

export function saveCurrencyPreference(currency: CurrencyCode): void {
  try {
    window.localStorage.setItem(CURRENCY_KEY, currency);
  } catch {
    // Ignore
  }
}

export type ThemeMode = 'light' | 'dark';
const THEME_KEY = 'agashi_theme_v1';

export function loadThemePreference(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}
