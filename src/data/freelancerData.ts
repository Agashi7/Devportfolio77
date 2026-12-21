export type CurrencyCode = 'USD' | 'INR';

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  startingUsd: number;
  startingInr: number;
  turnaround: string;
  deliverables: string[];
  stack: string[];
}

export interface SkillItem {
  name: string;
  category: 'Frontend' | 'Backend' | 'AI, RAG & MCP' | 'Mobile';
  focus: string;
  accentHex: string;
}

export interface StarterKit {
  id: string;
  name: string;
  subtitle: string;
  category: 'Websites' | 'Mobile Apps' | 'AI Chatbots' | 'RAG Systems';
  tagline: string;
  selfHostedUsd: number;
  selfHostedInr: number;
  customSetupUsd: number;
  customSetupInr: number;
  deliveryDays: string;
  deployments: string;
  modules: {
    name: string;
    description: string;
  }[];
  highlights: string[];
  faqs: {
    q: string;
    a: string;
  }[];
}

export interface CaseStudy {
  id: string;
  title: string;
  client: string;
  category: 'Websites' | 'Mobile Apps' | 'AI Chatbots' | 'RAG & MCP';
  year: string;
  duration: string;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  stack: string[];
  image?: string;
  imageAlt?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  location: string;
  outcomeMetric: string;
}

export interface EngagementModel {
  id: string;
  name: string;
  cadence: string;
  priceUsd: string;
  priceInr: string;
  bestFor: string;
  points: string[];
  ctaLabel: string;
}

export interface EstimatorProjectType {
  id: string;
  label: string;
  baseUsd: number;
  baseInr: number;
  baseWeeks: number;
  description: string;
}

export interface EstimatorAddon {
  id: string;
  label: string;
  usd: number;
  inr: number;
  weeks: number;
}

export const FREELANCER_PROFILE = {
  brandName: 'Agashi.A',
  fullName: 'Agashi.A',
  role: 'Web, Mobile & AI Systems Freelancer',
  location: 'India · Working Worldwide',
  availability: 'Available for Website, Mobile & AI Builds',
  email: 'a.agashi2001@gmail.com',
  phoneIndia: '+91 89258 31882',
  phoneGlobal: '+61 422 640 208',
  whatsappNumber: '918925831882',
  hours: 'Mon – Sat · 9:00 AM – 6:30 PM IST (Global Overlap)',
  heroImage: '/src/assets/images/hero_cartoon_avatar_1797518727502.jpg',
};

export const PROOF_METRICS = [
  { value: '4', label: 'Core specialties: Web, Mobile, Chatbots & RAG' },
  { value: '14', label: 'Production technologies from React to Vector DBs' },
  { value: '100%', label: 'Direct code ownership & Day-1 NDA' },
  { value: '98%', label: 'Fixed-price milestones shipped on schedule' },
];

