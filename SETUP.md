# Awkward Scale: API setup walkthrough

## Status (2026-11-27)
| Service | Status | Test script |
|---|---|---|
| ElevenLabs (tests) | ✅ `ELEVENLABS_API_KEY`: own free workspace. Tests only, not licensed for uploads | `scripts/check_elevenlabs.py` |
| ElevenLabs (final) | ✅ `ELEVENLABS_API_KEY_PROD`: shared **Creator** workspace (commercial). Use `--final` in voice.py / sfx.py for anything uploaded | n/a |
| YouTube Data + Analytics | ✅ connected, app **In production** (long-lived sign-in). Uploads stay Private until the Google audit | `scripts/youtube_auth.py` |
| Pixabay | ✅ connected | `scripts/check_stock.py` |
| Sketchfab | ✅ connected | `scripts/check_stock.py` |
| FRED | ✅ connected | `scripts/check_stock.py` |
| Iconify, World Bank, Poly Haven, Natural Earth, NASA | ✅ no key needed | `scripts/check_free_sources.py` |
| FFmpeg | ✅ installed (v9.1) | n/a |
| Mixamo | ✅ account ready (manual downloads, no API) | n/a |
| Pexels | ⏭️ skipped (new API keys paused by Pexels) | n/a |
| Gemini | ⏸️ key saved, no prepaid credits | `scripts/check_gemini.py` |
| Anthropic | ⏸️ not set up (paid, only needed for unattended runs) | n/a |
| Website + privacy policy | ✅ live at https://awkwardscale.motiflabs.in (repo priyaansh161/awkward-scale-site, folder `site/`) | n/a |
| Contact email | ✅ awkwardscale@motiflabs.in (Cloudflare Email Routing) | send a test email |
| YouTube API audit | ⏳ submitted 2026-11-27 (evidence in `audit/UPLOAD_FINAL`, answers in `audit/AUDIT_ANSWERS.md`). Reply goes to awkwardscale@motiflabs.in | n/a |

---

Do these steps in order. After each step, check it off and tell Claude "done with step N".

**Rule for every key:** paste it into the `.env` file in this folder, never into the chat.
First time only: make a copy of `.env.example` in this folder and name it `.env`.

## Backup and restore on a new computer
- **Code and assets:** private repo https://github.com/priyaansh161/awkward-scale. **Website:** https://github.com/priyaansh161/awkward-scale-site
- **NOT in git (on purpose):** `.env` (API keys) and `secrets/` (YouTube OAuth client and token). Keep a copy in a password manager.
- Restore steps:
  1. `git clone https://github.com/priyaansh161/awkward-scale.git`
  2. Copy `.env` and `secrets/client_secret.json` back in, or recreate them with the steps below.
  3. `cd engine && npm install` (then `npm approve-scripts esbuild` if npm asks)
  4. `pip install google-auth-oauthlib google-api-python-client pillow`
  5. `python scripts/youtube_auth.py` to sign in to YouTube again
  6. Install FFmpeg: `winget install Gyan.FFmpeg`

---

## Step 1: ElevenLabs (voiceover). You're already on this page.

1. Go to **elevenlabs.io/app** → left sidebar → **Developers** → **API Keys**.
2. Click **Create API Key**. Name it `awkward-scale`.
3. Permissions: turn on **Text to Speech**, **Voices (Read)**, **Models (Read)** and **User (Read)**. You can leave the rest off.
4. Copy the key. **It is shown only once.** Paste it into `.env` after `ELEVENLABS_API_KEY=`.
5. Pick the narrator: go to **Voices** → browse the Voice Library → pick a calm, deep documentary voice → add it to My Voices → click it → **Copy Voice ID**. Paste it after `ELEVENLABS_VOICE_ID=`.
   (Or skip this part and Claude will shortlist voices and render samples for you.)
6. Plan: a 10–14 minute video is about 12,000–15,000 characters of narration. **Creator ($22/mo, 100k characters)** covers about 6–7 videos a month and includes a commercial license. The free tier can't be monetized.

---

## Step 2: Google Cloud project (needed for steps 3 and 4)

1. Go to **console.cloud.google.com** and sign in with the **same Google account that owns the Awkward Scale channel**.
2. In the top bar, open the project picker → **New Project** → name it `Awkward Scale` → **Create** → select it.

## Step 3: YouTube Data API v3 + YouTube Analytics API

1. Go to **APIs & Services** → **Library**. Search **YouTube Data API v3** and click **Enable**.
2. Back in Library, search **YouTube Analytics API** and click **Enable**.
3. Go to **Google Auth Platform** (it may be labeled "OAuth consent screen") → **Get started**:
   - App name: `Awkward Scale Studio`. Support email: your email.
   - Audience: **External**.
   - Contact email: your email. Agree, then **Create**.
