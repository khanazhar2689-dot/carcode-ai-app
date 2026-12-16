import { useRef } from 'react';
import { Search, Car, Fuel, Languages, AlertCircle } from 'lucide-react';
import type { DiagnosticRequest, FuelType, LanguageOption } from '../types/diagnostic';
import { POPULAR_INDIAN_BRANDS, QUICK_TEST_EXAMPLES, type SamplePreset } from '../data/presets';

interface DiagnosticFormProps {
  formData: DiagnosticRequest;
  isLoading: boolean;
  errorMessage: string | null;
  onChange: (updated: DiagnosticRequest) => void;
  onSubmit: (requestToRun?: DiagnosticRequest) => void;
}

const FUEL_OPTIONS: FuelType[] = ['Petrol', 'Diesel', 'CNG', 'Electric/Hybrid'];
const LANGUAGE_OPTIONS: LanguageOption[] = [
  'Hinglish (Hindi + English)',
  'English',
  'Hindi',
];

export function DiagnosticForm({
  formData,
  isLoading,
  errorMessage,
  onChange,
  onSubmit,
}: DiagnosticFormProps) {
  const carInputRef = useRef<HTMLInputElement>(null);

  const handleBrandSelect = (brand: string) => {
    const current = formData.carBrandModel.trim();
    const alreadyStartsWithBrand = current.toLowerCase().startsWith(brand.toLowerCase());
    if (!alreadyStartsWithBrand) {
      onChange({ ...formData, carBrandModel: `${brand} ` });
    }
    carInputRef.current?.focus();
  };

  const handleSampleClick = (preset: SamplePreset) => {
    const nextRequest: DiagnosticRequest = {
      ...preset.request,
      language: formData.language,
    };
    onChange(nextRequest);
    onSubmit(nextRequest);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section id="diagnose-section" className="space-y-4">
      <div className="max-w-3xl">
        <p className="text-xs sm:text-sm font-semibold text-blue-700 tracking-wide">
          Smart OBD-II Diagnostic Assistant for India
        </p>
        <h1 className="mt-1 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
          Decode Any Check-Engine Fault in Seconds
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Enter your car model and OBD-II scanner code for plain-language explanations, INR repair estimates, and workshop-ready troubleshooting.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Car Brand & Model */}
          <div className="md:col-span-6 space-y-2">
            <label
              htmlFor="car-brand-model"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Car className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Car Brand &amp; Model</span>
            </label>
            <input
              ref={carInputRef}
              id="car-brand-model"
              type="text"
              required
              value={formData.carBrandModel}
              onChange={(e) => onChange({ ...formData, carBrandModel: e.target.value })}
              placeholder="e.g. Maruti Suzuki Swift, Mahindra Scorpio N"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm sm:text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5" aria-label="Popular Indian car brands">
              {POPULAR_INDIAN_BRANDS.map((brand) => {
                const isSelected = formData.carBrandModel
                  .toLowerCase()
                  .includes(brand.toLowerCase());
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => handleBrandSelect(brand)}
                    className={`px-2.5 py-1 min-h-[32px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-100'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fuel Type */}
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="fuel-type"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Fuel className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Fuel Type</span>
            </label>
            <select
              id="fuel-type"
              value={formData.fuelType}
              onChange={(e) => onChange({ ...formData, fuelType: e.target.value as FuelType })}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm sm:text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors cursor-pointer"
            >
              {FUEL_OPTIONS.map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuel}
                </option>
              ))}
            </select>
          </div>

          {/* OBD-II Error Code */}
          <div className="md:col-span-3 space-y-2">
            <label
              htmlFor="obd-code"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <span>OBD-II Error Code</span>
            </label>
            <input
              id="obd-code"
              type="text"
              required
              maxLength={12}
              value={formData.obdCode}
              onChange={(e) =>
                onChange({ ...formData, obdCode: e.target.value.toUpperCase() })
              }
              placeholder="P0300, P0335, P0135, P0420"
              className="w-full min-h-[44px] px-3.5 py-2.5 font-mono text-base font-semibold tracking-wider uppercase text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-start">
          {/* Symptoms / Additional Details */}
          <div className="md:col-span-7 space-y-2">
            <label
              htmlFor="symptoms"
              className="text-sm font-semibold text-slate-800 block"
            >
              Symptoms / Additional Details{' '}
              <span className="font-normal text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="symptoms"
              rows={2}
              value={formData.symptoms || ''}
              onChange={(e) => onChange({ ...formData, symptoms: e.target.value })}
              placeholder="Check engine light on, car vibrating at idle, hard starting after minor impact"
              className="w-full px-3.5 py-2.5 text-sm sm:text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors resize-y"
            />
          </div>

          {/* Preferred Language */}
          <div className="md:col-span-5 space-y-2">
            <label
              htmlFor="preferred-language"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"
            >
              <Languages className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Preferred Language</span>
            </label>
            <select
              id="preferred-language"
              value={formData.language}
              onChange={(e) =>
                onChange({ ...formData, language: e.target.value as LanguageOption })
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm sm:text-base font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {LANGUAGE_OPTIONS.map((lang) => {
                const active = formData.language === lang;
                const shortLabel = lang.startsWith('Hinglish') ? 'Hinglish' : lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onChange({ ...formData, language: lang })}
                    className={`px-3 py-1 min-h-[32px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            Supports BS4, BS6, Petrol, Diesel, CNG &amp; EV/Hybrid OBD-II fault codes.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-amber-200 disabled:cursor-not-allowed rounded-xl shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>{isLoading ? 'Diagnosing...' : 'Diagnose Error Code'}</span>
          </button>
        </div>
      </form>

      {/* Quick Test Examples */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 px-1">
        <span className="text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0">
          Quick Test Examples:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_TEST_EXAMPLES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isLoading}
              onClick={() => handleSampleClick(preset)}
              className="min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-amber-500 hover:bg-amber-50/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
