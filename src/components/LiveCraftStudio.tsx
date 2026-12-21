import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Check,
  Database,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../data/freelancerData';
import {
  DEFAULT_DEMO_LAB,
  DEFAULT_SECTION_COPY,
  type DemoLabContent,
  type SectionHeadingCopy,
  type StudioModuleId,
} from '../utils/storage';

interface LiveCraftStudioProps {
  currency: CurrencyCode;
  demoLab?: DemoLabContent;
  headingCopy?: SectionHeadingCopy;
  onBuildSimilar: (topic: string, budget: string) => void;
}

const STUDIO_MODULES: {
  id: StudioModuleId;
  name: string;
  domain: string;
  accentHex: string;
  summary: string;
  budgetUsd: number;
  budgetInr: number;
}[] = [
  {
    id: 'chatbot',
    name: 'Claude AI Chatbot',
    domain: 'Claude · FastAPI · React',
    accentHex: '#EA580C',
    summary: 'Streaming customer & sales assistant powered by Claude, Python FastAPI, and live booking tool calls.',
    budgetUsd: 1500,
    budgetInr: 115000,
  },
  {
    id: 'rag',
    name: 'RAG Vector Search',
    domain: 'RAG · Vector DB · Python',
    accentHex: '#059669',
    summary: 'Semantic document retrieval with similarity scores and verified source citations.',
    budgetUsd: 1850,
    budgetInr: 145000,
  },
  {
    id: 'mcp',
    name: 'MCP Tool Server',
    domain: 'MCP · Express · FastAPI',
    accentHex: '#D97706',
    summary: 'Model Context Protocol bridge letting Claude inspect orders, trigger tickets, and query APIs safely.',
    budgetUsd: 1650,
    budgetInr: 128000,
  },
  {
    id: 'mobile-web',
    name: 'Mobile & Web App',
    domain: 'React · Tailwind · Node.js',
    accentHex: '#2563EB',
    summary: 'Responsive React & Tailwind CSS interfaces synced with Node.js & Express APIs across desktop and mobile.',
    budgetUsd: 1800,
    budgetInr: 140000,
  },
];

const CHATBOT_PROMPTS = [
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
];

const RAG_QUERIES = [
  {
    id: 'sla',
    question: 'What is our refund & SLA policy for delayed enterprise shipments?',
    answer:
      'Shipments delayed over 48 hours qualify for an automatic 15% freight credit once verified against carrier timestamps. Claims must be logged within 7 business days.',
    chunks: [
      { doc: 'Logistics_SLA_2026.pdf · Page 4', score: '0.94', excerpt: 'Delays exceeding 48h trigger a 15% invoice credit upon carrier scan verification.' },
      { doc: 'Customer_Credit_SOP.md · Sec 2.1', score: '0.88', excerpt: 'Account managers or automated support bots must submit claims within 7 business days.' },
    ],
  },
  {
    id: 'onboarding',
    question: 'How do new vendors connect via the Express webhook endpoint?',
    answer:
      'Vendors authenticate with an HMAC-SHA256 signature header (`X-Signature`) and POST JSON payloads to `/api/v1/webhooks/dispatch`. Retries back off exponentially up to 5 attempts.',
    chunks: [
      { doc: 'Partner_API_Guide.pdf · Page 11', score: '0.96', excerpt: 'Sign raw body bytes with HMAC-SHA256 and pass in X-Signature header.' },
      { doc: 'Express_Gateway_Runbook.md · Sec 4', score: '0.91', excerpt: 'Endpoint /api/v1/webhooks/dispatch acknowledges 202 Accepted within 150ms.' },
    ],
  },
];

const MCP_TOOLS = [
  {
    name: 'search_knowledge_base',
    server: 'rag-vector-mcp (Python / FastAPI)',
    input: '{\n  "query": "warranty coverage period",\n  "top_k": 3,\n  "namespace": "policies_2026"\n}',
    output: '{\n  "matches": 3,\n  "top_score": 0.94,\n  "source": "Warranty_Terms_v3.pdf#p7"\n}',
  },
  {
    name: 'get_customer_bookings',
    server: 'core-api-mcp (Node.js / Express)',
    input: '{\n  "customer_email": "priya@brightline.in",\n  "status": "upcoming"\n}',
    output: '{\n  "count": 2,\n  "next_slot": "2026-12-19T10:30:00Z",\n  "channel": "mobile_app"\n}',
  },
  {
    name: 'create_support_handoff',
    server: 'core-api-mcp (Node.js / Express)',
    input: '{\n  "priority": "high",\n  "summary": "Custom FastAPI RAG quote requested"\n}',
    output: '{\n  "ticket_id": "SUP-1042",\n  "assigned_to": "agashi_a",\n  "status": "queued"\n}',
  },
];