4. **Audience** → **Test users** → **Add users** → add the channel's Google account.
5. **Data Access** → **Add or remove scopes** → tick:
   - `.../auth/youtube.upload`
   - `.../auth/youtube`
   - `.../auth/yt-analytics.readonly`

   Then **Update** and **Save**.
6. **Clients** → **Create client** → Application type **Desktop app** → name `awkward-scale-pipeline` → **Create**.
7. Click **Download JSON**. Rename the file to `client_secret.json` and move it into the **`secrets`** folder in this project.
8. **Audience** → **Publish app** → set it to **In production**. This stops your sign-in from expiring every 7 days.
   Google will show "unverified app" when you sign in. That's fine because it's your own app: click Advanced → Continue.

**Important, the private-video lock:** videos that a new, unaudited API project uploads stay **Private** and can't be made public through the API. Two ways around it:
- **Now:** Claude uploads each video as Private with its title, thumbnail and chapters set. You open YouTube Studio and switch it to Public or Scheduled, which takes 10 seconds.
- **Long term:** apply for the audit. Search "YouTube API Services Audit and Quota Extension Form" and submit it, describing a single-channel tool that uploads your own videos. It usually takes a few weeks. Once approved, the lock is removed.

Quota: the free 10,000 units a day covers about 6 uploads a day, which is more than enough.

Claude does the sign-in step with you later. A script opens your browser, you log in yourself, and the token is saved in `secrets/`.

---

## Step 4: Anthropic API (lets it run while you're away)

1. Go to **console.anthropic.com** → sign up or log in.
2. Go to **Billing** and add $10–20 of credits. Scripts cost cents each.
3. Go to **API Keys** → **Create Key** → name `awkward-scale` → copy it → paste after `ANTHROPIC_API_KEY=`.

## Step 5: Gemini API (OPTIONAL, paused). The key is saved but the project has no prepaid credits.
Default thumbnails are rendered from our own scenes (Remotion/Three.js/Blender) plus Iconify icons, for free.
Turn Gemini on later by adding $5–10 of prepaid credit to the Awkward Scale project at ai.studio/projects.

1. Go to **aistudio.google.com** and sign in.
2. Click **Get API key** → **Create API key** → choose the **Awkward Scale** Google Cloud project.
3. Copy the key and paste it after `GEMINI_API_KEY=`.
4. Note: a Gemini app subscription is separate from the API. If image generation is refused on the free tier, turn on billing for that project in AI Studio. You pay only for what you use, a few cents per image.

(OpenAI is an optional backup. Leave `OPENAI_API_KEY` blank.)

## Step 6: Stock footage and photos

- **Pixabay:** sign up at pixabay.com, then open **pixabay.com/api/docs**. Your key is shown on that page once you're logged in. Paste it after `PIXABAY_API_KEY=`.
- **Pexels** (if signup is open for you): pexels.com/api → **Your API Key**. Paste it after `PEXELS_API_KEY=`. If it's closed, skip it; Pixabay covers the same need.

## Step 6b: Sketchfab (free 3D models for the "what if" simulations)

1. Sign up at **sketchfab.com**.
2. Open **Settings** (your avatar, top right) → **Password & API** → copy the **API Token** → paste after `SKETCHFAB_API_TOKEN=`.
3. Claude only downloads models licensed **CC BY** or **CC0** and keeps a credits list for every video.

## Step 6c: Mixamo (character animations, free)

1. Go to **mixamo.com** and sign in with a free Adobe account.
2. Mixamo has no official API, so animations (punch, run, walk) are downloaded by hand: Claude gives you a short list, you click Download (FBX, "with skin"), and you drop the files into `assets/mixamo/`. It's a one-time job for each character.

Free with no key: **Poly Haven** (ground and rock textures, HDRI skies) and **Solar System Scope** (planet textures).

## Step 7: FRED (economic data for charts)

1. Go to **fred.stlouisfed.org** → create a free account.
2. Open **My Account** → **API Keys** → **Request API Key** → paste after `FRED_API_KEY=`.

## Step 8: Iconify, Natural Earth and World Bank. Nothing to do.

These are free and need no key. Claude installs them in code:
- **Iconify:** over 200,000 icons. We stick to MIT/Apache-licensed sets so there are no license problems.
- **Natural Earth:** country borders, rivers and coastlines for all the maps.
- **World Bank API:** population, GDP and farmland stats for every country.

## Step 9: FFmpeg (video tool on your PC)

Open PowerShell and run:

```powershell
winget install Gyan.FFmpeg
```

Close and reopen PowerShell afterward.

---

## Already connected (no setup)

- **vidIQ:** topic and keyword research, title and thumbnail scoring, competitor outliers, backup voiceover and music.
- **Scheduled tasks:** for "produce the next video every Monday".
