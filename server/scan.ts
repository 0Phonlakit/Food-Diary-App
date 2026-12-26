// The HTTP side: POST /scan takes a food photo and answers with dish names only.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';

import { ScanError, type Ask } from './providers.ts';

const MAX_BODY = 4 * 1024 * 1024;

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error('image too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function reply(res: ServerResponse, status: number, body: object): void {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

async function handle(req: IncomingMessage, res: ServerResponse, token: string, ask: Ask): Promise<void> {
  if (req.method === 'OPTIONS') return reply(res, 204, {});
  if (req.method !== 'POST' || req.url !== '/scan') return reply(res, 404, { error: 'not found' });
  if (req.headers.authorization !== `Bearer ${token}`) return reply(res, 401, { error: 'wrong token' });
  let image: unknown;
  try {
    image = (JSON.parse(await readBody(req)) as { image?: unknown }).image;
  } catch (e) {
    return reply(res, 400, { error: e instanceof Error ? e.message : 'bad request' });
  }
  if (typeof image !== 'string' || !image) return reply(res, 400, { error: 'image is required' });
  reply(res, 200, { names: [...new Set(await ask(image))] });
}

export function createScanServer({ token, ask }: { token: string; ask: Ask }): Server {
  return createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'authorization, content-type');
    handle(req, res, token, ask).catch((e: unknown) => {
      if (!(e instanceof ScanError)) console.error(e);
      reply(res, 502, { error: e instanceof ScanError ? e.message : 'scan failed' });
    });
  });
}
