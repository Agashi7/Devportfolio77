import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DemoLabContent, WebsiteCmsState } from '../../utils/storage';
import {
  CARD_CLS,
  FieldLabel,
  INPUT_CLS,
  MONO_INPUT_CLS,
  PRIMARY_BTN_CLS,
  SECONDARY_BTN_CLS,
  SUB_PANEL_CLS,
} from './AdminShared';

interface DemoLabEditorProps {
  demoLab: DemoLabContent;
  onSave: (patch: Partial<WebsiteCmsState>, toastMessage: string) => void;
}

export function DemoLabEditor({ demoLab, onSave }: DemoLabEditorProps) {
  const [draft, setDraft] = useState<DemoLabContent>(demoLab);
  const [subTab, setSubTab] = useState<'modules' | 'chatbot' | 'rag' | 'mcp' | 'tasks'>('modules');

  useEffect(() => {
    setDraft(demoLab);
  }, [demoLab]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    onSave({ demoLab: draft }, 'Interactive Demo Lab updated');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Interactive Demo Lab Editor
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Customize the 4 demo tabs, Claude prompts, RAG chunks, MCP payloads, and mobile/web sprint tasks.
          </p>
        </div>
        <button type="submit" className={PRIMARY_BTN_CLS}>
          Save Demo Lab
        </button>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-lg w-fit overflow-x-auto max-w-full">
        {(
          [
            ['modules', 'Tabs & Pricing'],
            ['chatbot', 'Chatbot Prompts'],
            ['rag', 'RAG Queries'],
            ['mcp', 'MCP Tools'],
            ['tasks', 'App Tasks'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === id
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'modules' && (
        <div className="space-y-4">
          {draft.modules.map((mod, idx) => (
            <div
              key={mod.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <FieldLabel>Tab Name</FieldLabel>
                  <input
                    type="text"
                    value={mod.name}
                    onChange={(e) => {
                      const next = [...draft.modules];
                      next[idx] = { ...mod, name: e.target.value };
                      setDraft({ ...draft, modules: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Stack Label</FieldLabel>
                  <input
                    type="text"
                    value={mod.domain}
                    onChange={(e) => {
                      const next = [...draft.modules];
                      next[idx] = { ...mod, domain: e.target.value };
                      setDraft({ ...draft, modules: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Starting USD</FieldLabel>
                  <input
                    type="number"
                    value={mod.budgetUsd}
                    onChange={(e) => {
                      const next = [...draft.modules];
                      next[idx] = { ...mod, budgetUsd: Number(e.target.value) || 0 };
                      setDraft({ ...draft, modules: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Starting INR</FieldLabel>
                  <input
                    type="number"
                    value={mod.budgetInr}
                    onChange={(e) => {
                      const next = [...draft.modules];
                      next[idx] = { ...mod, budgetInr: Number(e.target.value) || 0 };
                      setDraft({ ...draft, modules: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Bottom Strip Summary</FieldLabel>
                <input
                  type="text"
                  value={mod.summary}
                  onChange={(e) => {
                    const next = [...draft.modules];
                    next[idx] = { ...mod, summary: e.target.value };
                    setDraft({ ...draft, modules: next });
                  }}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'chatbot' && (
        <div className="space-y-4">
          {draft.chatbotPrompts.map((prompt, idx) => (
            <div
              key={prompt.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  Prompt #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      chatbotPrompts: draft.chatbotPrompts.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <FieldLabel>User Question</FieldLabel>
                  <input
                    type="text"
                    value={prompt.user}
                    onChange={(e) => {
                      const next = [...draft.chatbotPrompts];
                      next[idx] = { ...prompt, user: e.target.value };
                      setDraft({ ...draft, chatbotPrompts: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Latency Text</FieldLabel>
                  <input
                    type="text"
                    value={prompt.latency}
                    onChange={(e) => {
                      const next = [...draft.chatbotPrompts];
                      next[idx] = { ...prompt, latency: e.target.value };
                      setDraft({ ...draft, chatbotPrompts: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Assistant Reply</FieldLabel>
                <textarea
                  rows={2}
                  value={prompt.reply}
                  onChange={(e) => {
                    const next = [...draft.chatbotPrompts];
                    next[idx] = { ...prompt, reply: e.target.value };
                    setDraft({ ...draft, chatbotPrompts: next });
                  }}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <FieldLabel>Tool Call Snippet</FieldLabel>
                <input
                  type="text"
                  value={prompt.tool}
                  onChange={(e) => {
                    const next = [...draft.chatbotPrompts];
                    next[idx] = { ...prompt, tool: e.target.value };
                    setDraft({ ...draft, chatbotPrompts: next });
                  }}
                  className={MONO_INPUT_CLS}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                chatbotPrompts: [
                  ...draft.chatbotPrompts,
                  {
                    id: `prompt_${Date.now()}`,
                    user: 'New sample question',
                    reply: 'Sample assistant response.',
                    tool: 'lookup_docs({ query: "sample" })',
                    latency: '0.9s first token',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Chatbot Prompt
          </button>
        </div>
      )}

      {subTab === 'rag' && (
        <div className="space-y-4">
          {draft.ragQueries.map((rag, idx) => (
            <div
              key={rag.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  RAG Query #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      ragQueries: draft.ragQueries.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div>
                <FieldLabel>Question</FieldLabel>
                <input
                  type="text"
                  value={rag.question}
                  onChange={(e) => {
                    const next = [...draft.ragQueries];
                    next[idx] = { ...rag, question: e.target.value };
                    setDraft({ ...draft, ragQueries: next });
                  }}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <FieldLabel>Grounded Answer</FieldLabel>
                <textarea
                  rows={2}
                  value={rag.answer}
                  onChange={(e) => {
                    const next = [...draft.ragQueries];
                    next[idx] = { ...rag, answer: e.target.value };
                    setDraft({ ...draft, ragQueries: next });
                  }}
                  className={INPUT_CLS}
                />
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Retrieved Chunks ({rag.chunks.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...draft.ragQueries];
                      next[idx] = {
                        ...rag,
                        chunks: [
                          ...rag.chunks,
                          { doc: 'Source_Doc.pdf · Page 1', score: '0.90', excerpt: 'Excerpt text...' },
                        ],
                      };
                      setDraft({ ...draft, ragQueries: next });
                    }}
                    className="text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    + Add Chunk
                  </button>
                </div>
                {rag.chunks.map((chunk, cIdx) => (
                  <div
                    key={cIdx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg items-center"
                  >
                    <input
                      type="text"
                      value={chunk.doc}
                      onChange={(e) => {
                        const next = [...draft.ragQueries];
                        const chunks = [...rag.chunks];
                        chunks[cIdx] = { ...chunk, doc: e.target.value };
                        next[idx] = { ...rag, chunks };
                        setDraft({ ...draft, ragQueries: next });
                      }}
                      className={`${MONO_INPUT_CLS} sm:col-span-4`}
                      placeholder="Doc name"
                    />
                    <input
                      type="text"
                      value={chunk.score}
                      onChange={(e) => {
                        const next = [...draft.ragQueries];
                        const chunks = [...rag.chunks];
                        chunks[cIdx] = { ...chunk, score: e.target.value };
                        next[idx] = { ...rag, chunks };
                        setDraft({ ...draft, ragQueries: next });
                      }}
                      className={`${MONO_INPUT_CLS} sm:col-span-2`}
                      placeholder="Score"
                    />
                    <input
                      type="text"
                      value={chunk.excerpt}
                      onChange={(e) => {
                        const next = [...draft.ragQueries];
                        const chunks = [...rag.chunks];
                        chunks[cIdx] = { ...chunk, excerpt: e.target.value };
                        next[idx] = { ...rag, chunks };
                        setDraft({ ...draft, ragQueries: next });
                      }}
                      className={`${INPUT_CLS} sm:col-span-5`}
                      placeholder="Excerpt"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.ragQueries];
                        next[idx] = {
                          ...rag,
                          chunks: rag.chunks.filter((_, i) => i !== cIdx),
                        };
                        setDraft({ ...draft, ragQueries: next });
                      }}
                      aria-label="Remove chunk"
                      className="sm:col-span-1 justify-self-end p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                ragQueries: [
                  ...draft.ragQueries,
                  {
                    id: `rag_${Date.now()}`,
                    question: 'New sample knowledge-base query',
                    answer: 'Grounded response backed by retrieved chunks.',
                    chunks: [
                      { doc: 'Docs_v1.pdf · Page 1', score: '0.92', excerpt: 'Relevant snippet.' },
                    ],
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add RAG Query
          </button>
        </div>
      )}

      {subTab === 'mcp' && (
        <div className="space-y-4">
          {draft.mcpTools.map((tool, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">
                  MCP Tool #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      mcpTools: draft.mcpTools.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Tool Name</FieldLabel>
                  <input
                    type="text"
                    value={tool.name}
                    onChange={(e) => {
                      const next = [...draft.mcpTools];
                      next[idx] = { ...tool, name: e.target.value };
                      setDraft({ ...draft, mcpTools: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Server Name</FieldLabel>
                  <input
                    type="text"
                    value={tool.server}
                    onChange={(e) => {
                      const next = [...draft.mcpTools];
                      next[idx] = { ...tool, server: e.target.value };
                      setDraft({ ...draft, mcpTools: next });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Request Payload (JSON)</FieldLabel>
                  <textarea
                    rows={4}
                    value={tool.input}
                    onChange={(e) => {
                      const next = [...draft.mcpTools];
                      next[idx] = { ...tool, input: e.target.value };
                      setDraft({ ...draft, mcpTools: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div>
                  <FieldLabel>Server Output (JSON)</FieldLabel>
                  <textarea
                    rows={4}
                    value={tool.output}
                    onChange={(e) => {
                      const next = [...draft.mcpTools];
                      next[idx] = { ...tool, output: e.target.value };
                      setDraft({ ...draft, mcpTools: next });
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                mcpTools: [
                  ...draft.mcpTools,
                  {
                    name: 'custom_mcp_tool',
                    server: 'custom-mcp (FastAPI)',
                    input: '{\n  "query": "example"\n}',
                    output: '{\n  "ok": true\n}',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add MCP Tool
          </button>
        </div>
      )}

      {subTab === 'tasks' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          {draft.appViewTasks.map((task, idx) => (
            <div
              key={task.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg items-center"
            >
              <input
                type="text"
                value={task.label}
                onChange={(e) => {
                  const next = [...draft.appViewTasks];
                  next[idx] = { ...task, label: e.target.value };
                  setDraft({ ...draft, appViewTasks: next });
                }}
                className={`${INPUT_CLS} sm:col-span-6`}
                placeholder="Deliverable label"
              />
              <input
                type="text"
                value={task.stack}
                onChange={(e) => {
                  const next = [...draft.appViewTasks];
                  next[idx] = { ...task, stack: e.target.value };
                  setDraft({ ...draft, appViewTasks: next });
                }}
                className={`${MONO_INPUT_CLS} sm:col-span-4`}
                placeholder="Stack"
              />
              <label className="sm:col-span-1 flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={(e) => {
                    const next = [...draft.appViewTasks];
                    next[idx] = { ...task, done: e.target.checked };
                    setDraft({ ...draft, appViewTasks: next });
                  }}
                />
                Done
              </label>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    appViewTasks: draft.appViewTasks.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove task"
                className="sm:col-span-1 justify-self-end p-1 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                appViewTasks: [
                  ...draft.appViewTasks,
                  { id: `t_${Date.now()}`, label: 'New sprint deliverable', stack: 'React · FastAPI', done: false },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#1D4ED8] dark:hover:border-blue-500 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add App Task
          </button>
        </div>
      )}
    </form>
  );
}
