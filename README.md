# ViralFlow AI

Automated short-video workflow dashboard for original AI-generated videos and authorized/licensed clips, with Instagram Reels and YouTube Shorts as target platforms.

## Infrastructure
- Cloudflare Workers for the web/API edge.
- Cloudflare D1 (`viralflowai-db`, APAC) for relational application data.
- Cloudflare R2 planned for video/media objects (not enabled on this account yet).
- Cloudflare Queues planned for render/publish jobs (not provisioned yet).
- Python + FFmpeg worker planned for video rendering; heavy rendering does not run inside a Worker.

## Database
The D1 schema is in `apps/api/migrations/001_d1_initial_schema.sql`. It covers users, campaigns, media assets, video jobs, social accounts, publishing records and post analytics. D1 stores JSON arrays as TEXT and uses application-generated UUID strings.

## Safety defaults
- Automatic publishing remains disabled.
- Clip jobs must only use content the account owner owns or is licensed to use.
- Social publishing must use official YouTube and Instagram APIs and approved OAuth scopes.
- Never store raw social OAuth tokens; encrypt them at rest.

## Current status
The D1 database and initial schema have been provisioned. The current Express/PostgreSQL starter code still needs to be ported to a Cloudflare Worker using the D1 binding before the API can be deployed. R2 and Queues are not provisioned yet. This repository is an implementation scaffold, not a production-ready service.
