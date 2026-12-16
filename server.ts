import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type { DiagnosticRequest, DiagnosticReport } from './src/types/diagnostic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const OBD_CODE_REGEX = /^[PCBU][0-9A-F]{4}$/i;

const diagnosticReportSchema = {
  type: 'object',
  properties: {
    isKnownCode: {
      type: 'boolean',
      description: 'True ONLY if this exact OBD-II code exists in standard SAE/ISO or genuine manufacturer-specific OBD-II diagnostic databases. False if the code is unrecognized, unassigned, or non-existent (e.g. P9999).',
    },
    systemCategory: {
      type: 'string',
      description: 'Short 2-3 word automotive subsystem name, e.g. Engine & Ignition, Emissions & O2, Crankshaft Sensor, Fuel System.',
    },
    officialCodeTitle: {
      type: 'string',
      description: 'Official OBD-II fault code and standard technical name, e.g. "P0300 - Random/Multiple Cylinder Misfire Detected".',
    },
    simpleMeaning: {
      type: 'string',
      description: 'Exactly 2 clear, plain, non-technical sentences explaining what this fault means for the car in the requested language.',
    },
    severity: {
      type: 'string',
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      description: 'LOW if safe to drive and schedule checkup soon; MEDIUM if drive carefully and inspect within 1-2 days; HIGH if stop driving immediately to avoid engine or safety damage.',
    },
    severityGuidance: {
      type: 'string',
      description: 'Clear 1-sentence driving safety guidance matching the severity level in the requested language.',
    },
    probableCauses: {
      type: 'array',
      description: '3 to 5 probable causes ranked strictly from most common to least common in Indian vehicles and driving conditions.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          likelihood: { type: 'string', enum: ['Most Common', 'Common', 'Possible'] },
        },
        required: ['title', 'detail', 'likelihood'],
      },
    },
    estimatedCostInr: {
      type: 'object',
      properties: {
        summaryRange: {
          type: 'string',
          description: 'Overall realistic repair cost range in India using ₹ symbol, e.g. "₹600 - ₹6,500".',
        },
        items: {
          type: 'array',
          description: '2 to 4 tiered cost scenarios from minor cleaning/wiring fix to full OEM part replacement.',
          items: {
            type: 'object',
            properties: {
              repairType: { type: 'string' },
              costInr: { type: 'string' },
              notes: { type: 'string' },
            },
            required: ['repairType', 'costInr', 'notes'],
          },
        },
      },
      required: ['summaryRange', 'items'],
    },
    troubleshooting: {
      type: 'object',
      properties: {
        diyChecks: {
          type: 'array',
          description: '3 to 4 practical first-level checks the car owner or local mechanic can inspect before replacing expensive parts.',
          items: { type: 'string' },
        },
        whenToVisitWorkshop: {
          type: 'string',
          description: 'Clear guidance on when to visit a professional workshop or authorized service center and what diagnostic test to perform.',
        },
      },
      required: ['diyChecks', 'whenToVisitWorkshop'],
    },
    questionsForMechanic: {
      type: 'array',
      description: '2 to 3 smart questions the car owner should ask their mechanic to avoid unnecessary part replacements or overcharging.',
      items: { type: 'string' },
    },
  },
  required: [
    'isKnownCode',
    'systemCategory',
    'officialCodeTitle',
    'simpleMeaning',
    'severity',
    'severityGuidance',
    'probableCauses',
    'estimatedCostInr',
    'troubleshooting',
    'questionsForMechanic',
  ],
};

