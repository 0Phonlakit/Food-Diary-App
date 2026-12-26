import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, test } from 'node:test';

import { askOllama, cloudflareAsk } from '../providers.ts';
import { createScanServer } from '../scan.ts';

const server = createScanServer({ token: 'test-token', ask: async () => ['green curry', 'green curry', 'tom kha'] });
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/scan`;
after(() => server.close());

const post = (token: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(body) });

test('rejects a wrong token and a missing image', async () => {
  assert.equal((await post('nope', { image: 'aaaa' })).status, 401);
  assert.equal((await post('test-token', {})).status, 400);
});

const cloudflare = (status: number, body: unknown) =>
  cloudflareAsk({ accountId: 'acc', apiToken: 'key', model: '@cf/test/model' }, async () =>
    new Response(JSON.stringify(body), { status }),
  )('aaaa');

const answer = (content: string) => ({ success: true, result: { choices: [{ message: { content } }] } });

test('cloudflare: reads dish names from a reply with prose and drops unknown ones', async () => {
  const names = await cloudflare(200, answer('Sure:\n```json\n{"top3":["tom kha","pizza","green curry"]}\n```'));
  assert.deepEqual(names, ['tom kha', 'green curry']);
});

test('cloudflare: quota, upstream and unreadable replies give a short public message', async () => {
  await assert.rejects(cloudflare(429, { errors: [{ message: 'secret detail' }] }), /quota/);
  await assert.rejects(cloudflare(500, { errors: [{ message: 'secret detail' }] }), { message: 'the AI service failed' });
  await assert.rejects(cloudflare(200, answer('no idea')), /could not name/);
});

test('ollama: sends the photo to the local model and returns its top 3', async (t) => {
  const send = t.mock.method(globalThis, 'fetch', async () =>
    new Response(JSON.stringify({ message: { content: '{"top3":["larb","nam tok","som tam (papaya salad)"]}' } })),
  );
  assert.deepEqual(await askOllama('aaaa'), ['larb', 'nam tok', 'som tam (papaya salad)']);
  const [url, init] = send.mock.calls[0].arguments as [string, RequestInit];
  assert.equal(url, 'http://127.0.0.1:11434/api/chat');
  assert.deepEqual(JSON.parse(String(init.body)).messages[0].images, ['aaaa']);
});

test('hides internal errors from the caller', async () => {
  const failing = createScanServer({ token: 't', ask: async () => Promise.reject(new Error('internal path /x')) });
  await new Promise<void>((resolve) => failing.listen(0, '127.0.0.1', resolve));
  const res = await fetch(`http://127.0.0.1:${(failing.address() as AddressInfo).port}/scan`, {
    method: 'POST',
    headers: { authorization: 'Bearer t' },
    body: JSON.stringify({ image: 'aaaa' }),
  });
  assert.deepEqual([res.status, await res.json()], [502, { error: 'scan failed' }]);
  failing.close();
});

test('returns unique dish names', async () => {
  const res = await post('test-token', { image: 'aaaa' });
  assert.deepEqual(await res.json(), { names: ['green curry', 'tom kha'] });
});
