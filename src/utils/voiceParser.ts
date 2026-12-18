export interface VoiceParseResult {
  obdCode: string | null;
  detectedCarBrandModel: string | null;
  cleanedTranscript: string;
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const SPOKEN_TOKEN_MAP: Record<string, string> = {
  // Prefix letters
  p: 'P',
  pee: 'P',
  pea: 'P',
  पी: 'P',
  c: 'C',
  see: 'C',
  sea: 'C',
  सी: 'C',
  b: 'B',
  bee: 'B',
  be: 'B',
  बी: 'B',
  u: 'U',
  you: 'U',
  यू: 'U',
  // Hex letters
  a: 'A',
  ay: 'A',
  eh: 'A',
  d: 'D',
  dee: 'D',
  e: 'E',
  ee: 'E',
  f: 'F',
  ef: 'F',
  // Digits (English + Hindi)
  zero: '0',
  oh: '0',
  o: '0',
  nil: '0',
  shunya: '0',
  जीरो: '0',
  शून्य: '0',
  one: '1',
  won: '1',
  ek: '1',
  एक: '1',
  two: '2',
  to: '2',
  too: '2',
  do: '2',
  दो: '2',
  three: '3',
  tree: '3',
  teen: '3',
  तीन: '3',
  four: '4',
  for: '4',
  fore: '4',
  char: '4',
  चार: '4',
  five: '5',
  paanch: '5',
  panch: '5',
  पांच: '5',
  पाँच: '5',
  six: '6',
  sex: '6',
  chhe: '6',
  che: '6',
  छह: '6',
  छे: '6',
  seven: '7',
  saat: '7',
  सात: '7',
  eight: '8',
  ate: '8',
  aath: '8',
  आठ: '8',
  nine: '9',
  nau: '9',
  नौ: '9',
};

const KNOWN_CAR_PHRASES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(maruti\s+suzuki\s+swift|maruti\s+swift|swift)\b/i, label: 'Maruti Suzuki Swift' },
  { pattern: /\b(maruti\s+suzuki\s+baleno|maruti\s+baleno|baleno)\b/i, label: 'Maruti Suzuki Baleno' },
  { pattern: /\b(maruti\s+suzuki\s+brezza|maruti\s+brezza|brezza)\b/i, label: 'Maruti Suzuki Brezza' },
  { pattern: /\b(maruti\s+suzuki\s+dzire|maruti\s+dzire|dzire)\b/i, label: 'Maruti Suzuki Dzire' },
  { pattern: /\b(maruti\s+suzuki\s+wagon\s*r|wagon\s*r)\b/i, label: 'Maruti Suzuki WagonR' },
  { pattern: /\b(maruti\s+suzuki\s+ertiga|ertiga)\b/i, label: 'Maruti Suzuki Ertiga' },
  { pattern: /\b(maruti\s+suzuki\s+alto|alto)\b/i, label: 'Maruti Suzuki Alto' },
  { pattern: /\b(maruti\s+suzuki|maruti|suzuki)\b/i, label: 'Maruti Suzuki' },
  { pattern: /\b(mahindra\s+scorpio\s*n|scorpio\s*n)\b/i, label: 'Mahindra Scorpio N' },
  { pattern: /\b(mahindra\s+scorpio|scorpio)\b/i, label: 'Mahindra Scorpio' },
  { pattern: /\b(mahindra\s+xuv\s*700|xuv\s*700)\b/i, label: 'Mahindra XUV700' },
  { pattern: /\b(mahindra\s+xuv\s*300|xuv\s*300)\b/i, label: 'Mahindra XUV300' },
  { pattern: /\b(mahindra\s+thar|thar)\b/i, label: 'Mahindra Thar' },
  { pattern: /\b(mahindra\s+bolero|bolero)\b/i, label: 'Mahindra Bolero' },
  { pattern: /\bmahindra\b/i, label: 'Mahindra' },
  { pattern: /\b(tata\s+nexon|nexon)\b/i, label: 'Tata Nexon' },
  { pattern: /\b(tata\s+punch|punch)\b/i, label: 'Tata Punch' },
  { pattern: /\b(tata\s+harrier|harrier)\b/i, label: 'Tata Harrier' },
  { pattern: /\b(tata\s+tiago|tiago)\b/i, label: 'Tata Tiago' },
  { pattern: /\b(tata\s+altroz|altroz)\b/i, label: 'Tata Altroz' },
  { pattern: /\btata\b/i, label: 'Tata' },
  { pattern: /\b(hyundai\s+creta|creta)\b/i, label: 'Hyundai Creta' },
  { pattern: /\b(hyundai\s+i20|i20)\b/i, label: 'Hyundai i20' },
  { pattern: /\b(hyundai\s+verna|verna)\b/i, label: 'Hyundai Verna' },
  { pattern: /\b(hyundai\s+venue|venue)\b/i, label: 'Hyundai Venue' },
  { pattern: /\b(hyundai\s+grand\s+i10|grand\s+i10|i10)\b/i, label: 'Hyundai Grand i10' },
  { pattern: /\bhyundai\b/i, label: 'Hyundai' },
  { pattern: /\b(honda\s+wr-?v|wr-?v)\b/i, label: 'Honda WR-V' },
  { pattern: /\b(honda\s+city|city)\b/i, label: 'Honda City' },
  { pattern: /\b(honda\s+amaze|amaze)\b/i, label: 'Honda Amaze' },
  { pattern: /\bhonda\b/i, label: 'Honda' },
  { pattern: /\b(toyota\s+innova|innova)\b/i, label: 'Toyota Innova' },
  { pattern: /\b(toyota\s+fortuner|fortuner)\b/i, label: 'Toyota Fortuner' },
  { pattern: /\btoyota\b/i, label: 'Toyota' },
  { pattern: /\b(kia\s+seltos|seltos)\b/i, label: 'Kia Seltos' },
  { pattern: /\b(kia\s+sonet|sonet)\b/i, label: 'Kia Sonet' },
  { pattern: /\bkia\b/i, label: 'Kia' },
];

