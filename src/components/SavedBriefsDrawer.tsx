import { useEffect, useState } from 'react';
import { Check, Copy, MessageSquare, Trash2, X } from 'lucide-react';
import { FREELANCER_PROFILE } from '../data/freelancerData';
import type { SavedInquiry } from '../utils/storage';

interface SavedBriefsDrawerProps {
  open: boolean;
  inquiries: SavedInquiry[];
  whatsappNumber?: string;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export function SavedBriefsDrawer({
  open,
  inquiries,
  whatsappNumber = FREELANCER_PROFILE.whatsappNumber,
  onClose,
  onDelete,
}: SavedBriefsDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const formatSummary = (item: SavedInquiry) =>
    `Project Brief: ${item.subject}\nFrom: ${item.name} (${item.email})\nBudget: ${item.budget} · Timeline: ${item.timeline}\nNotes: ${item.details}`;

  const handleCopy = async (item: SavedInquiry) => {
    try {
      await navigator.clipboard.writeText(formatSummary(item));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-briefs-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 p-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <h3
              id="saved-briefs-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              Saved Project Briefs ({inquiries.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Stored locally in this browser for your reference
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved briefs"
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {inquiries.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-500 dark:text-slate-400">
              No saved briefs yet. Submit an estimate or inquiry to keep a copy here.
            </div>
          ) : (
            inquiries.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#111A2E] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}{' '}
                      · {item.budget}
                    </p>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {item.subject}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Delete brief ${item.subject}`}
                    className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {item.details}
                </p>

                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {item.name} · {item.email} · {item.timeline}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(formatSummary(item))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F6CBD] hover:bg-[#0B5699] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-[#0F6CBD] dark:text-blue-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === item.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
