import { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { POPULAR_INDIAN_OBD_CODES, type PopularIndianCode } from '../data/presets';

interface PopularCodesSectionProps {
  activeCode?: string;
  onSelectCode: (item: PopularIndianCode) => void;
}

export function PopularCodesSection({
  activeCode,
  onSelectCode,
}: PopularCodesSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <section
      id="popular-codes-india"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Popular Car Error Codes in India
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Top 25 OBD-II fault codes searched by Indian car owners &amp; mechanics — click any code for Hinglish meaning &amp; INR repair cost.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{isExpanded ? 'Collapse' : 'Show All 25'}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {POPULAR_INDIAN_OBD_CODES.map((item) => {
            const isActive = activeCode?.toUpperCase() === item.code;
            return (
              <a
                key={item.code}
                href={`/?code=${item.code}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCode(item);
                }}
                className={`group block p-3.5 rounded-xl border transition-colors ${
                  isActive
                    ? 'bg-amber-50/70 border-amber-400'
                    : 'bg-slate-50/60 border-slate-200 hover:bg-amber-50/50 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                    {item.code}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {item.hinglishSummary}
                </p>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
