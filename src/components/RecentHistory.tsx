import { Clock, Trash2, ChevronRight } from 'lucide-react';
import type { DiagnosticReport } from '../types/diagnostic';

interface RecentHistoryProps {
  history: DiagnosticReport[];
  activeReportId?: string;
  onSelect: (report: DiagnosticReport) => void;
  onClear: () => void;
}

function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const SEVERITY_DOT_LABEL: Record<DiagnosticReport['severity'], string> = {
  LOW: '🟢 Low',
  MEDIUM: '🟡 Medium',
  HIGH: '🔴 High',
};

export function RecentHistory({
  history,
  activeReportId,
  onSelect,
  onClear,
}: RecentHistoryProps) {
  return (
    <aside
      id="history-section"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900">Recent Searches</h2>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer min-h-[32px] px-2 rounded-md"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="p-6 text-center space-y-1.5">
          <p className="text-sm font-medium text-slate-700">No recent scans yet</p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Your last 5 diagnosed OBD-II fault codes will be saved here automatically for quick garage reference.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {history.map((item) => {
            const isActive = item.id === activeReportId;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className={`w-full text-left px-5 py-3.5 min-h-[60px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-amber-50/70'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-blue-700 tabular-nums shrink-0">
                        {item.obdCode || 'PHOTO'}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {item.detectedSymbol
                          ? `${item.detectedSymbol} · ${item.carBrandModel}`
                          : item.carBrandModel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span>{item.fuelType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{SEVERITY_DOT_LABEL[item.severity]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatRelativeTime(item.timestamp)}</span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-amber-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
