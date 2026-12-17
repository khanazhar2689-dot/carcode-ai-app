import type { IncomingMessage, ServerResponse } from 'node:http';

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (data: unknown) => void;
};

export default function handler(_req: IncomingMessage, res: VercelResponse) {
  if (typeof res.status === 'function') {
    const statusRes = res.status(200);
    if (typeof statusRes.json === 'function') {
      statusRes.json({ ok: true });
      return;
    }
  }
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true }));
}
