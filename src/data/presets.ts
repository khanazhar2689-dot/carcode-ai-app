import type { DiagnosticRequest, FuelType } from '../types/diagnostic';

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

export interface PopularIndianCode {
  code: string;
  title: string;
  hinglishSummary: string;
  defaultCar: string;
  defaultFuel: FuelType;
}

export const POPULAR_INDIAN_OBD_CODES: PopularIndianCode[] = [
  {
    code: 'P0300',
    title: 'Random Cylinder Misfire',
    hinglishSummary: 'Engine jhatke maarna, pickup kam hona aur idle vibration (Petrol/CNG).',
    defaultCar: 'Maruti Suzuki Swift',
    defaultFuel: 'CNG',
  },
  {
    code: 'P0335',
    title: 'Crankshaft Position Sensor Circuit',
    hinglishSummary: 'Gaadi late start hona ya chalte-chalte band ho jana.',
    defaultCar: 'Mahindra Scorpio N',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0420',
    title: 'Catalytic Converter Efficiency Low',
    hinglishSummary: 'Silencer/catalytic converter clogging ya O2 sensor fault, mileage girna.',
    defaultCar: 'Hyundai i20',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0171',
    title: 'System Too Lean (Bank 1)',
    hinglishSummary: 'Engine mein hawa zyada aur fuel kam jaana, pickup drop.',
    defaultCar: 'Maruti Suzuki Baleno',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0115',
    title: 'Engine Coolant Temp Sensor Circuit',
    hinglishSummary: 'Coolant temperature reading galat dikhana, radiator fan issue.',
    defaultCar: 'Tata Tiago',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0101',
    title: 'Mass Air Flow (MAF) Sensor Range',
    hinglishSummary: 'Air filter dust ya dirty MAF sensor se acceleration heavy lagna.',
    defaultCar: 'Hyundai Creta',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0217',
    title: 'Engine Overheating Condition',
    hinglishSummary: 'Engine zyada garam hona — turant gaadi rok kar coolant check karein.',
    defaultCar: 'Maruti Suzuki WagonR',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0500',
    title: 'Vehicle Speed Sensor Malfunction',
    hinglishSummary: 'Speedometer needle na chalna ya ABS/gear shifting jerk.',
    defaultCar: 'Honda City',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0401',
    title: 'EGR Flow Insufficient Detected',
    hinglishSummary: 'Diesel cars mein EGR valve par carbon soot jamna aur black smoke.',
    defaultCar: 'Tata Nexon',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0135',
    title: 'O2 Sensor Heater Circuit (Bank 1 Sensor 1)',
    hinglishSummary: 'Oxygen sensor heater kaam na karna, cold start aur average girna.',
    defaultCar: 'Honda WR-V',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0301',
    title: 'Cylinder 1 Misfire Detected',
    hinglishSummary: 'Cylinder 1 ke spark plug, ignition coil ya injector mein fault.',
    defaultCar: 'Maruti Suzuki Dzire',
    defaultFuel: 'CNG',
  },
  {
    code: 'P0302',
    title: 'Cylinder 2 Misfire Detected',
    hinglishSummary: 'Cylinder 2 miss hona, engine rough chalna aur Check Engine Light.',
    defaultCar: 'Hyundai Grand i10',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0442',
    title: 'EVAP System Small Leak Detected',
    hinglishSummary: 'Fuel cap loose rehna ya EVAP pipe mein halka petrol vapour leak.',
    defaultCar: 'Kia Seltos',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0700',
    title: 'Transmission Control System Fault',
    hinglishSummary: 'AMT / Automatic gearbox ECU mein warning, gear shift atakna.',
    defaultCar: 'Maruti Suzuki Brezza',
    defaultFuel: 'Petrol',
  },
  {
    code: 'U0100',
    title: 'Lost Communication with ECM/PCM',
    hinglishSummary: 'Weak battery, loose ECU coupler ya wiring harness break.',
    defaultCar: 'Mahindra XUV700',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0087',
    title: 'Fuel Rail / System Pressure Too Low',
    hinglishSummary: 'Diesel pump ya fuel filter jam hone se gaadi race na pakadna.',
    defaultCar: 'Toyota Innova Crysta',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0299',
    title: 'Turbocharger Underboost Condition',
    hinglishSummary: 'Turbo boost kam milna, intercooler hose leak ya vacuum pipe issue.',
    defaultCar: 'Mahindra Thar',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0122',
    title: 'Throttle Position Sensor Low Input',
    hinglishSummary: 'Throttle body carbon ya accelerator pedal sensor wiring issue.',
    defaultCar: 'Maruti Suzuki Alto',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0340',
    title: 'Camshaft Position Sensor Circuit',
    hinglishSummary: 'Cam sensor signal miss hona — starting trouble aur low pickup.',
    defaultCar: 'Hyundai Verna',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0562',
    title: 'System Voltage Low',
    hinglishSummary: 'Kamzor car battery ya alternator charging kam hona.',
    defaultCar: 'Tata Punch',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0606',
    title: 'ECM / PCM Processor Fault',
    hinglishSummary: 'ECU power supply, voltage spike ya ground wiring check zaroori.',
    defaultCar: 'Mahindra Bolero',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0190',
    title: 'Fuel Rail Pressure Sensor Circuit',
    hinglishSummary: 'Fuel rail sensor coupler loose hona ya diesel starting delay.',
    defaultCar: 'Tata Harrier',
    defaultFuel: 'Diesel',
  },
  {
    code: 'P0455',
    title: 'EVAP System Large Leak Detected',
    hinglishSummary: 'Petrol tank cap open/damaged ya canister purge valve kharab.',
    defaultCar: 'Honda Amaze',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0113',
    title: 'Intake Air Temp Sensor High Input',
    hinglishSummary: 'Air filter box ke paas IAT sensor ka coupler nikla ya wire cut.',
    defaultCar: 'Kia Sonet',
    defaultFuel: 'Petrol',
  },
  {
    code: 'P0234',
    title: 'Turbocharger Overboost Condition',
    hinglishSummary: 'Turbo wastegate ya VGT solenoid jam hone se limp mode lagna.',
    defaultCar: 'Toyota Fortuner',
    defaultFuel: 'Diesel',
  },
];
