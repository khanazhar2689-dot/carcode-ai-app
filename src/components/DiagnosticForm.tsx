import { useEffect, useRef, useState } from 'react';
import {
  Search,
  Car,
  Fuel,
  Languages,
  AlertCircle,
  Camera,
  Mic,
  MicOff,
  X,
} from 'lucide-react';
import type {
  DiagnosticImagePayload,
  DiagnosticRequest,
  FuelType,
  LanguageOption,
} from '../types/diagnostic';
import { POPULAR_INDIAN_BRANDS, QUICK_TEST_EXAMPLES, type SamplePreset } from '../data/presets';
import { compressDiagnosticImage } from '../utils/imageCompress';
import { parseVoiceTranscript } from '../utils/voiceParser';

interface DiagnosticFormProps {
  formData: DiagnosticRequest;
  isLoading: boolean;
  errorMessage: string | null;
  photoPreviewUrl: string | null;
  photoSizeKb: number | null;
  onChange: (updated: DiagnosticRequest) => void;
  onPhotoSelected: (previewUrl: string | null, sizeKb: number | null, payload?: DiagnosticImagePayload) => void;
  onSubmit: (requestToRun?: DiagnosticRequest) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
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
  photoPreviewUrl,
  photoSizeKb,
  onChange,
  onPhotoSelected,
  onSubmit,
}: DiagnosticFormProps) {
  const carInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const preferRecorderRef = useRef(false);
  const latestFormRef = useRef(formData);
  latestFormRef.current = formData;

  const [isListening, setIsListening] = useState(false);
  const [voiceMode, setVoiceMode] = useState<'speech' | 'recorder' | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);

  const cleanupMediaTracks = () => {
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore
      }
      cleanupMediaTracks();
    };
  }, []);

  const handleBrandSelect = (brand: string) => {
    const current = formData.carBrandModel.trim();
    const alreadyStartsWithBrand = current.toLowerCase().startsWith(brand.toLowerCase());
    if (!alreadyStartsWithBrand) {
      onChange({ ...formData, carBrandModel: `${brand} ` });
    }
    carInputRef.current?.focus();
  };

  const handleSampleClick = (preset: SamplePreset) => {
    setVoiceStatus(null);
    setPhotoStatus(null);
    onPhotoSelected(null, null, undefined);
    const nextRequest: DiagnosticRequest = {
      ...preset.request,
      language: formData.language,
      image: undefined,
    };
    onChange(nextRequest);
    onSubmit(nextRequest);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setVoiceStatus(null);
    setPhotoStatus('Compressing photo...');

    try {
      const compressed = await compressDiagnosticImage(file);
      setPhotoStatus(null);
      onPhotoSelected(compressed.previewUrl, compressed.sizeKb, compressed.payload);

      const nextRequest: DiagnosticRequest = {
        ...formData,
        carBrandModel: formData.carBrandModel.trim(),
        image: compressed.payload,
      };
      onChange(nextRequest);
      onSubmit(nextRequest);
    } catch (err: unknown) {
      setPhotoStatus(
        err instanceof Error ? err.message : 'Unable to process this image. Please try another photo.'
      );
    }
  };

  const handleClearPhoto = () => {
    setPhotoStatus(null);
    onPhotoSelected(null, null, undefined);
    onChange({ ...formData, image: undefined });
  };

  const handleTranscriptReady = (transcript: string) => {
    const currentForm = latestFormRef.current;
    const parsed = parseVoiceTranscript(transcript);

    if (!parsed.cleanedTranscript) {
      setVoiceStatus('No speech detected. Tap the mic and speak clearly.');
      return;
    }

    const resolvedCar =
      parsed.detectedCarBrandModel ||
      currentForm.carBrandModel.trim() ||
      'Indian Car';

    if (parsed.obdCode) {
      setVoiceStatus(`Heard "${parsed.cleanedTranscript}" → ${parsed.obdCode}`);
      onPhotoSelected(null, null, undefined);
      const nextRequest: DiagnosticRequest = {
        ...currentForm,
        carBrandModel: resolvedCar,
        obdCode: parsed.obdCode,
        image: undefined,
      };
      onChange(nextRequest);
      onSubmit(nextRequest);
    } else {
      const updatedSymptoms = parsed.cleanedTranscript || currentForm.symptoms;
      onChange({
        ...currentForm,
        carBrandModel: parsed.detectedCarBrandModel || currentForm.carBrandModel,
        symptoms: updatedSymptoms,
      });
      setVoiceStatus(
        `Heard "${parsed.cleanedTranscript}" — Say a 5-character code like "P zero three zero zero" or use Photo Scan.`
      );
    }
  };

  const startMediaRecorderVoice = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setIsListening(false);
      setVoiceMode(null);
      setVoiceStatus(
        'Voice input is not supported in this browser. Try Chrome or Edge, or type / scan a photo.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg',
      ];
      const chosenMime = candidateTypes.find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        cleanupMediaTracks();
        setIsListening(false);
        setVoiceMode(null);

        if (chunks.length === 0) {
          setVoiceStatus('No audio captured. Tap the mic and speak clearly.');
          return;
        }

        const blobMime = recorder.mimeType || chosenMime || 'audio/webm';
        const audioBlob = new Blob(chunks, { type: blobMime });

        if (audioBlob.size < 400) {
          setVoiceStatus('Recording was too short. Tap the mic and speak for 2–3 seconds.');
          return;
        }

        setVoiceStatus('Transcribing voice...');
        try {
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = typeof reader.result === 'string' ? reader.result : '';
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('Failed to read audio recording.'));
            reader.readAsDataURL(audioBlob);
          });

          const response = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              data: base64Data,
              mimeType: blobMime,
              language: latestFormRef.current.language,
            }),
          });

          const result = await response.json();
          if (!response.ok) {
            throw new Error(result?.error || 'Could not transcribe voice recording.');
          }

          handleTranscriptReady(result.transcript || '');
        } catch (err: unknown) {
          setVoiceStatus(
            err instanceof Error
              ? err.message
              : 'Voice transcription failed. Please type the code.'
          );
        }
      };

      recorder.start();
      setIsListening(true);
      setVoiceMode('recorder');
      setVoiceStatus('Recording voice... Speak code (e.g. "P0335") then tap Mic to stop');

      autoStopTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 7000);
    } catch (err: unknown) {
      cleanupMediaTracks();
      setIsListening(false);
      setVoiceMode(null);
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setVoiceStatus(
          'Microphone permission blocked. Allow mic access in your browser address bar, or open the app in a new tab.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setVoiceStatus('No microphone found on this device. Please type the code or scan a photo.');
      } else {
        setVoiceStatus('Unable to access microphone. Please type the code or scan a photo.');
      }
    }
  };

  const handleToggleVoice = () => {
    if (isListening) {
      if (voiceMode === 'recorder' && mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      } else if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition || preferRecorderRef.current) {
      void startMediaRecorderVoice();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = formData.language === 'Hindi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let finalTranscript = '';
      let handledError = false;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceMode('speech');
        setVoiceStatus('Listening... Say a code like "P zero three three five" or "Scorpio P0300"');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = 0; i < event.results.length; i++) {
          const resItem = event.results[i] as ArrayLike<{ transcript: string }> & {
            isFinal?: boolean;
          };
          const chunk = resItem?.[0]?.transcript || '';
          if (resItem?.isFinal) {
            finalTranscript += ` ${chunk}`;
          } else {
            interim += ` ${chunk}`;
          }
        }
        const liveText = (finalTranscript || interim).trim();
        if (liveText) {
          setVoiceStatus(`Heard: "${liveText}"`);
        }
      };

      recognition.onerror = (event) => {
        handledError = true;
        setIsListening(false);
        setVoiceMode(null);

        const code = event.error || '';
        if (
          code === 'network' ||
          code === 'service-not-allowed' ||
          code === 'language-not-supported' ||
          code === 'audio-capture'
        ) {
          preferRecorderRef.current = true;
          void startMediaRecorderVoice();
          return;
        }

        if (code === 'not-allowed') {
          setVoiceStatus(
            'Microphone permission blocked. Allow mic access in your browser address bar, or open the app in a new tab.'
          );
        } else if (code === 'no-speech') {
          setVoiceStatus('No speech heard. Tap the mic and speak clearly.');
        } else {
          preferRecorderRef.current = true;
          void startMediaRecorderVoice();
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setVoiceMode(null);
        if (!handledError) {
          const cleaned = finalTranscript.trim();
          if (cleaned) {
            handleTranscriptReady(cleaned);
          } else {
            setVoiceStatus('No speech heard. Tap the mic and speak clearly.');
          }
        }
      };

      recognition.start();
    } catch {
      preferRecorderRef.current = true;
      void startMediaRecorderVoice();
    }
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
          Type an OBD-II code, speak it in Hinglish/Hindi, or snap a photo of your dashboard warning light or scanner screen.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Car Brand & Model */}
          <div className="md:col-span-5 space-y-2">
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

          {/* OBD-II Error Code + Voice Mic + Photo Scan */}
          <div className="md:col-span-4 space-y-2">
            <label
              htmlFor="obd-code"
              className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-800"
            >
              <span>OBD-II Error Code</span>
              <span className="text-[11px] font-normal text-slate-500">Type, Speak or Photo</span>
            </label>

            <div className="flex items-center gap-2">
              <input
                id="obd-code"
                type="text"
                maxLength={12}
                value={formData.obdCode}
                onChange={(e) =>
                  onChange({ ...formData, obdCode: e.target.value.toUpperCase() })
                }
                placeholder="P0300, P0335, P0135"
                className="w-full min-h-[44px] px-3.5 py-2.5 font-mono text-base font-semibold tracking-wider uppercase text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-xs"
              />

              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={isLoading}
                aria-label={isListening ? 'Stop voice listening' : 'Speak OBD-II code or car name'}
                title={isListening ? 'Stop listening' : 'Voice Search (Hindi / Hinglish)'}
                className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                  isListening
                    ? 'bg-red-50 text-red-600 border-red-300 animate-pulse'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
                }`}
              >
                {isListening ? (
                  <MicOff className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Mic className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="pt-0.5 flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload dashboard warning light or OBD scanner photo"
              />
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[40px] px-3 py-2 inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-amber-50 border border-slate-200 hover:border-amber-400 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Camera className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <span>Scan Photo / Dashboard Light</span>
              </button>
            </div>

            {voiceStatus && (
              <p
                className={`text-xs leading-snug ${
                  isListening ? 'text-red-700 font-medium' : 'text-slate-600'
                }`}
              >
                {voiceStatus}
              </p>
            )}

            {photoStatus && (
              <p className="text-xs text-red-700 font-medium leading-snug">{photoStatus}</p>
            )}

            {photoPreviewUrl && (
              <div className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={photoPreviewUrl}
                    alt="Uploaded dashboard or scanner preview"
                    className="w-11 h-11 rounded-lg object-cover border border-slate-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      Photo attached
                    </p>
                    {photoSizeKb !== null && (
                      <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {photoSizeKb} KB
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  aria-label="Remove uploaded photo"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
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
            Supports BS4, BS6, Petrol, Diesel, CNG, EV/Hybrid OBD-II codes &amp; dashboard warning lights.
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
