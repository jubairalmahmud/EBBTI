import { Globe } from 'lucide-react';
import { Language } from '../types';
import { LANGUAGE_LABELS } from '../data/translations';

interface UtilityBarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  trustLine: string;
}

export function UtilityBar({ lang, onChangeLang, trustLine }: UtilityBarProps) {
  return (
    <div className="bg-[#071529] text-slate-200 border-b border-[#14335E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs text-slate-300 tracking-wide truncate">
          {trustLine}
        </p>

        <div className="flex items-center gap-2 shrink-0 overflow-x-auto">
          <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center gap-1 bg-[#0B1F3A] p-0.5 rounded-md border border-[#1B3B6B]"
          >
            {LANGUAGE_LABELS.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-[#091B36]'
                      : 'text-slate-300 hover:text-white hover:bg-[#14335E]'
                  }`}
                >
                  {item.native}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
