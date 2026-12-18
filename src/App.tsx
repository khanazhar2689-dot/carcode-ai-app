import { useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { DiagnosticForm } from './components/DiagnosticForm';
import { ScannerLoader } from './components/ScannerLoader';
import { DiagnosticReportCard } from './components/DiagnosticReportCard';
import { RecentHistory } from './components/RecentHistory';
import { CommonCodesCard } from './components/CommonCodesCard';
import { EmptyDiagnosticState } from './components/EmptyDiagnosticState';
import { PopularCodesSection } from './components/PopularCodesSection';
import { POPULAR_INDIAN_OBD_CODES, type PopularIndianCode } from './data/presets';
import { syncCodeQueryParam, updateSeoForCode } from './utils/seo';
import type {
  DiagnosticImagePayload,
  DiagnosticReport,
  DiagnosticRequest,
} from './types/diagnostic';

const HISTORY_STORAGE_KEY = 'carcode_ai_history_v1';
const MAX_HISTORY_ITEMS = 5;

const INITIAL_FORM_DATA: DiagnosticRequest = {
  carBrandModel: '',
  fuelType: 'Petrol',
  obdCode: '',
  symptoms: '',
  language: 'Hinglish (Hindi + English)',
};

const OBD_CODE_REGEX = /^[PCBU][0-9A-F]{4}$/i;

function loadSavedHistory(): DiagnosticReport[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is DiagnosticReport =>
          item?.isKnownCode !== false &&
          (Boolean(item?.obdCode && OBD_CODE_REGEX.test(item.obdCode)) ||
            Boolean(item?.detectedSymbol))
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

export default function App() {
  const [formData, setFormData] = useState<DiagnosticRequest>(INITIAL_FORM_DATA);
  const [activeReport, setActiveReport] = useState<DiagnosticReport | null>(null);
  const [history, setHistory] = useState<DiagnosticReport[]>(() => loadSavedHistory());
  const [isLoading, setIsLoading] = useState(false);
  const [isPhotoScanning, setIsPhotoScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoSizeKb, setPhotoSizeKb] = useState<number | null>(null);

  const resultsAnchorRef = useRef<HTMLDivElement>(null);
  const initialUrlScanDone = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const handlePhotoSelected = (
    previewUrl: string | null,
    sizeKb: number | null,
    payload?: DiagnosticImagePayload
  ) => {
    setPhotoPreviewUrl(previewUrl);
    setPhotoSizeKb(sizeKb);
    if (!payload) {
      setIsPhotoScanning(false);
    }
  };

  const handleDiagnose = async (overrideRequest?: DiagnosticRequest) => {
    const payload = overrideRequest ?? formData;
    const normalizedCode = payload.obdCode.trim().toUpperCase();
    const normalizedCar = payload.carBrandModel.trim();
    const hasImage = Boolean(payload.image && payload.image.data);

    // Always clear any previously displayed report on a new submit / validation error
    setActiveReport(null);

    if (!hasImage) {
      if (!normalizedCar) {
        setErrorMessage('Please enter your Car Brand & Model before diagnosing.');
        return;
      }
      if (!OBD_CODE_REGEX.test(normalizedCode)) {
        setErrorMessage(
          'Invalid OBD-II Code! Please enter a valid 5-character code starting with P, C, B, or U (e.g., P0300, P0135).'
        );
        return;
      }
    } else if (normalizedCode && !OBD_CODE_REGEX.test(normalizedCode)) {
      setErrorMessage(
        'Invalid OBD-II Code! Please enter a valid 5-character code starting with P, C, B, or U (e.g., P0300, P0135).'
      );
      return;
    }

    if (normalizedCode && OBD_CODE_REGEX.test(normalizedCode)) {
      const matchedPopular = POPULAR_INDIAN_OBD_CODES.find(
        (item) => item.code === normalizedCode
      );
      syncCodeQueryParam(normalizedCode);
      updateSeoForCode(normalizedCode, matchedPopular?.title, normalizedCar);
    }

    setErrorMessage(null);
    setIsPhotoScanning(hasImage);
    setIsLoading(true);

    // Smoothly scroll results area into view on mobile/smaller viewports
    setTimeout(() => {
      resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          carBrandModel: normalizedCar,
          obdCode: normalizedCode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to analyze OBD-II code right now.');
      }

      const report = data as DiagnosticReport;
      setActiveReport(report);

      // Auto-fill detected code or warning symbol back into the UI when coming from Photo Scan
      if (report.scanSource === 'photo' && report.isKnownCode !== false) {
        setFormData((prev) => ({
          ...prev,
          obdCode: report.obdCode || prev.obdCode,
          symptoms:
            !report.obdCode && report.detectedSymbol && !prev.symptoms
              ? report.detectedSymbol
              : prev.symptoms,
        }));
      }

      if (report.isKnownCode !== false) {
        if (report.obdCode && OBD_CODE_REGEX.test(report.obdCode)) {
          syncCodeQueryParam(report.obdCode);
          const cleanTitle = report.officialCodeTitle.replace(
            /^[PCBU][0-9A-F]{4}\s*[-—:]?\s*/i,
            ''
          );
          updateSeoForCode(report.obdCode, cleanTitle, report.carBrandModel);
        }

        setHistory((prev) => {
          const filtered = prev.filter(
            (item) =>
              !(
                item.obdCode === report.obdCode &&
                item.detectedSymbol === report.detectedSymbol &&
                item.carBrandModel.toLowerCase() === report.carBrandModel.toLowerCase() &&
                item.fuelType === report.fuelType &&
                item.language === report.language
              )
          );
          return [report, ...filtered].slice(0, MAX_HISTORY_ITEMS);
        });
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Network error while connecting to diagnostic server.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
      setIsPhotoScanning(false);
    }
  };

  useEffect(() => {
    if (initialUrlScanDone.current) return;
    initialUrlScanDone.current = true;

    const params = new URLSearchParams(window.location.search);
    const codeParam = (params.get('code') || '').trim().toUpperCase();
    if (!codeParam || !OBD_CODE_REGEX.test(codeParam)) {
      return;
    }

    const matched = POPULAR_INDIAN_OBD_CODES.find((item) => item.code === codeParam);
    const urlRequest: DiagnosticRequest = {
      carBrandModel: matched?.defaultCar || 'Maruti Suzuki / Indian Car',
      fuelType: matched?.defaultFuel || 'Petrol',
      obdCode: codeParam,
      symptoms: '',
      language: 'Hinglish (Hindi + English)',
    };

    setFormData(urlRequest);
    updateSeoForCode(codeParam, matched?.title, urlRequest.carBrandModel);
    void handleDiagnose(urlRequest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectHistory = (report: DiagnosticReport) => {
    setErrorMessage(null);
    setPhotoPreviewUrl(null);
    setPhotoSizeKb(null);
    setActiveReport(report);
    setFormData({
      carBrandModel: report.carBrandModel,
      fuelType: report.fuelType,
      obdCode: report.obdCode,
      symptoms: report.symptoms || report.detectedSymbol || '',
      language: report.language,
    });
    if (report.obdCode && OBD_CODE_REGEX.test(report.obdCode)) {
      syncCodeQueryParam(report.obdCode);
      const cleanTitle = report.officialCodeTitle.replace(
        /^[PCBU][0-9A-F]{4}\s*[-—:]?\s*/i,
        ''
      );
      updateSeoForCode(report.obdCode, cleanTitle, report.carBrandModel);
    }
    resultsAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handlePickCommonCode = (code: string) => {
    setFormData((prev) => ({ ...prev, obdCode: code, image: undefined }));
    setPhotoPreviewUrl(null);
    setPhotoSizeKb(null);
    setErrorMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPopularCode = (item: PopularIndianCode) => {
    const useExistingCar = formData.carBrandModel.trim().length > 0;
    const nextRequest: DiagnosticRequest = {
      carBrandModel: useExistingCar ? formData.carBrandModel.trim() : item.defaultCar,
      fuelType: useExistingCar ? formData.fuelType : item.defaultFuel,
      obdCode: item.code,
      symptoms: useExistingCar ? formData.symptoms : '',
      language: formData.language,
      image: undefined,
    };

    setPhotoPreviewUrl(null);
    setPhotoSizeKb(null);
    setFormData(nextRequest);
    syncCodeQueryParam(item.code);
    updateSeoForCode(item.code, item.title, nextRequest.carBrandModel);
    void handleDiagnose(nextRequest);
  };

  const handleResetForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setActiveReport(null);
    setErrorMessage(null);
    setPhotoPreviewUrl(null);
    setPhotoSizeKb(null);
    setIsPhotoScanning(false);
    syncCodeQueryParam(undefined);
    updateSeoForCode(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onResetForm={handleResetForm} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        <DiagnosticForm
          formData={formData}
          isLoading={isLoading}
          errorMessage={errorMessage}
          photoPreviewUrl={photoPreviewUrl}
          photoSizeKb={photoSizeKb}
          onChange={setFormData}
          onPhotoSelected={handlePhotoSelected}
          onSubmit={handleDiagnose}
        />

        <div
          ref={resultsAnchorRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-8">
            {isLoading ? (
              <ScannerLoader
                carBrandModel={formData.carBrandModel || 'Indian Vehicle'}
                obdCode={formData.obdCode.toUpperCase()}
                isPhotoScan={isPhotoScanning}
              />
            ) : activeReport ? (
              <DiagnosticReportCard report={activeReport} />
            ) : (
              <EmptyDiagnosticState />
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <RecentHistory
              history={history}
              activeReportId={activeReport?.id}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
            <CommonCodesCard onPickCode={handlePickCommonCode} />
          </div>
        </div>

        <PopularCodesSection
          activeCode={activeReport?.obdCode || formData.obdCode}
          onSelectCode={handleSelectPopularCode}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span className="text-xs font-semibold text-slate-700">CarCode AI</span>
          <p className="text-xs text-slate-500">
            AI-generated guidance for informational purposes. Always verify with a certified automotive scanner and mechanic.
          </p>
        </div>
      </footer>
    </div>
  );
}
