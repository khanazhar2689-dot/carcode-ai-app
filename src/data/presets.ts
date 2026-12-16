import type { DiagnosticRequest } from '../types/diagnostic';

export const POPULAR_INDIAN_BRANDS = [
  'Maruti Suzuki',
  'Hyundai',
  'Mahindra',
  'Tata',
  'Honda',
  'Toyota',
  'Kia',
] as const;

export interface SamplePreset {
  label: string;
  request: DiagnosticRequest;
}

export const QUICK_TEST_EXAMPLES: SamplePreset[] = [
  {
    label: 'Mahindra Scorpio N - P0335',
    request: {
      carBrandModel: 'Mahindra Scorpio N',
      fuelType: 'Diesel',
      obdCode: 'P0335',
      symptoms: 'Check engine light on, cranking takes long, engine stalls over speed breakers',
      language: 'Hinglish (Hindi + English)',
    },
  },
  {
    label: 'Honda WR-V - P0135',
    request: {
      carBrandModel: 'Honda WR-V',
      fuelType: 'Petrol',
      obdCode: 'P0135',
      symptoms: 'Check engine light on, mileage dropped noticeably during city driving',
      language: 'Hinglish (Hindi + English)',
    },
  },
  {
    label: 'Maruti Swift - P0300',
    request: {
      carBrandModel: 'Maruti Suzuki Swift',
      fuelType: 'CNG',
      obdCode: 'P0300',
      symptoms: 'Car vibrating at idle, engine jerking and pickup loss in CNG mode',
      language: 'Hinglish (Hindi + English)',
    },
  },
];

export const COMMON_OBD_CODES = [
  {
    code: 'P0300',
    title: 'Random / Multiple Cylinder Misfire',
    hint: 'Common in Petrol & CNG cars with worn spark plugs or ignition coils.',
  },
  {
    code: 'P0420',
    title: 'Catalyst System Efficiency Below Threshold',
    hint: 'Frequent in high-mileage city cars due to adulterated fuel or O2 sensor wear.',
  },
  {
    code: 'P0335',
    title: 'Crankshaft Position Sensor Circuit',
    hint: 'Often caused by water splash, dust, or rat-damaged wiring near the lower engine.',
  },
  {
    code: 'P0401',
    title: 'EGR Flow Insufficient Detected',
    hint: 'Very common in Indian BS4/BS6 diesel cars from carbon soot buildup.',
  },
];