function getLanguageInstruction(language: string): string {
  if (language === 'Hindi') {
    return 'Strictly write ALL descriptive fields (simpleMeaning, severityGuidance, probableCauses titles & details, cost notes & repairType, diyChecks, whenToVisitWorkshop, questionsForMechanic) in natural, everyday Hindi using Devanagari script (हिंदी). Keep the official OBD code number and English technical part names in brackets where helpful for mechanics.';
  }
  if (language === 'Hinglish (Hindi + English)') {
    return 'Strictly write ALL descriptive fields (simpleMeaning, severityGuidance, probableCauses titles & details, cost notes & repairType, diyChecks, whenToVisitWorkshop, questionsForMechanic) in natural everyday Hinglish (spoken Hindi written in the English/Roman alphabet mixed with common automotive terms used by Indian car owners and mechanics, e.g., "Sensor ka wiring harness loose ho sakta hai ya coupler mein carbon jam gaya hoga"). Keep ALL English automotive technical terms spelled accurately in standard English (e.g., "coupler", "wiring harness", "solenoid", "throttle body", "injector", "crankshaft sensor", "catalytic converter", "ECU", "fuse", "relay"). Keep officialCodeTitle clear in English with code.';
  }
  return 'Strictly write ALL fields in clear, plain, practical Indian English free of unnecessary jargon.';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/diagnose', async (req, res) => {
    try {
      const body = req.body as Partial<DiagnosticRequest>;
      const carBrandModel = (body.carBrandModel || '').trim();
      const fuelType = body.fuelType || 'Petrol';
      const obdCode = (body.obdCode || '').trim().toUpperCase();
      const symptoms = (body.symptoms || '').trim();
      const language = body.language || 'Hinglish (Hindi + English)';

      if (!carBrandModel) {
        res.status(400).json({ error: 'Please enter your car brand and model (e.g. Maruti Swift, Mahindra Scorpio N).' });
        return;
      }
      if (!OBD_CODE_REGEX.test(obdCode)) {
        res.status(400).json({
          error:
            'Invalid OBD-II Code! Please enter a valid 5-character code starting with P, C, B, or U (e.g., P0300, P0135).',
        });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'Gemini API key is not configured on the server. Check Settings > Secrets.' });
        return;
      }

      const systemInstruction = `You are an experienced Master Automotive Diagnostic Technician specializing in Indian and global vehicles (BS4, BS6 Phase 1 & 2, Maruti Suzuki, Hyundai, Mahindra, Tata, Honda, Toyota, Kia, Skoda, VW, MG).
You advise both car owners and local roadside/independent mechanics in India.
CRITICAL ACCURACY RULES:
1. NEVER guess, substitute, or make up a different OBD code if the user's input is unclear or unrecognized (for example, never treat P9999 as P0010 or any other code).
2. Verify whether the exact code "${obdCode}" genuinely exists in standard SAE J2012 / ISO 15031 OBD-II definitions or known OEM manufacturer-specific diagnostic databases.
3. If the code is valid format-wise (like P9999) but does NOT exist in standard or manufacturer OBD-II databases:
   - Set isKnownCode to false.
   - Set officialCodeTitle to "${obdCode} - Unrecognized OBD-II Code".
   - Set simpleMeaning to "This OBD code was not found in standard diagnostic databases. Please double-check the code on your scanner."
   - Set severity to "MEDIUM", severityGuidance to "Verify the code on your scanner before driving or attempting repairs.", probableCauses to [], estimatedCostInr to { summaryRange: "N/A", items: [] }, troubleshooting to { diyChecks: [], whenToVisitWorkshop: "Re-scan the vehicle with a reliable OBD-II scanner." }, and questionsForMechanic to [].
4. If the code DOES exist, set isKnownCode to true, be accurate, practical, safety-first, and grounded in real Indian workshop conditions (rat-chewed wiring harnesses, dust/water ingress in couplers, E20 petrol/CNG tuning issues, diesel DPF/sensor clogging, aftermarket accessories, realistic FNG vs Authorized Service Center pricing in INR ₹).
${getLanguageInstruction(language)}
Ensure simpleMeaning is strictly 2 clear sentences in plain, non-technical language (when isKnownCode is true).
Rank probableCauses strictly from most common (cheapest/simplest checks first like loose coupler, blown fuse, rat damage, dirty sensor) to least common.`;

      const userPrompt = `Diagnose this vehicle OBD-II fault code:
- Car Brand & Model: ${carBrandModel}
- Fuel Type: ${fuelType}
- OBD-II Error Code: ${obdCode}
- Reported Symptoms / Additional Details: ${symptoms || 'None specified (standard check engine light scan)'}
- Preferred Language: ${language}

Provide a thorough, vehicle-specific and fuel-specific diagnostic report card with realistic Indian INR repair cost estimates.`;

      const callDiagnosticModel = async (modelName: string, useLowThinking: boolean) => {
        return ai.interactions.create({
          model: modelName,
          input: userPrompt,
          system_instruction: systemInstruction,
          ...(useLowThinking ? { generation_config: { thinking_level: 'low' as const } } : {}),
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: diagnosticReportSchema,
          },
        });
      };

      let interaction;
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('PRIMARY_TIMEOUT')), 10000)
        );
        interaction = await Promise.race([
          callDiagnosticModel('gemini-4-hydrogen', true),
          timeoutPromise,
        ]);
      } catch (primaryErr: unknown) {
        const msg = primaryErr instanceof Error ? primaryErr.message : '';
        const shouldFallback =
          msg === 'PRIMARY_TIMEOUT' ||
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('high demand');
        if (!shouldFallback) {
          throw primaryErr;
        }
        interaction = await callDiagnosticModel('gemini-3.5-flash-lite', false);
      }

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The diagnostic engine returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);

      const isKnownCode = Boolean(parsed.isKnownCode);

      const report: DiagnosticReport = {
        id: `${obdCode}-${Date.now()}`,
        timestamp: new Date().toISOString(),
        carBrandModel,
        fuelType,
        obdCode,
        symptoms: symptoms || undefined,
        language,
        isKnownCode,
        systemCategory: parsed.systemCategory || 'Diagnostic Check',
        officialCodeTitle: isKnownCode
          ? parsed.officialCodeTitle
          : `${obdCode} - Unrecognized OBD-II Code`,
        simpleMeaning: isKnownCode
          ? parsed.simpleMeaning
          : 'This OBD code was not found in standard diagnostic databases. Please double-check the code on your scanner.',
        severity: parsed.severity,
        severityGuidance: parsed.severityGuidance,
        probableCauses: isKnownCode ? parsed.probableCauses : [],
        estimatedCostInr: isKnownCode
          ? parsed.estimatedCostInr
          : { summaryRange: 'N/A', items: [] },
        troubleshooting: isKnownCode
          ? parsed.troubleshooting
          : {
              diyChecks: [],
              whenToVisitWorkshop:
                'Re-scan the vehicle with a certified OBD-II scanner to verify the exact fault code.',
            },
        questionsForMechanic: isKnownCode ? parsed.questionsForMechanic : [],
      };

      res.json(report);
    } catch (err: unknown) {
      console.error('Diagnostic API error:', err);
      const message = err instanceof Error ? err.message : 'Failed to analyze OBD code.';
      const status =
        message.includes('API_KEY_INVALID') || message.includes('400')
          ? 400
          : message.includes('PERMISSION_DENIED') || message.includes('403')
            ? 403
            : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
              ? 429
              : 500;
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CarCode AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
