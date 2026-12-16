import { ArrowUpRight } from 'lucide-react';
import { COMMON_OBD_CODES } from '../data/presets';

interface CommonCodesCardProps {
  onPickCode: (code: string) => void;
}

export function CommonCodesCard({ onPickCode }: CommonCodesCardProps) {
  return (
    <section
      id="common-codes"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200">
        <h2 className="text-sm font-bold text-slate-900">Common Indian OBD-II Codes</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tap any code to fill the diagnostic scanner
        </p>
      </div>
      <div className="divide-y divide-slate-100">
        {COMMON_OBD_CODES.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => onPickCode(item.code)}
            className="w-full text-left px-5 py-3.5 hover:bg-amber-50/50 transition-colors group cursor-pointer space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-sm font-bold text-blue-700 tabular-nums shrink-0">
                  {item.code}
                </span>
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {item.title}
                </span>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0 transition-colors"
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.hint}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
