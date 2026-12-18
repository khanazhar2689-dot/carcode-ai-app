import { useEffect, useState } from 'react';
import { Cpu, Camera } from 'lucide-react';

interface ScannerLoaderProps {
  carBrandModel: string;
  obdCode: string;
  isPhotoScan?: boolean;
}

const CODE_SCAN_STEPS = [
  'Scanning ECU database & analyzing fault code...',
  'Cross-checking Indian BS4/BS6 sensor & wiring bulletins...',
  'Estimating local FNG & service center repair costs in INR...',
  'Preparing DIY checks & mechanic questions...',
];

const PHOTO_SCAN_STEPS = [
  'Analyzing dashboard/scanner image...',
  'Identifying warning light symbol or OBD-II scanner code...',
  'Cross-checking Indian BS4/BS6 causes & workshop pricing in INR...',
  'Preparing Hinglish DIY checks & mechanic questions...',
];

export function ScannerLoader({
  carBrandModel,
  obdCode,
  isPhotoScan = false,
}: ScannerLoaderProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const steps = isPhotoScan ? PHOTO_SCAN_STEPS : CODE_SCAN_STEPS;

  useEffect(() => {
    setStepIndex(0);
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % steps.length);
    }, 1500);
    return () => clearInterval(interval);
  }, [isPhotoScan, steps.length]);

  return (
    <div
      aria-live="polite"
      className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
            {isPhotoScan ? (
              <Camera className="w-5 h-5 text-amber-400" aria-hidden="true" />
            ) : (
              <Cpu className="w-5 h-5 text-amber-400" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">
              {isPhotoScan ? 'AI Photo Scan' : 'OBD-II Live Analysis'}
            </p>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              {isPhotoScan ? (
                <span>Analyzing dashboard/scanner image...</span>
              ) : (
                <>
                  Diagnosing{' '}
                  <span className="font-mono text-amber-400">{obdCode || 'FAULT'}</span>
                </>
              )}
            </h2>
          </div>
        </div>
        <span className="text-xs sm:text-sm font-medium text-slate-300 truncate max-w-[160px] sm:max-w-xs">
          {carBrandModel}
        </span>
      </div>

      <div className="space-y-3">
        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-2/5 bg-gradient-to-r from-blue-500 via-amber-400 to-amber-300 rounded-full animate-ecu-sweep" />
        </div>
        <p className="text-sm text-slate-300 font-medium">{steps[stepIndex]}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
        {['Fault Meaning', 'India Cost (INR)', 'DIY & Workshop'].map((label, idx) => (
          <div
            key={label}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800/70 border border-slate-700/80 flex items-center justify-between"
          >
            <span className="text-xs font-medium text-slate-300">{label}</span>
            <span className="font-mono text-xs text-amber-400 tabular-nums">
              {idx <= stepIndex ? 'READY' : 'WAIT'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
