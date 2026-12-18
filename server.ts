import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runDiagnostic } from './api/diagnose.ts';
import { runTranscribe, type TranscribeRequestBody } from './api/transcribe.ts';
import type { DiagnosticRequest } from './src/types/diagnostic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/diagnose', async (req, res) => {
    const body = (req.body || {}) as Partial<DiagnosticRequest>;
    const result = await runDiagnostic(body);
    res.status(result.status).json(result.payload);
  });

  app.post('/api/transcribe', async (req, res) => {
    const body = (req.body || {}) as TranscribeRequestBody;
    const result = await runTranscribe(body);
    res.status(result.status).json(result.payload);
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
