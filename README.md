# ViralFlow AI

ViralFlow AI is a local-first YouTube Shorts workflow. Cloudflare Worker + D1 provide the web dashboard and account/job metadata; your Windows PC stores and renders video files under `C:\\ViralFlowAI`.

## Live deployment

- Dashboard/API: https://viralflowai.ay670744.workers.dev
- GitHub: https://github.com/Aman12357/ViralFlowAI
- Cloudflare Worker: `viralflowai`
- D1: `viralflowai-db`
- R2 is not required or enabled.

## Local YouTube Shorts automation

The dashboard queues a licensed clip job. Your paired Windows PC claims it, checks for the original source file, transcribes it locally with Faster-Whisper, selects speech-rich highlight windows, renders vertical 1080x1920 MP4 clips with burned-in captions, and updates the job status in the dashboard.

1. Sign in to the dashboard and pair your Windows PC using the one-time code.
2. In the dashboard, create a video job and enter its 11-character YouTube video ID.
3. Place the creator-authorized original video file at `C:\\ViralFlowAI\\storage\\intake\\VIDEO_ID.mp4` (the filename must exactly match the ID).
4. The local agent claims the queued job and processes it. Finished clips are saved in `C:\\ViralFlowAI\\storage\\rendered`.

Only submit videos you own or have explicit permission to edit and redistribute. Keep the permission record. The YouTube Data API does not provide general-purpose access to download the audiovisual file; this workflow does not scrape YouTube or bypass platform restrictions.

## Windows setup

Requirements: Windows 10/11, Python 3.10+, internet access for dependency/model installation, and FFmpeg + ffprobe. The setup script attempts to install FFmpeg with winget if needed.

1. Clone the repository:
   ```powershell
   git clone https://github.com/Aman12357/ViralFlowAI.git
   cd ViralFlowAI
   ```
2. Open the dashboard, create/sign in to your account, select **Generate one-time pairing code**, and keep that code ready.
3. Run the local setup and agent:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\\apps\\local-agent\\Start-ViralFlow.ps1
   ```
4. Paste the pairing code when the agent asks. It stores the device credential locally under `%LOCALAPPDATA%\\ViralFlowAI\\agent.json`.
5. Create a YouTube Shorts job in the dashboard and place its authorized original video file in the intake folder shown above.

The PC must remain on and connected to the internet while jobs are processed. The first Faster-Whisper run downloads the selected speech model to local storage. No Cloudflare R2 bucket is required.

## YouTube publishing

Uploading is OFF by default and is not part of the current dashboard queue flow. A later publishing integration must be explicitly configured and tested before it is enabled:
- Create a Google Cloud project, enable YouTube Data API v3, and create an OAuth **Desktop app** client.
- Save its downloaded client JSON as `C:\\ViralFlowAI\\youtube-client-secret.json`.
- Set `"auto_upload": true` in `C:\\ViralFlowAI\\config.json`.
- The first upload opens a Google consent window; sign in to the channel you own. OAuth credentials are stored locally in `youtube-token.json`.
- Videos are uploaded as **Private** initially. Change privacy/publishing policy only after verifying the clips, permissions, and account settings.

YouTube API quota limits apply. Google OAuth verification and API policies also apply. Never commit API keys, OAuth client files, or token files to GitHub.

## Configuration example

See `apps/local-agent/config.example.json`. Options include source `channel_ids`, polling interval, number/length of clips, Whisper model size, and `auto_upload`.

## Security and operational notes

- Local processing and storage do not require Cloudflare R2.
- The local device bridge makes outbound HTTPS requests only; it does not expose a local listening port.
- Device pairing uses one-time codes and revocable device credentials.
- Keep Windows awake and online for scheduled monitoring and processing.
- The current highlight ranker is a local heuristic over Whisper transcripts, not a guarantee of viral performance or a full semantic video-understanding model.
- Do not process videos unless the creator has granted the required rights for editing and redistribution. Keep written permission records.
- Never scrape private content, bypass platform controls, or upload content without rights.