export function parseVoiceTranscript(rawTranscript: string): VoiceParseResult {
  const cleanedTranscript = rawTranscript.trim();

  // Normalize Devanagari digits to ASCII first
  let normalized = cleanedTranscript.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);

  // Detect car brand / model if spoken
  let detectedCarBrandModel: string | null = null;
  for (const entry of KNOWN_CAR_PHRASES) {
    if (entry.pattern.test(normalized)) {
      detectedCarBrandModel = entry.label;
      break;
    }
  }

  // Handle "double X" / "triple X" patterns before tokenization
  normalized = normalized
    .replace(/\bdouble\s+(zero|oh|o|one|two|three|four|five|six|seven|eight|nine|\d)\b/gi, '$1 $1')
    .replace(/\btriple\s+(zero|oh|o|one|two|three|four|five|six|seven|eight|nine|\d)\b/gi, '$1 $1 $1');

  // Direct match for already-joined code like "P0300" or "P 0300" or "P-0335"
  const directMatch = normalized.match(/\b([PCBU])\s*[-–—]?\s*([0-9A-F]{4})\b/i);
  if (directMatch) {
    return {
      obdCode: `${directMatch[1].toUpperCase()}${directMatch[2].toUpperCase()}`,
      detectedCarBrandModel,
      cleanedTranscript,
    };
  }

  // Tokenize and map spoken letters/digits into a continuous alphanumeric sequence
  const tokens = normalized
    .replace(/[-–—.,!?/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const mappedStream = tokens
    .map((tok) => {
      const lower = tok.toLowerCase();
      if (SPOKEN_TOKEN_MAP[lower]) return SPOKEN_TOKEN_MAP[lower];
      if (/^[PCBU0-9A-F]+$/i.test(tok)) return tok.toUpperCase();
      return '';
    })
    .join('');

  const streamMatch = mappedStream.match(/([PCBU][0-9A-F]{4})/);

  return {
    obdCode: streamMatch ? streamMatch[1] : null,
    detectedCarBrandModel,
    cleanedTranscript,
  };
}
