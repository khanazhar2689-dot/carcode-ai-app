export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric/Hybrid';

export type LanguageOption = 'Hinglish (Hindi + English)' | 'English' | 'Hindi';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface DiagnosticImagePayload {
  data: string;
  mimeType: string;
}

export interface DiagnosticRequest {
  carBrandModel: string;
  fuelType: FuelType;
  obdCode: string;
  symptoms?: string;
  language: LanguageOption;
  image?: DiagnosticImagePayload;
}

export interface ProbableCause {
  title: string;
  detail: string;
  likelihood: 'Most Common' | 'Common' | 'Possible';
}

export interface CostEstimateItem {
  repairType: string;
  costInr: string;
  notes: string;
}

export interface DiagnosticReport {
  id: string;
  timestamp: string;
  carBrandModel: string;
  fuelType: FuelType;
  obdCode: string;
  detectedSymbol?: string;
  scanSource?: 'text' | 'photo' | 'voice';
  symptoms?: string;
  language: LanguageOption;
  isKnownCode: boolean;
  systemCategory: string;
  officialCodeTitle: string;
  simpleMeaning: string;
  severity: SeverityLevel;
  severityGuidance: string;
  probableCauses: ProbableCause[];
  estimatedCostInr: {
    summaryRange: string;
    items: CostEstimateItem[];
  };
  troubleshooting: {
    diyChecks: string[];
    whenToVisitWorkshop: string;
  };
  questionsForMechanic: string[];
}
