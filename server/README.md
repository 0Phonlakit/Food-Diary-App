# Food Scan Server

A small Node server that names the Thai dish in a photo. It is the online half of a personal food diary app:
the app sends a photo, the server asks a vision model and answers with up to three dish names.
Calories and nutrients stay in the app; this repository holds no food data.

It uses [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) (`qwen3.8-27b`) when deployed,
or a local [Ollama](https://ollama.com) (`qwen3.5:2b`) on your own machine. No packages to install.

## What it does

| Area | What you get |
|---|---|
| Scan | `POST /scan` with a base64 JPEG returns up to three names from a fixed list of Thai dishes |
| Access | Every scan needs your own `SCAN_TOKEN` |
| Safety | Names outside the list are dropped, and internal errors are logged without being sent to the caller |
| Limits | Photos up to 4 MB |

In a test on 12 photos, the right dish was in the top three for 10 (Cloudflare) and 8 (local Ollama).

## How to use

```bash
curl -X POST https://<your-service>.onrender.com/scan \
  -H "authorization: Bearer $SCAN_TOKEN" \
  -d "{\"image\": \"$(base64 -i photo.jpg)\"}"
```

```json
{ "names": ["green curry", "red curry", "panang curry"] }
```

| Status | Meaning |
|---|---|
| 200 | Dish names |
| 400 | No image, unreadable JSON or a photo over 4 MB |
| 401 | Wrong token |
| 404 | Anything other than `POST /scan` |
| 502 | The model failed, could not name the dish, or the free quota is used up |

## Deploy on Render (free)

1. In Cloudflare, open **Workers AI > Use REST API**, copy the Account ID and create a Workers AI API token.
2. In Render, choose **New > Web Service**, pick your fork and set Root Directory `server`, Build Command `npm install`, Start Command `npm start`, instance type Free.
3. Add the environment variables below, then deploy.

| Variable | Value |
|---|---|
| `SCAN_TOKEN` | A long secret you make up, for example from `openssl rand -hex 24` |
| `CLOUDFLARE_ACCOUNT_ID` | Your Account ID |
| `CLOUDFLARE_API_TOKEN` | The token from step 1 |
| `CLOUDFLARE_MODEL` | Optional, another vision model |

The free service sleeps after 15 idle minutes and takes about a minute to wake.
Past Cloudflare's free daily allocation, scans fail until 00:00 UTC.

## Run locally

Needs Node 24 and Ollama with the model pulled (`ollama pull qwen3.5:2b-q4_K_M`).

```bash
ollama serve
```

```bash
SCAN_TOKEN=<your secret> npm start
```

The server listens on port 8787. Set `PORT` or `SCAN_MODEL` to change the port or the local model.

## Tests

```bash
npm test
```

The tests use fake model replies, so they need no account, token or Ollama.

## Files

| File | Purpose |
|---|---|
| `main.ts` | Reads the settings and starts the server |
| `scan.ts` | HTTP: access check, input check, replies |
| `providers.ts` | Calls to Ollama and Cloudflare |
| `dishes.ts` | The dish names the model may answer with |
| `tests/` | Tests for the HTTP server and the model calls |
