// Start with: SCAN_TOKEN=<your own secret> node main.ts
// With CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN set it uses Workers AI, otherwise the local Ollama.
import { askOllama, cloudflareAsk, type Ask } from './providers.ts';
import { createScanServer } from './scan.ts';

const { SCAN_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: apiToken } = process.env;
if (!token) {
  console.error('Set SCAN_TOKEN to a secret of your choice.');
  process.exit(1);
}
const model = process.env.CLOUDFLARE_MODEL ?? '@cf/qwen/qwen3.8-27b';
const ask: Ask = accountId && apiToken ? cloudflareAsk({ accountId, apiToken, model }) : askOllama;
const port = Number(process.env.PORT ?? 8787);
createScanServer({ token, ask }).listen(port, '0.0.0.0', () =>
  console.log(`Scan server on port ${port} using ${ask === askOllama ? 'Ollama' : model}`),
);
