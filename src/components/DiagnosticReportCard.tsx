import { useState } from 'react';
import {
  Check,
  Copy,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Wrench,
  IndianRupee,
  HelpCircle,
  Building2,
} from 'lucide-react';
import type { DiagnosticReport, SeverityLevel } from '../types/diagnostic';

interface DiagnosticReportCardProps {
  report: DiagnosticReport;
}

const SEVERITY_CONFIG: Record<
  SeverityLevel,
  {
    badgeClasses: string;
    label: string;
    emoji: string;
    Icon: typeof ShieldCheck;
  }
> = {
  LOW: {
    badgeClasses: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    label: 'Low Severity',
    emoji: '🟢',
    Icon: ShieldCheck,
  },
  MEDIUM: {
    badgeClasses: 'bg-amber-50 text-amber-950 border-amber-300',
    label: 'Medium Severity',
    emoji: '🟡',
    Icon: AlertTriangle,
  },
  HIGH: {
    badgeClasses: 'bg-red-50 text-red-900 border-red-300',
    label: 'High / Critical',
    emoji: '🔴',
    Icon: ShieldAlert,
  },
};

function formatWhatsAppText(report: DiagnosticReport): string {
  const sevEmoji = SEVERITY_CONFIG[report.severity].emoji;
  const sevLabel = SEVERITY_CONFIG[report.severity].label;
  const causesText = report.probableCauses
    .map((c, idx) => `${idx + 1}. ${c.title} (${c.likelihood}) — ${c.detail}`)
    .join('\n');
  const costText = report.estimatedCostInr.items
    .map((item) => `• ${item.repairType}: ${item.costInr}`)
    .join('\n');
  const diyText = report.troubleshooting.diyChecks
    .map((step, idx) => `${idx + 1}. ${step}`)
    .join('\n');
  const questionsText = report.questionsForMechanic
    .map((q, idx) => `${idx + 1}. ${q}`)
    .join('\n');

  return [
    `*CarCode AI Diagnostic Report*`,
    `🚗 *Vehicle:* ${report.carBrandModel} (${report.fuelType})`,
    `📟 *OBD Code:* ${report.officialCodeTitle}`,
    ``,
    `${sevEmoji} *Severity:* ${sevLabel}`,
    `${report.severityGuidance}`,
    ``,
    `*Meaning:*`,
    `${report.simpleMeaning}`,
    ``,
    `*Top Probable Causes:*`,
    causesText,
    ``,
    `*Estimated Repair Cost in India:* ${report.estimatedCostInr.summaryRange}`,
    costText,
    ``,
    `*First Checks (DIY / Local Mechanic):*`,
    diyText,
    ``,
    `*Workshop Guidance:* ${report.troubleshooting.whenToVisitWorkshop}`,
    ``,
    `*Questions to Ask Your Mechanic:*`,
    questionsText,
    ``,
    `_Generated via CarCode AI — Verify with a certified scanner & mechanic._`,
  ].join('\n');
}