export const SKILLS: SkillItem[] = [
  // Frontend
  {
    name: 'HTML5',
    category: 'Frontend',
    focus: 'Semantic markup, accessible landmarks & SEO structure',
    accentHex: '#EA580C',
  },
  {
    name: 'CSS3',
    category: 'Frontend',
    focus: 'Responsive Grid/Flexbox layouts, transitions & visual polish',
    accentHex: '#2563EB',
  },
  {
    name: 'JavaScript (ES6+)',
    category: 'Frontend',
    focus: 'Async workflows, streaming fetch clients & browser APIs',
    accentHex: '#D97706',
  },
  {
    name: 'React',
    category: 'Frontend',
    focus: 'Component architecture, hooks, state flows & interactive UIs',
    accentHex: '#0284C7',
  },
  {
    name: 'Tailwind CSS',
    category: 'Frontend',
    focus: 'Design systems, responsive breakpoints & fast UI iteration',
    accentHex: '#0D9488',
  },
  // Backend
  {
    name: 'Node.js',
    category: 'Backend',
    focus: 'Event-driven services, auth middleware & webhook workers',
    accentHex: '#059669',
  },
  {
    name: 'Express',
    category: 'Backend',
    focus: 'REST APIs, rate limiting, file uploads & session routing',
    accentHex: '#1D4ED8',
  },
  {
    name: 'Python',
    category: 'Backend',
    focus: 'Document chunking, embeddings & AI orchestration pipelines',
    accentHex: '#0284C7',
  },
  {
    name: 'FastAPI',
    category: 'Backend',
    focus: 'High-speed typed async APIs, SSE streaming & Pydantic validation',
    accentHex: '#0D9488',
  },
  // AI, RAG & MCP
  {
    name: 'Claude',
    category: 'AI, RAG & MCP',
    focus: 'Tool use, structured outputs & long-context assistant flows',
    accentHex: '#EA580C',
  },
  {
    name: 'LLM Systems',
    category: 'AI, RAG & MCP',
    focus: 'Prompt engineering, guardrails, streaming & evaluation loops',
    accentHex: '#2563EB',
  },
  {
    name: 'RAG Pipelines',
    category: 'AI, RAG & MCP',
    focus: 'Hybrid retrieval, chunking strategies & cited grounded answers',
    accentHex: '#059669',
  },
  {
    name: 'MCP (Model Context Protocol)',
    category: 'AI, RAG & MCP',
    focus: 'Custom tool servers connecting LLMs safely to live APIs & data',
    accentHex: '#D97706',
  },
  {
    name: 'Vector Databases',
    category: 'AI, RAG & MCP',
    focus: 'Semantic indexing, metadata filtering & similarity ranking',
    accentHex: '#E11D48',
  },
  // Mobile
  {
    name: 'Mobile App Development',
    category: 'Mobile',
    focus: 'Cross-platform mobile apps, offline-ready state & API sync',
    accentHex: '#1D4ED8',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    index: '01',
    title: 'Website Development',
    summary:
      'Fast, responsive websites and web applications built cleanly with HTML, CSS, JavaScript, React, and Tailwind CSS — paired with Node.js & Express backends.',
    startingUsd: 1200,
    startingInr: 95000,
    turnaround: '2–4 weeks',
    deliverables: [
      'Custom React + Tailwind CSS responsive UI',
      'Node.js & Express REST API & form workflows',
      'Clean semantic HTML, accessibility & fast loads',
      'Deployment & full Git source handoff',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Node.js', 'Express'],
  },
  {
    id: 'mobile-apps',
    index: '02',
    title: 'Mobile App Development',
    summary:
      'Clean, responsive mobile applications engineered for smooth everyday use — backed by scalable Node.js, Express, or FastAPI endpoints.',
    startingUsd: 2400,
    startingInr: 185000,
    turnaround: '4–6 weeks',
    deliverables: [
      'Mobile-first UI screens & gesture-friendly flows',
      'Secure user auth & real-time API sync',
      'Push alerts, booking or order workflows',
      'Release packaging & post-launch support',
    ],
    stack: ['JavaScript', 'React', 'Node.js', 'Express', 'Python', 'FastAPI'],
  },
  {
    id: 'ai-chatbots',
    index: '03',
    title: 'AI Chatbots (Claude & LLMs)',
    summary:
      'Custom conversational assistants powered by Claude and LLMs with streaming responses, tool calling, and direct integration into your website or app.',
    startingUsd: 1500,
    startingInr: 115000,
    turnaround: '2–3 weeks',
    deliverables: [
      'Custom React chat widget with streaming replies',
      'Claude / LLM orchestration via Python & FastAPI',
      'Tool calling & MCP hooks into live business APIs',
      'Guardrails, fallback routing & chat logs',
    ],
    stack: ['Claude', 'LLM', 'MCP', 'Python', 'FastAPI', 'React', 'Tailwind CSS'],
  },
  {
    id: 'rag-systems',
    index: '04',
    title: 'RAG Systems & Vector Search',
    summary:
      'Private Retrieval-Augmented Generation systems that index your PDFs, docs, and knowledge bases into a Vector DB so teams and users get accurate, cited answers.',
    startingUsd: 1850,
    startingInr: 145000,
    turnaround: '2–4 weeks',
    deliverables: [
      'Document ingestion, chunking & embedding pipeline',
      'Vector DB indexing with metadata & access filters',
      'FastAPI retrieval service + React citation viewer',
      'MCP server exposure for Claude Desktop or web apps',
    ],
    stack: ['RAG', 'Vector DB', 'MCP', 'Claude', 'Python', 'FastAPI', 'React'],
  },
];

export const STARTER_KITS: StarterKit[] = [
  {
    id: 'web-launch-kit',
    name: 'StudioWeb Kit',
    subtitle: 'Modern React & Tailwind Website + API',
    category: 'Websites',
    tagline: 'A fast, conversion-ready website architecture with Node.js & Express lead handling.',
    selfHostedUsd: 650,
    selfHostedInr: 50000,
    customSetupUsd: 1200,
    customSetupInr: 95000,
    deliveryDays: '5 days',
    deployments: 'Built with HTML, CSS, JS, React & Tailwind',
    modules: [
      {
        name: 'Responsive UI System',
        description: 'Clean Tailwind CSS grid, mobile drawer, and accessible components.',
      },
      {
        name: 'Express Lead Backend',
        description: 'Validated contact/quote endpoints with spam checks and email relay.',
      },
      {
        name: 'Case Study & Pricing Views',
        description: 'Filterable portfolio grid, lightbox modals, and interactive pricing.',
      },
      {
        name: 'Technical SEO & Speed',
        description: 'Semantic HTML structure, OpenGraph metadata, and fast asset bundling.',
      },
    ],
    highlights: [
      'Clean React + Tailwind CSS codebase with zero template bloat',
      'Node.js + Express backend ready for forms and webhooks',
      'Full Git ownership transferred on launch',
    ],
    faqs: [
      {
        q: 'Can you customize the layout and colors to our brand?',
        a: 'Yes. The Custom Setup option tailors typography, colors, copy, and sections to match your brand.',
      },
      {
        q: 'Is it easy to deploy on Vercel, Netlify, or a VPS?',
        a: 'Yes, it ships with clean build scripts and environment configs for static or Node.js hosting.',
      },
    ],
  },
  {
    id: 'mobile-companion-kit',
    name: 'AppLaunch Kit',
    subtitle: 'Mobile App UI + Backend API Foundation',
    category: 'Mobile Apps',
    tagline: 'Mobile-first onboarding, profile feeds, bookings, and instant Node/FastAPI sync.',
    selfHostedUsd: 950,
    selfHostedInr: 74000,
    customSetupUsd: 1900,
    customSetupInr: 148000,
    deliveryDays: '10 days',
    deployments: 'Powered by React, Node.js & Express / FastAPI',
    modules: [
      {
        name: 'Auth & User Profiles',
        description: 'Token-based login, onboarding screens, and editable user preferences.',
      },
      {
        name: 'Live Feed & Booking Flows',
        description: 'Smooth mobile lists, detail drawers, and real-time status updates.',
      },
      {
        name: 'REST API Layer',
        description: 'Clean Node.js + Express or FastAPI endpoints with validation.',
      },
      {
        name: 'Notifications & Offline Cache',
        description: 'Graceful offline fallback and action queue when connectivity returns.',
      },
    ],
    highlights: [
      'Thumb-friendly mobile navigation and fast response times',
      'Clean separation between mobile client and API server',
      'Ready for custom features and store submission',
    ],
    faqs: [
      {
        q: 'Can the mobile app connect to an existing Express or FastAPI backend?',
        a: 'Yes, we can wire the mobile screens directly to your existing API endpoints.',
      },
      {
        q: 'Can you add an AI chatbot inside the mobile app?',
        a: 'Yes — Claude/LLM chat screens plug directly into this kit.',
      },
    ],
  },
  {
    id: 'claude-chatbot-kit',
    name: 'ClaudeBot Kit',
    subtitle: 'Streaming AI Support & Sales Chatbot',
    category: 'AI Chatbots',
    tagline: 'Embeddable React chat UI wired to Claude via Python & FastAPI with tool-use hooks.',
    selfHostedUsd: 890,
    selfHostedInr: 69000,
    customSetupUsd: 1550,
    customSetupInr: 120000,
    deliveryDays: '6 days',
    deployments: 'Built with Claude, Python, FastAPI & React',
    modules: [
      {
        name: 'Streaming Chat Widget',
        description: 'Fast React + Tailwind chat drawer with markdown rendering & suggested prompts.',
      },
      {
        name: 'FastAPI SSE Orchestrator',
        description: 'Async Python backend streaming Claude responses with low latency.',
      },
      {
        name: 'Tool Calling & Lead Capture',
        description: 'Structured function calls to book meetings, check orders, or save leads.',
      },
      {
        name: 'Prompt Guardrails & Handoff',
        description: 'System prompt templates, topic boundaries, and human escalation triggers.',
      },
    ],
    highlights: [
      'Works on any React, HTML/JS, or custom web frontend',
      'Zero vendor lock-in — runs directly against your API keys on your server',
      'Configurable tone, fallback rules, and conversation history',
    ],
    faqs: [
      {
        q: 'Can the chatbot answer from our own docs or website?',
        a: 'Yes, pairing ClaudeBot with a Vector DB gives it full RAG retrieval over your documents.',
      },
      {
        q: 'Does it support MCP servers?',
        a: 'Yes, tools can be exposed through standard Model Context Protocol (MCP) endpoints.',
      },
    ],
  },
  {
    id: 'rag-mcp-kit',
    name: 'VectorRAG + MCP Kit',
    subtitle: 'Private Document Q&A & MCP Server',
    category: 'RAG Systems',
    tagline: 'Ingest PDFs and docs into a Vector DB, query via RAG, and expose tools over MCP.',
    selfHostedUsd: 1100,
    selfHostedInr: 86000,
    customSetupUsd: 1950,
    customSetupInr: 152000,
    deliveryDays: '8 days',
    deployments: 'Built with RAG, Vector DB, MCP, FastAPI & Claude',
    modules: [
      {
        name: 'Document Ingestion Pipeline',
        description: 'Python parsers for PDF, Markdown, and web text with smart chunking.',
      },
      {
        name: 'Vector DB Retrieval Engine',
        description: 'Embedding generation, cosine similarity ranking, and metadata filtering.',
      },
      {
        name: 'Cited Answer Interface',
        description: 'React Q&A UI showing retrieved source snippets and confidence scores.',
      },
      {
        name: 'Custom MCP Server',
        description: 'Expose semantic search and internal records directly to Claude via MCP.',
      },
    ],
    highlights: [
      'Eliminates hallucinations by grounding answers strictly in retrieved chunks',
      'Shows exact document titles and passages alongside every answer',
      'Clean FastAPI + Python backend easy for your team to maintain',
    ],
    faqs: [
      {
        q: 'Which Vector Databases do you support?',
        a: 'The pipeline works cleanly with pgvector, Qdrant, Pinecone, or Chroma depending on your hosting preference.',
      },
      {
        q: 'Can Claude Desktop connect to the MCP server?',
        a: 'Yes. The MCP server exposes typed tools and resources compatible with Claude and custom agents.',
      },
    ],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'rag-knowledge-desk',
    title: 'DocuSense RAG & Vector Search Workspace',
    client: 'Operations & Support Team',
    category: 'RAG & MCP',
    year: '2026',
    duration: '3 weeks',
    headlineMetric: '74% faster policy lookup with verified citations',
    summary:
      'Built a private Retrieval-Augmented Generation portal using Python, FastAPI, a Vector DB, and React so staff can ask plain-English questions across 1,400+ SOPs and PDFs.',
    challenge:
      'Support agents spent 10+ minutes digging through nested PDF manuals to verify warranty and compliance clauses during live customer calls.',
    solution:
      'Engineered an automated Python chunking & embedding pipeline into a Vector DB, a FastAPI hybrid-search endpoint, and a React + Tailwind UI displaying Claude-synthesized answers with clickable source citations.',
    outcome:
      'Cut average policy lookup time by 74% and eliminated ungrounded guesses with strict chunk-level source attribution.',
    stack: ['Python', 'FastAPI', 'RAG', 'Vector DB', 'Claude', 'React', 'Tailwind CSS'],
    image: '/src/assets/images/showcase_ai_dashboard_1797518203123.jpg',
    imageAlt: 'RAG analytics and knowledge search dashboard displayed on a monitor',
  },
  {
    id: 'claude-support-bot',
    title: 'Claude Booking & Customer Support Chatbot',
    client: 'Service Marketplace Client',
    category: 'AI Chatbots',
    year: '2026',
    duration: '2.5 weeks',
    headlineMetric: '61% of repetitive inquiries resolved automatically',
    summary:
      'Designed and shipped a streaming AI chatbot powered by Claude, FastAPI, and MCP tool calls to answer service questions and book slots 24/7.',
    challenge:
      'Visitors bounced off static FAQ pages after business hours because no one was available to check slot availability or answer pricing questions.',
    solution:
      'Built an accessible React + Tailwind chat drawer connected to a streaming FastAPI backend using Claude tool-use and an MCP server to query live schedule availability.',
    outcome:
      'Automated 61% of common support conversations and lifted after-hours booking submissions by 2.4x.',
    stack: ['Claude', 'LLM', 'MCP', 'Python', 'FastAPI', 'React', 'Tailwind CSS'],
    image: '/src/assets/images/work_medconnect_portal_1797271986606.jpg',
    imageAlt: 'Web application and AI assistant interface on a laptop',
  },
  {
    id: 'mobile-booking-app',
    title: 'PulseFlow Mobile Booking & Client App',
    client: 'Wellness & Fitness Brand',
    category: 'Mobile Apps',
    year: '2025',
    duration: '5 weeks',
    headlineMetric: '3.1x mobile booking completion in 60 days',
    summary:
      'Built a clean mobile app experience for scheduling, live notifications, and user accounts backed by a Node.js & Express API.',
    challenge:
      'Customers struggled with slow desktop web forms on mobile phones and dropped out before confirming appointments.',
    solution:
      'Delivered a fast mobile-first app architecture with instant slot selection, saved user profiles, and a lightweight Node.js + Express REST API.',
    outcome:
      'Tripled completed mobile bookings within 60 days and cut manual scheduling messages by half.',
    stack: ['Mobile App', 'JavaScript', 'React', 'Node.js', 'Express', 'Tailwind CSS'],
    image: '/src/assets/images/showcase_mobile_suite_1797518202340.jpg',
    imageAlt: 'Dual mobile applications displayed on geometric studio blocks',
  },
  {
    id: 'react-saas-website',
    title: 'LearnGrid Interactive Website & Student Portal',
    client: 'Technical Training Institute',
    category: 'Websites',
    year: '2025',
    duration: '3 weeks',
    headlineMetric: '1.1s mobile load time · +58% course inquiries',
    summary:
      'Rebuilt a sluggish legacy website into a crisp HTML, CSS, React, and Tailwind CSS web platform with a Node.js & Express inquiry backend.',
    challenge:
      'The old site took over 5 seconds to load on mobile networks and lacked interactive course filtering or fast quote capture.',
    solution:
      'Crafted a semantic React + Tailwind CSS frontend with zero layout shift, instant course search, and a clean Node.js + Express API for admissions leads.',
    outcome:
      'Reduced page load time to 1.1 seconds and increased completed student inquiries by 58%.',
    stack: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'Node.js', 'Express'],
    image: '/src/assets/images/work_getin_learning_1797271987997.jpg',
    imageAlt: 'Modern web platform and student portal on a studio display',
  },
  {
    id: 'mcp-internal-agent',
    title: 'OpsBridge MCP Server for Claude Workflows',
    client: 'B2B Operations Team',
    category: 'RAG & MCP',
    year: '2026',
    duration: '2 weeks',
    headlineMetric: '14 hrs/week saved on manual ticket & doc lookups',
    summary:
      'Developed a custom Model Context Protocol (MCP) server in Python & FastAPI linking Claude directly to internal Vector DB docs and Express order APIs.',
    challenge:
      'Operations managers had to copy-paste context between order dashboards and internal PDFs into AI chat windows every day.',
    solution:
      'Built typed MCP tools and semantic Vector DB search resources with strict read/write permissions so Claude queries live orders and SOPs safely.',
    outcome:
      'Saved 14 hours per week across the ops team with repeatable, auditable tool calls.',
    stack: ['MCP', 'Claude', 'Vector DB', 'Python', 'FastAPI', 'Node.js', 'Express'],
    image: '/src/assets/images/work_beauto_booking_1797271986653.jpg',
    imageAlt: 'Multi-device workflow interface on tablet and smartphone',
  },
  {
    id: 'commerce-mobile-web',
    title: 'Vela Rewards Mobile App & Web Storefront',
    client: 'Direct-to-Consumer Retail',
    category: 'Mobile Apps',
    year: '2026',
    duration: '4 weeks',
    headlineMetric: '+38% repeat mobile orders within 60 days',
    summary:
      'Built a fast mobile rewards app and companion React + Tailwind web storefront powered by a unified Node.js & Express backend.',
    challenge:
      'Repeat shoppers had no quick mobile interface to check reward points or reorder regular items.',
    solution:
      'Created a streamlined mobile UI with one-tap reorder flows, points progress tracking, and Express API endpoints.',
    outcome:
      'Boosted 60-day repeat mobile purchases by 38% with sub-second screen transitions.',
    stack: ['Mobile App', 'React', 'Tailwind CSS', 'JavaScript', 'Node.js', 'Express'],
    image: '/src/assets/images/work_shopease_mobile_1797271986770.jpg',
    imageAlt: 'Mobile shopping and loyalty rewards interface on a smartphone',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Our support team used to search four different PDF folders during customer calls. The FastAPI + Vector DB RAG system Agashi.A built surfaces the exact paragraph in under two seconds with zero guesswork.',
    author: 'Karthik Sundaram',
    role: 'Operations Lead',
    company: 'DocuSense Ops',
    location: 'Chennai, India',
    outcomeMetric: '74% faster doc lookup',
  },
  {
    id: 't2',
    quote:
      'Hiring one engineer who handles React + Tailwind on the frontend and Claude + MCP tools on the backend saved us weeks of coordination. Our AI chatbot now resolves over half of incoming questions automatically.',
    author: 'Dr. Meenakshi Nair',
    role: 'Director',
    company: 'CareConnect Clinic',
    location: 'Kochi, India',
    outcomeMetric: '61% inquiries automated',
  },
  {
    id: 't3',
    quote:
      'Agashi.A rebuilt both our marketing website and mobile booking experience using clean React, Tailwind, and Node/Express APIs. Page loads dropped to ~1 second and mobile bookings tripled.',
    author: 'Daniel Whitmore',
    role: 'Founder',
    company: 'PulseFlow Studio',
    location: 'Melbourne, Australia',
    outcomeMetric: '3.1x mobile bookings',
  },
];

