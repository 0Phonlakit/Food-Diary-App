# Food Diary App

A Thai food and health diary built with Expo (Android, iOS, web preview). The diary stays on the device.

> **The food values in this repository are invented (mock data).** They exist so the app can be built and tried. Do not use them for any diet or health decision. See [Using real food data](#using-real-food-data).

## What it does

| Area | What you get |
|---|---|
| Diary | Calories, protein, carbohydrate, fat, saturated fat, sugar, fiber, sodium and cholesterol per day |
| Adding food | Search, several items typed in one sentence, barcode, or a photo |
| Targets | BMR and TDEE from your profile |
| Coach | Rule-based tips |

## What you need

| For | You need |
|---|---|
| Trying the app | Node 24 and the Expo Go app on your phone |
| Building an APK | A free [Expo](https://expo.dev) account |
| Photo scanning online | Free [Render](https://render.com), [Cloudflare](https://dash.cloudflare.com) and GitHub accounts |
| Photo scanning on your computer | [Ollama](https://ollama.com) |

Photo scanning is optional. Everything else works without a server.

## Walkthrough

### 1. Run the app

```bash
git clone https://github.com/0Phonlakit/Food-Diary-App.git
cd Food-Diary-App
npm install
npx expo start
```

Scan the QR code with Expo Go, with the phone and computer on the same Wi-Fi.

### 2. Build the scan server yourself

The server takes a photo and answers with up to three dish names. Nutrient values are calculated in the app. Its API is described in [server/README.md](server/README.md).

Make up a secret first. The same value goes into the server and into the app:

```bash
openssl rand -hex 24
```

**Option A: online (Render and Cloudflare Workers AI, free plans)**

1. Fork this repository to your GitHub account.
2. In Cloudflare, open **Workers AI > Use REST API**. Copy the Account ID and create a Workers AI API token.
3. In Render, choose **New > Web Service**, connect your fork and set:

| Setting | Value |
|---|---|
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

4. Add the environment variables `SCAN_TOKEN` (your secret), `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`, then deploy.

The free service sleeps after 15 idle minutes and takes about a minute to wake. Past Cloudflare's free daily allocation, scans fail until 00:00 UTC. Scanned photos pass through Render to Cloudflare.

**Option B: on your computer (Ollama)**

1. `ollama pull qwen3.5:2b-q4_K_M`
2. `ollama serve`
3. In a second terminal: `SCAN_TOKEN=<your secret> npm run server` (port 8787)

This is plain HTTP on your own network. It works with Expo Go and the web preview, not with the APK, which accepts only `https://`.

### 3. Connect the app

Open the profile tab, enter the server address (`https://your-service.onrender.com` or `http://<computer LAN address>:8787`) and the same secret, then save.

### 4. Build an Android APK

A ready-made APK is on the [Releases](https://github.com/0Phonlakit/Food-Diary-App/releases) page. It contains mock data.

**With GitHub Actions (no Expo account).** The [Android APK workflow](.github/workflows/android-apk.yml) builds and publishes a release when app files change on `main`, or from **Actions > Android APK > Run workflow**. In a fork, enable Actions first. The APK is signed with the public debug key: fine for your own phone, not for a store. An APK signed with another key cannot update it; uninstall first, which deletes the saved diary.

**With EAS Build.**

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Accept creating the EAS project and a new Android keystore. The build runs on Expo's servers and ends with an install link. For your own fork, change `android.package` in `app.json` and remove `extra.eas.projectId` and `owner` if present.

iOS needs an Apple Developer account to install outside Expo Go.

## Using real food data

`node scripts/import-foods.ts` downloads records from the [Mahidol INMU Thai Food Composition Database](https://inmu.mahidol.ac.th/thaifcd/) and the [Department of Health food database](https://thaifcd.anamai.moph.go.th/nss/) and overwrites `src/domain/official.ts`. Read the publishers' terms first: keep the result for personal, non-commercial use and do not commit or redistribute it, including inside an APK, without their permission.

With real records:

- Dishes without a record are calculated from their ingredients. Rice porridge, mixed vegetables, broth, serving sizes and unit weights are estimates.
- A value the databases did not analyse shows as missing, so day totals can be lower than the real intake.

Barcode data comes from [Open Food Facts](https://world.openfoodfacts.org) (ODbL).

## Checks

```bash
npm test
npm run typecheck
npm run lint
```

## Folders

| Folder | Purpose |
|---|---|
| `src/app/` | Screens |
| `src/ui/` | Shared UI parts |
| `src/domain/` | Food data, nutrient and target calculations |
| `src/data/` | On-device storage |
| `server/` | Photo scan server |
| `scripts/` | Data import and scan benchmark |
