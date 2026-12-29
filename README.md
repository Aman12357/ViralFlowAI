# ViralFlow AI

ViralFlow AI is an early-stage short-video workflow dashboard for original AI-generated video concepts and clips from content the user owns or is licensed to use. The first target platforms are YouTube Shorts and Instagram Reels.

## Live deployment

- Dashboard + API: https://viralflowai.ay670744.workers.dev
- Cloudflare Worker: `viralflowai`
- Database: Cloudflare D1 `viralflowai-db` (APAC)
- Worker config: `wrangler.jsonc`

## Implemented

- Responsive browser dashboard.
- Email/password registration and login.
- Password hashing with PBKDF2-SHA-256.
- Random opaque bearer sessions; only SHA-256 session-token hashes are stored in D1.
- User-scoped campaign creation and listing.
- User-scoped video-job creation and listing.
- Original-video and licensed-clip job types.
- Platform selection for YouTube Shorts and Instagram Reels.
- Rights confirmation is mandatory for clip jobs.
- Automatic publishing is disabled by default and is not implemented yet.

## Database

SQL migrations are in `apps/api/migrations/`. The D1 schema includes users, sessions, campaigns, media assets, video jobs, social accounts, publishing records and analytics.

The D1 database has been provisioned and the migrations applied to the connected Cloudflare account.

## Remaining integrations

- R2 is not enabled on the Cloudflare account yet, so video upload/storage is not active.
- Video rendering requires a separate Python + FFmpeg worker; heavy FFmpeg processing is not suitable for a Cloudflare Worker runtime.
- Queue-based processing, media upload, AI provider configuration and social OAuth/publishing are not yet connected.
- Publishing must use the official YouTube and Instagram APIs, with user-approved OAuth scopes and idempotent retries.
- Automated publishing must remain disabled until rights, safety, quality and platform-permission checks are implemented.

## Local development

Install Node.js, then run:

```bash
npm install
npm run dev
```

Deploy from an authenticated Cloudflare CLI session:

```bash
npm run deploy
```

The deployed Worker needs the D1 binding named `DB` pointing to `viralflowai-db`.

## Safety

Only process videos the user owns or has permission to use. Do not scrape private content or bypass platform controls. Do not store raw social OAuth tokens. This is an MVP scaffold, not a production-ready autonomous publishing system.

## Local Windows storage bridge

Cloudflare R2 is not required. The optional local agent uses the Windows PC as the video workspace:

- Storage root: `C:\ViralFlowAI\storage`
- Folders: `originals`, `licensed-clips`, `generated`, `rendered`, `published`, `inbox`, and `failed`.
- The agent makes outbound HTTPS requests to the Worker; it does not open a listening port or expose the PC filesystem.
- Device pairing uses a one-time code (10-minute expiry). The Worker stores only a hash of the device token; the token is shown only once and can be revoked from the dashboard.
- Agent credentials are stored under `%LOCALAPPDATA%\ViralFlowAI\agent.json`, separate from media files.

### Setup on Windows

1. Clone or download this repository.
2. Install Python 3.10 or newer.
3. From the repository root, run `python apps/local-agent/agent.py --enroll`.
4. In the dashboard, sign in and generate a one-time pairing code under **Local PC storage**.
5. Paste the code into the agent prompt. Keep the agent running while the PC is online.

The first bridge version securely claims queued job metadata and writes manifests into `C:\ViralFlowAI\storage\inbox`. It does not yet render videos, accept large uploads from the browser, or publish to social platforms. Those stages will be added separately. The PC must be awake and connected to the internet to receive jobs.
