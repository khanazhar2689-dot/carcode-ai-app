import { Gauge, IndianRupee, Wrench, MessageSquare } from 'lucide-react';

const REPORT_PILLARS = [
  {
    icon: Gauge,
    title: 'Plain-Language Meaning & Severity',
    description:
      'Clear 2-sentence explanation in Hinglish, Hindi, or English with a colour-coded safety rating so you know if it is safe to drive.',
  },
  {
    icon: IndianRupee,
    title: 'Realistic India Repair Costs (₹)',
    description:
      'Estimated INR cost ranges comparing simple sensor cleaning or wiring repairs against full OEM part replacement.',
  },
  {
    icon: Wrench,
    title: 'DIY Checks vs. Workshop Action',
    description:
      'Practical first-step checks like fuses, rat-chewed wires, or loose couplers before paying for expensive parts.',
  },
  {
    icon: MessageSquare,
    title: 'Smart Questions for Your Mechanic',
    description:
      '2–3 workshop-tested questions you can ask so you avoid unnecessary replacements and inflated bills.',
  },
];

export function EmptyDiagnosticState() {
  return (
    <section
      id="report-section"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="space-y-1.5 max-w-2xl">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          What Your Diagnostic Report Includes
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Fill in your vehicle details above or tap one of the 1-click sample scans to generate a complete report card tailored to Indian cars and fuel types.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {REPORT_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{pillar.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