const APP_VIEW_TASKS = [
  { id: 't1', label: 'Responsive Tailwind landing & checkout flow', stack: 'HTML · CSS · React · Tailwind', done: true },
  { id: 't2', label: 'Express auth & booking REST endpoints', stack: 'Node.js · Express', done: true },
  { id: 't3', label: 'FastAPI Claude streaming & Vector DB search', stack: 'Python · FastAPI · RAG', done: false },
];

export function LiveCraftStudio({
  currency,
  demoLab = DEFAULT_DEMO_LAB,
  headingCopy = DEFAULT_SECTION_COPY.craft,
  onBuildSimilar,
}: LiveCraftStudioProps) {
  const modules = demoLab.modules.length > 0 ? demoLab.modules : DEFAULT_DEMO_LAB.modules;
  const chatbotPrompts =
    demoLab.chatbotPrompts.length > 0 ? demoLab.chatbotPrompts : DEFAULT_DEMO_LAB.chatbotPrompts;
  const ragQueries =
    demoLab.ragQueries.length > 0 ? demoLab.ragQueries : DEFAULT_DEMO_LAB.ragQueries;
  const mcpTools = demoLab.mcpTools.length > 0 ? demoLab.mcpTools : DEFAULT_DEMO_LAB.mcpTools;
  const appViewTasks = demoLab.appViewTasks;

  const [activeTab, setActiveTab] = useState<StudioModuleId>('chatbot');
  const [chatPromptId, setChatPromptId] = useState(chatbotPrompts[0]?.id ?? '');
  const [ragQueryId, setRagQueryId] = useState(ragQueries[0]?.id ?? '');
  const [mcpToolIdx, setMcpToolIdx] = useState(0);
  const [deviceView, setDeviceView] = useState<'mobile' | 'desktop'>('mobile');
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>(() =>
    appViewTasks.filter((t) => t.done).map((t) => t.id),
  );

  const currentMod = modules.find((m) => m.id === activeTab) ?? modules[0];
  const currentChat =
    chatbotPrompts.find((c) => c.id === chatPromptId) ?? chatbotPrompts[0];
  const currentRag = ragQueries.find((r) => r.id === ragQueryId) ?? ragQueries[0];
  const currentMcp = mcpTools[mcpToolIdx] ?? mcpTools[0];

  const toggleTask = (id: string) => {
    setCompletedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section
      id="craft"
      aria-labelledby="craft-heading"
      className="py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E1525]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-blue-400 mb-2">
              {headingCopy.kicker}
            </p>
            <h2
              id="craft-heading"
              className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {headingCopy.title}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            {headingCopy.subtitle}
          </p>
        </div>

        {/* App Frame Container */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/70 overflow-hidden shadow-sm">
          {/* App Chrome Header */}
          <div className="px-4 sm:px-6 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto">
              {modules.map((mod) => {
                const active = mod.id === activeTab;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveTab(mod.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                      active
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: mod.accentHex }}
                      aria-hidden="true"
                    />
                    {mod.name}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
              {currentMod.domain} · From{' '}
              <span className="text-slate-900 dark:text-white font-medium">
                {formatMoney(currentMod.budgetUsd, currentMod.budgetInr, currency)}
              </span>
            </div>
          </div>

          {/* App Body */}
          <div className="p-5 sm:p-8">
            {/* 1. CLAUDE AI CHATBOT */}
            {activeTab === 'chatbot' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Click a prompt to test Claude + FastAPI response
                  </div>
                  {chatbotPrompts.map((item) => {
                    const selected = item.id === currentChat.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setChatPromptId(item.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                          selected
                            ? 'bg-orange-50/60 dark:bg-orange-950/35 border-orange-500 dark:border-orange-500/80'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {item.user}
                        </span>
                        <ArrowRight className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-orange-700 dark:text-orange-400">
                      <Bot className="w-4 h-4" />
                      Claude Assistant · FastAPI SSE Stream
                    </div>
                    <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {currentChat.latency}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 ml-auto max-w-md">
                      {currentChat.user}
                    </div>
                    <div className="p-4 rounded-xl bg-[#0B1120] dark:bg-slate-950 border border-transparent dark:border-slate-800 text-slate-100 text-sm leading-relaxed">
                      {currentChat.reply}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      Executed Backend Tool Call
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto">
                      {currentChat.tool}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. RAG VECTOR SEARCH */}
            {activeTab === 'rag' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Select a knowledge-base query
                  </div>
                  {ragQueries.map((item) => {
                    const selected = item.id === currentRag.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRagQueryId(item.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-500 dark:border-emerald-500/80'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                          <Database className="w-3.5 h-3.5" />
                          Vector DB Query
                        </div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
                          {item.question}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                  <div>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1.5">
                      Grounded Claude Answer (Zero Hallucination)
                    </p>
                    <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed bg-emerald-50/40 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 rounded-xl p-4">
                      {currentRag.answer}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                      Retrieved Vector Chunks (Ranked by Cosine Similarity)
                    </p>
                    <div className="space-y-2.5">
                      {currentRag.chunks.map((chunk) => (
                        <div
                          key={chunk.doc}
                          className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
                        >
                          <div className="flex items-center justify-between gap-3 mb-1">
                            <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                              {chunk.doc}
                            </span>
                            <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                              Score {chunk.score}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            &ldquo;{chunk.excerpt}&rdquo;
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. MCP TOOL SERVER */}
            {activeTab === 'mcp' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Inspect exposed MCP server tools
                  </div>
                  {mcpTools.map((tool, idx) => {
                    const selected = idx === (mcpTools[mcpToolIdx] ? mcpToolIdx : 0);
                    return (
                      <button
                        key={tool.name}
                        type="button"
                        onClick={() => setMcpToolIdx(idx)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-500 dark:border-amber-500/80'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <Terminal className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          {tool.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {tool.server}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7 bg-[#0B1120] text-slate-100 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-amber-400">
                      MCP Tool: {currentMcp.name}
                    </span>
                    <span className="text-xs text-slate-400">
                      {currentMcp.server}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-400 mb-1.5">
                        Claude Request Payload
                      </div>
                      <pre className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto leading-relaxed">
                        {currentMcp.input}
                      </pre>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 mb-1.5">
                        Verified Server Output
                      </div>
                      <pre className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
                        {currentMcp.output}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. MOBILE & WEB APP UI */}
            {activeTab === 'mobile-web' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      Switch target viewport preview
                    </div>
                    <div className="inline-flex p-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDeviceView('mobile')}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          deviceView === 'mobile'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Mobile App View
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeviceView('desktop')}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          deviceView === 'desktop'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Responsive Web View
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Click deliverables on the preview to toggle milestone progress across React, Tailwind CSS, Node.js/Express, and FastAPI.
                  </p>
                </div>

                <div className="lg:col-span-7 flex justify-center">
                  <div
                    className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 transition-all duration-200 ${
                      deviceView === 'mobile' ? 'w-full max-w-sm' : 'w-full'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        {deviceView === 'mobile' ? 'Mobile Sprint Tracker' : 'Web Release Dashboard'}
                      </div>
                      <span className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                        {completedTaskIds.filter((id) => appViewTasks.some((t) => t.id === id)).length}/{appViewTasks.length} shipped
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {appViewTasks.map((task) => {
                        const checked = completedTaskIds.includes(task.id);
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                              checked
                                ? 'bg-blue-50/50 dark:bg-blue-950/35 border-blue-200 dark:border-blue-800'
                                : 'bg-slate-50/60 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
                                checked
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {task.label}
                              </div>
                              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                                {task.stack}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* App Frame Bottom Action Strip */}
          <div className="px-4 sm:px-6 py-3.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">{currentMod.summary}</p>
            <button
              type="button"
              onClick={() =>
                onBuildSimilar(
                  currentMod.name,
                  formatMoney(currentMod.budgetUsd, currentMod.budgetInr, currency),
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:text-[#1E40AF] dark:hover:text-blue-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Build a custom {currentMod.name}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
