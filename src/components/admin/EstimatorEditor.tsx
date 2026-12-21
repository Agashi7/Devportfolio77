import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  EstimatorAddon,
  EstimatorProjectType,
} from '../../data/freelancerData';
import type { WebsiteCmsState } from '../../utils/storage';
import {
  CARD_CLS,
  FieldLabel,
  INPUT_CLS,
  MONO_INPUT_CLS,
  PRIMARY_BTN_CLS,
  SUB_PANEL_CLS,
} from './AdminShared';

interface EstimatorEditorProps {
  projectTypes: EstimatorProjectType[];
  addons: EstimatorAddon[];
  onSave: (patch: Partial<WebsiteCmsState>, toastMessage: string) => void;
}

export function EstimatorEditor({
  projectTypes,
  addons,
  onSave,
}: EstimatorEditorProps) {
  const [typesDraft, setTypesDraft] = useState<EstimatorProjectType[]>(projectTypes);
  const [addonsDraft, setAddonsDraft] = useState<EstimatorAddon[]>(addons);

  useEffect(() => {
    setTypesDraft(projectTypes);
    setAddonsDraft(addons);
  }, [projectTypes, addons]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (typesDraft.length === 0) return;
    onSave(
      { estimatorProjectTypes: typesDraft, estimatorAddons: addonsDraft },
      'Scope estimator pricing updated',
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Scope Estimator Pricing
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Control base build starting prices, turnaround weeks, and optional add-on pricing inside the live estimator.
          </p>
        </div>
        <button type="submit" className={PRIMARY_BTN_CLS}>
          Save Estimator
        </button>
      </div>

      {/* Base Build Types */}
      <div className={`${CARD_CLS} p-5 space-y-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Base Build Types ({typesDraft.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setTypesDraft([
                ...typesDraft,
                {
                  id: `type_${Date.now()}`,
                  label: 'New Build Type',
                  baseUsd: 1500,
                  baseInr: 120000,
                  baseWeeks: 2,
                  description: 'Describe what this base package includes.',
                },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Build Type
          </button>
        </div>

        <div className="space-y-3">
          {typesDraft.map((item, idx) => (
            <div
              key={item.id}
              className={`p-4 ${SUB_PANEL_CLS} rounded-xl space-y-3`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <FieldLabel>Label</FieldLabel>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const next = [...typesDraft];
                      next[idx] = { ...item, label: e.target.value };
                      setTypesDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-3">
                  <FieldLabel>Base USD</FieldLabel>
                  <input
                    type="number"
                    value={item.baseUsd}
                    onChange={(e) => {
                      const next = [...typesDraft];
                      next[idx] = { ...item, baseUsd: Number(e.target.value) || 0 };
                      setTypesDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>Base INR</FieldLabel>
                  <input
                    type="number"
                    value={item.baseInr}
                    onChange={(e) => {
                      const next = [...typesDraft];
                      next[idx] = { ...item, baseInr: Number(e.target.value) || 0 };
                      setTypesDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>Weeks</FieldLabel>
                  <input
                    type="number"
                    step="0.5"
                    value={item.baseWeeks}
                    onChange={(e) => {
                      const next = [...typesDraft];
                      next[idx] = { ...item, baseWeeks: Number(e.target.value) || 1 };
                      setTypesDraft(next);
                    }}
                    className={MONO_INPUT_CLS}
                  />
                </div>
                <button
                  type="button"
                  disabled={typesDraft.length <= 1}
                  onClick={() => setTypesDraft(typesDraft.filter((_, i) => i !== idx))}
                  aria-label="Remove build type"
                  className="sm:col-span-1 justify-self-end p-2 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...typesDraft];
                    next[idx] = { ...item, description: e.target.value };
                    setTypesDraft(next);
                  }}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add-ons */}
      <div className={`${CARD_CLS} p-5 space-y-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Optional Add-Ons ({addonsDraft.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setAddonsDraft([
                ...addonsDraft,
                {
                  id: `addon_${Date.now()}`,
                  label: 'New Add-on Capability',
                  usd: 400,
                  inr: 32000,
                  weeks: 0.5,
                },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] dark:text-blue-400 hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Add-On
          </button>
        </div>

        <div className="space-y-2.5">
          {addonsDraft.map((addon, idx) => (
            <div
              key={addon.id}
              className={`grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 ${SUB_PANEL_CLS} items-center`}
            >
              <input
                type="text"
                value={addon.label}
                onChange={(e) => {
                  const next = [...addonsDraft];
                  next[idx] = { ...addon, label: e.target.value };
                  setAddonsDraft(next);
                }}
                aria-label="Add-on label"
                className={`${INPUT_CLS} sm:col-span-5`}
              />
              <input
                type="number"
                value={addon.usd}
                onChange={(e) => {
                  const next = [...addonsDraft];
                  next[idx] = { ...addon, usd: Number(e.target.value) || 0 };
                  setAddonsDraft(next);
                }}
                aria-label="Add-on USD"
                className={`${MONO_INPUT_CLS} sm:col-span-2`}
              />
              <input
                type="number"
                value={addon.inr}
                onChange={(e) => {
                  const next = [...addonsDraft];
                  next[idx] = { ...addon, inr: Number(e.target.value) || 0 };
                  setAddonsDraft(next);
                }}
                aria-label="Add-on INR"
                className={`${MONO_INPUT_CLS} sm:col-span-2`}
              />
              <input
                type="number"
                step="0.5"
                value={addon.weeks}
                onChange={(e) => {
                  const next = [...addonsDraft];
                  next[idx] = { ...addon, weeks: Number(e.target.value) || 0 };
                  setAddonsDraft(next);
                }}
                aria-label="Add-on weeks"
                className={`${MONO_INPUT_CLS} sm:col-span-2`}
              />
              <button
                type="button"
                onClick={() => setAddonsDraft(addonsDraft.filter((_, i) => i !== idx))}
                aria-label="Remove add-on"
                className="sm:col-span-1 justify-self-end p-1.5 text-slate-400 hover:text-[#DC2626] dark:hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
