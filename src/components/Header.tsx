import { useState } from 'react';

interface HeaderProps {
  onResetForm: () => void;
}

const LOGO_SRC = '/assets/aistudio/IMG_20261217_040308_1976c202.jpg';

export function Header({ onResetForm }: HeaderProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        <a
          href="#diagnose-section"
          className="flex items-center gap-2.5 sm:gap-3 text-base sm:text-xl font-bold tracking-tight text-white whitespace-nowrap min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
        >
          {!imgFailed ? (
            <img
              src={LOGO_SRC}
              alt="CarCode AI Logo"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-slate-700/80 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
              <svg
                className="w-5 h-5 text-amber-400 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" />
                <path d="M12 15v6" />
                <path d="M8 21h8" />
                <path d="M7 9h2l1.5-2.5L13 12l1.5-3H17" />
              </svg>
            </div>
          )}
          <span className="truncate">CarCode AI</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a
            href="#diagnose-section"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Diagnose
          </a>
          <a
            href="#report-section"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Report Card
          </a>
          <a
            href="#history-section"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Recent Scans
          </a>
          <a
            href="#common-codes"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Code Guide
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetForm}
            className="px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            New Scan
          </button>
        </div>
      </div>
    </header>
  );
}
