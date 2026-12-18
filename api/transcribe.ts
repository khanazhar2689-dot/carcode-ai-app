import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
]);

const MAX_AUDIO_BASE64_LENGTH = 1_500_000;

export interface TranscribeRequestBody {
  data?: string;
  mimeType?: string;
  language?: string;
}

export async function runTranscribe(
  body: TranscribeRequestBody
): Promise<{ status: number; payload: { transcript: string } | { error: string } }> {
  try {
    const data = (body.data || '').trim();
    const rawMime = (body.mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();

    if (!data) {
      return { status: 400, payload: { error: 'No audio recording received.' } };
    }
    if (data.length > MAX_AUDIO_BASE64_LENGTH) {
      return {
        status: 413,
        payload: { error: 'Audio recording is too long. Please keep voice queries under 10 seconds.' },
      };
    }
    if (!process.env.GEMINI_API_KEY) {
      return {
        status: 500,
        payload: { error: 'Gemini API key is not configured on the server.' },
      };
    }

    const mimeType = ALLOWED_AUDIO_MIMES.has(rawMime) ? rawMime : 'audio/webm';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe this short spoken Indian automotive query accurately. Write spoken letters/numbers and car brand names clearly in English/Roman script (for example, "P zero three three five" or "Mahindra Scorpio P0300"). Return only the transcribed text.',
        },
      ],
      store: false,
    });

    const transcript = interaction.output_text?.trim() || '';
    return { status: 200, payload: { transcript } };
  } catch (err: unknown) {
    console.error('Audio transcription error:', err);
    const message = err instanceof Error ? err.message : 'Failed to transcribe audio.';
    return { status: 500, payload: { error: message } };
  }
}

type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
};

function sendJson(res: VercelResponse, statusCode: number, data: unknown) {
  if (typeof res.status === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes.json === 'function') {
      statusRes.json(data);
      return;
    }
  }
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: VercelRequest): Promise<TranscribeRequestBody> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body || '{}') as TranscribeRequestBody;
    }
    return req.body as TranscribeRequestBody;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as TranscribeRequestBody) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed. Use POST /api/transcribe.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await runTranscribe(body);
    sendJson(res, result.status, result.payload);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid audio request payload.';
    sendJson(res, 400, { error: message });
  }
}
