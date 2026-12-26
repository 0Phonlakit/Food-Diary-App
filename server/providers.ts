// The vision models that can name a dish: a local Ollama or Cloudflare Workers AI.
import { DISH_NAMES } from './dishes.ts';

export type Ask = (image: string) => Promise<string[]>;
export type CloudflareConfig = { accountId: string; apiToken: string; model: string };

// Its message is safe to show the caller; any other error stays in the server log.
export class ScanError extends Error {}

type OllamaReply = { message: { content: string } };
type CloudflareReply = { result?: { choices?: { message?: { content?: string | null } }[] } };

const PROMPT = `This is a photo of Thai food. Pick the 3 most likely dishes from this list, best first: ${DISH_NAMES.join('; ')}`;
const SCHEMA = {
  type: 'object',
  required: ['top3'],
  properties: { top3: { type: 'array', minItems: 3, maxItems: 3, items: { type: 'string', enum: DISH_NAMES } } },
};

export const askOllama: Ask = async (image) => {
  const res = await fetch('http://127.0.0.1:11434/api/chat', {
    method: 'POST',
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model: process.env.SCAN_MODEL ?? 'qwen3.5:2b-q4_K_M',
      stream: false,
      think: false,
      options: { temperature: 0, num_ctx: 4096 },
      format: SCHEMA,
      messages: [{ role: 'user', images: [image], content: PROMPT }],
    }),
  });
  if (!res.ok) throw new Error(`Ollama answered ${res.status}: ${await res.text()}`);
  const reply = (await res.json()) as OllamaReply;
  return (JSON.parse(reply.message.content) as { top3: string[] }).top3;
};

const cloudflareBody = (image: string) => ({
  temperature: 0,
  max_completion_tokens: 200,
  chat_template_kwargs: { enable_thinking: false },
  response_format: { type: 'json_schema', json_schema: { name: 'dishes', schema: SCHEMA, strict: true } },
  messages: [
    {
      role: 'user',
      content: [
        { type: 'text', text: `${PROMPT}. Answer only with JSON like {"top3": ["a", "b", "c"]}.` },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } },
      ],
    },
  ],
});

// The model may wrap its JSON in prose, and may invent names outside the list.
function parseNames(content: string): string[] {
  try {
    const parsed = JSON.parse(/\{[\s\S]*\}/.exec(content)?.[0] ?? '') as { top3?: unknown };
    return Array.isArray(parsed.top3) ? parsed.top3.filter((n): n is string => DISH_NAMES.includes(n)) : [];
  } catch (e) {
    if (e instanceof SyntaxError) return [];
    throw e;
  }
}

export function cloudflareAsk({ accountId, apiToken, model }: CloudflareConfig, send: typeof fetch = fetch): Ask {
  return async (image) => {
    const res = await send(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
      method: 'POST',
      signal: AbortSignal.timeout(60_000),
      headers: { authorization: `Bearer ${apiToken}`, 'content-type': 'application/json' },
      body: JSON.stringify(cloudflareBody(image)),
    });
    if (!res.ok) {
      console.error(`Cloudflare answered ${res.status}: ${await res.text()}`);
      throw new ScanError(res.status === 429 ? 'the free AI quota is used up, try again tomorrow' : 'the AI service failed');
    }
    const reply = (await res.json()) as CloudflareReply;
    const names = parseNames(reply.result?.choices?.[0]?.message?.content ?? '');
    if (!names.length) throw new ScanError('the AI could not name this dish');
    return names;
  };
}
