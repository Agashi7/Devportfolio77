import { useState, type ReactNode } from 'react';
import { Upload } from 'lucide-react';

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      {children}
    </label>
  );
}

export const INPUT_CLS =
  'w-full px-3 py-2 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20 transition-colors';

export const MONO_INPUT_CLS =
  'w-full px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1D4ED8] dark:focus:border-blue-500 focus:ring-2 focus:ring-[#1D4ED8]/15 dark:focus:ring-blue-500/20 transition-colors';

export const CARD_CLS =
  'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl';

export const SUB_PANEL_CLS =
  'bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg';

export const SECONDARY_BTN_CLS =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer';

export const PRIMARY_BTN_CLS =
  'inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer';

export function ImageUploadControl({
  value,
  onChange,
  label = 'Image URL or upload',
}: {
  value: string;
  onChange: (nextUrl: string) => void;
  label?: string;
}) {
  const [uploadError, setUploadError] = useState('');

  const handleFile = (file: File | undefined) => {
    setUploadError('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please pick a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 1_200_000) {
      setUploadError('Keep uploaded images under 1.2 MB for browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.onerror = () => setUploadError('Could not read that image file.');
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-1.5">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/src/assets/images/... or https://..."
          className={INPUT_CLS}
        />
        <label className={`${SECONDARY_BTN_CLS} py-2`}>
          <Upload className="w-3.5 h-3.5" />
          Upload
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
      </div>
      {uploadError && (
        <p className="text-xs text-[#DC2626] dark:text-red-400">{uploadError}</p>
      )}
    </div>
  );
}