export const ENGAGEMENT_MODELS: EngagementModel[] = [
  {
    id: 'fixed-sprint',
    name: 'Fixed-Price Build',
    cadence: 'Milestone-based · 2–6 weeks',
    priceUsd: 'From $1,200',
    priceInr: 'From ₹95,000',
    bestFor: 'Founders launching a custom website, mobile app, AI chatbot, or RAG system with a clear budget.',
    points: [
      'Written scope & fixed quote before coding starts',
      'Weekly live staging preview every Friday',
      'Day-1 NDA & 100% Git repository ownership',
      '30-day post-launch bug warranty included',
    ],
    ctaLabel: 'Scope a Fixed Build',
  },
  {
    id: 'ai-sprint',
    name: 'AI Chatbot / RAG Sprint',
    cadence: 'Focused 2–3 week delivery',
    priceUsd: '$1,850 flat',
    priceInr: '₹1,45,000 flat',
    bestFor: 'Teams wanting Claude chat, Vector DB document search, or an MCP server connected to live tools.',
    points: [
      'Document chunking & Vector DB indexing setup',
      'FastAPI streaming backend + Claude tool/MCP hooks',
      'React & Tailwind chat UI with source citations',
      'Prompt guardrails & evaluation test cases',
    ],
    ctaLabel: 'Start an AI Sprint',
  },
  {
    id: 'monthly-retainer',
    name: 'Dedicated Freelance Retainer',
    cadence: 'Monthly · Cancel anytime',
    priceUsd: '$2,400 / mo',
    priceInr: '₹1,85,000 / mo',
    bestFor: 'Growing products needing continuous React/Tailwind features, Express/FastAPI APIs, and AI tuning.',
    points: [
      'Direct Slack / WhatsApp communication — no middlemen',
      'Consistent weekly shipping across web, mobile & AI',
      'Prompt tuning, Vector DB updates & API scaling',
      'Priority turnaround on production updates',
    ],
    ctaLabel: 'Reserve Monthly Slot',
  },
];