export function DiagnosticReportCard({ report }: DiagnosticReportCardProps) {
  const [copied, setCopied] = useState(false);

  if (report.isKnownCode === false) {
    return (
      <article
        id="report-section"
        role="alert"
        className="bg-white border border-red-200 rounded-2xl shadow-sm p-5 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
          <span className="font-semibold text-slate-700">{report.carBrandModel}</span>
          <span aria-hidden="true">·</span>
          <span>{report.fuelType}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-bold text-red-700">{report.obdCode}</span>
        </div>

        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-900">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-red-950">
              Unrecognized OBD-II Code ({report.obdCode})
            </h2>
            <p className="text-sm text-red-800 leading-relaxed font-medium">
              {report.simpleMeaning ||
                'This OBD code was not found in standard diagnostic databases. Please double-check the code on your scanner.'}
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Tip: Confirm whether the first character is <span className="font-mono font-semibold">P</span> (Powertrain), <span className="font-mono font-semibold">C</span> (Chassis), <span className="font-mono font-semibold">B</span> (Body), or <span className="font-mono font-semibold">U</span> (Network), and check if any digit like <span className="font-mono font-semibold">0</span> vs <span className="font-mono font-semibold">O</span> or <span className="font-mono font-semibold">8</span> vs <span className="font-mono font-semibold">B</span> was misread on the scanner screen.
        </p>
      </article>
    );
  }

  const sev = SEVERITY_CONFIG[report.severity];
  const SeverityIcon = sev.Icon;
  const validatedCode = /^[PCBU][0-9A-F]{4}$/i.test(report.obdCode)
    ? report.obdCode.toUpperCase()
    : '';
  const cleanTitle = report.officialCodeTitle.replace(
    /^[PCBU][0-9A-F]{4}\s*[-—:]?\s*/i,
    ''
  );

  const handleCopyWhatsApp = async () => {
    const formatted = formatWhatsAppText(report);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <article
      id="report-section"
      className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden divide-y divide-slate-200"
    >
      {/* 1. Code Definition, Severity Badge & WhatsApp Share */}
      <div className="p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <span className="font-semibold text-slate-700">{report.carBrandModel}</span>
              <span aria-hidden="true">·</span>
              <span>{report.fuelType}</span>
              <span aria-hidden="true">·</span>
              <span>{report.systemCategory}</span>
              <span aria-hidden="true">·</span>
              <span>{report.language.startsWith('Hinglish') ? 'Hinglish' : report.language}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {validatedCode && (
                <span className="font-mono text-blue-700 mr-2">{validatedCode}</span>
              )}
              <span>{cleanTitle}</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span className="text-emerald-800">Copied for WhatsApp</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Copy Report for WhatsApp</span>
              </>
            )}
          </button>
        </div>

        {/* Severity Level Badge */}
        <div
          className={`flex items-start sm:items-center gap-3 p-3.5 border rounded-xl ${sev.badgeClasses}`}
        >
          <SeverityIcon className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <div className="text-sm leading-snug">
            <span className="font-bold mr-2">
              {sev.emoji} {sev.label}:
            </span>
            <span className="font-medium">{report.severityGuidance}</span>
          </div>
        </div>

        {/* Simple Meaning */}
        <div className="pt-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Simple Meaning
          </h3>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
            {report.simpleMeaning}
          </p>
        </div>
      </div>

      {/* 2. Top Probable Causes */}
      <div className="p-5 sm:p-7 space-y-4">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          Top Probable Causes (Most to Least Common)
        </h3>
        <ol className="space-y-3.5">
          {report.probableCauses.map((cause, idx) => (
            <li
              key={`${cause.title}-${idx}`}
              className="flex items-start gap-3.5"
            >
              <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 border border-slate-200 rounded-lg w-7 h-7 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                0{idx + 1}
              </span>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-sm sm:text-base font-semibold text-slate-900">
                    {cause.title}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    · {cause.likelihood}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{cause.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* 3. Estimated Repair Cost in India (INR) */}
      <div className="p-5 sm:p-7 space-y-4 bg-slate-50/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Estimated Repair Cost in India (INR)
            </h3>
          </div>
          <span className="font-mono text-base sm:text-lg font-bold text-slate-900 tabular-nums">
            {report.estimatedCostInr.summaryRange}
          </span>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {report.estimatedCostInr.items.map((item, idx) => (
            <div
              key={`${item.repairType}-${idx}`}
              className="p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-slate-900">{item.repairType}</p>
                <p className="text-xs text-slate-600">{item.notes}</p>
              </div>
              <span className="font-mono text-sm font-bold text-blue-700 whitespace-nowrap shrink-0 tabular-nums">
                {item.costInr}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Step-by-Step Troubleshooting (DIY vs. Mechanic) */}
      <div className="p-5 sm:p-7 space-y-4">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          Step-by-Step Troubleshooting (DIY vs. Mechanic)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Wrench className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <span>Basic Checks to Try First</span>
            </div>
            <ul className="space-y-2.5">
              {report.troubleshooting.diyChecks.map((check, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="leading-relaxed">{check}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 h-fit">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Building2 className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              <span>When to Visit a Professional Workshop</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {report.troubleshooting.whenToVisitWorkshop}
            </p>
          </div>
        </div>
      </div>

      {/* 5. Questions to Ask Your Mechanic */}
      <div className="p-5 sm:p-7 space-y-3 bg-amber-50/40">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Smart Questions to Ask Your Mechanic
          </h3>
        </div>
        <p className="text-xs text-slate-600">
          Use these questions at the garage so you only pay for the actual fix and avoid unnecessary part replacements.
        </p>
        <ul className="space-y-2.5 pt-1">
          {report.questionsForMechanic.map((question, idx) => (
            <li
              key={idx}
              className="p-3.5 bg-white border border-amber-200/80 rounded-xl text-sm text-slate-800 font-medium leading-relaxed"
            >
              “{question}”
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