export const ESTIMATOR_PROJECT_TYPES: EstimatorProjectType[] = [
  {
    id: 'website-dev',
    label: 'Website Development',
    baseUsd: 1200,
    baseInr: 95000,
    baseWeeks: 2,
    description: 'HTML, CSS, JavaScript, React & Tailwind website with Node/Express backend.',
  },
  {
    id: 'mobile-app',
    label: 'Mobile App Development',
    baseUsd: 2400,
    baseInr: 185000,
    baseWeeks: 4,
    description: 'Mobile app UI, auth, offline-ready flows & Express/FastAPI sync.',
  },
  {
    id: 'ai-chatbot',
    label: 'AI Chatbot (Claude / LLM)',
    baseUsd: 1500,
    baseInr: 115000,
    baseWeeks: 2,
    description: 'Streaming React chat widget + Python/FastAPI Claude orchestration.',
  },
  {
    id: 'rag-system',
    label: 'RAG System & Vector DB',
    baseUsd: 1850,
    baseInr: 145000,
    baseWeeks: 3,
    description: 'Document ingestion, Vector DB search, cited answers & MCP integration.',
  },
];

export const ESTIMATOR_ADDONS: EstimatorAddon[] = [
  { id: 'mcp-tools', label: 'Custom Claude MCP Server & Tool Calls', usd: 550, inr: 42000, weeks: 1 },
  { id: 'vector-sync', label: 'Automated PDF / Doc Vector DB Sync', usd: 450, inr: 35000, weeks: 1 },
  { id: 'node-express', label: 'Node.js & Express Auth + Admin API', usd: 500, inr: 38000, weeks: 1 },
  { id: 'fastapi-stream', label: 'FastAPI Streaming & Rate-Limit Layer', usd: 400, inr: 31000, weeks: 0.5 },
  { id: 'tailwind-ui', label: 'Custom Tailwind Design System & Animations', usd: 450, inr: 34000, weeks: 1 },
  { id: 'eval-suite', label: 'RAG Accuracy & Prompt Eval Harness', usd: 350, inr: 28000, weeks: 0.5 },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Scope & Stack Plan',
    duration: 'Days 1–2',
    description:
      'We clarify your goals—website, mobile app, AI chatbot, or RAG system—and lock a fixed price and timeline within 48 hours.',
  },
  {
    step: '02',
    title: 'UI & API Architecture',
    duration: 'Week 1',
    description:
      'I map out React + Tailwind screens alongside your Express or FastAPI endpoints, Vector DB schema, and Claude/MCP tools.',
  },
  {
    step: '03',
    title: 'Weekly Live Builds',
    duration: 'Build Sprints',
    description:
      'Every Friday you test real working software on a staging URL—interactive UI, live chatbot replies, and cited RAG queries.',
  },
  {
    step: '04',
    title: 'Launch & Code Transfer',
    duration: 'Go Live',
    description:
      'Clean deployment to your hosting account, full Git repository ownership, setup docs, and 30 days of post-launch support.',
  },
];

export function formatMoney(usd: number, inr: number, currency: CurrencyCode): string {
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(inr);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(usd);
}
