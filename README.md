# ViralFlow AI

ViralFlow AI is a local-first YouTube Shorts workflow. Cloudflare Worker + D1 provide the web dashboard and account/job metadata; your Windows PC stores and renders video files under `C:\\ViralFlowAI`.

## Live deployment

- Dashboard/API: https://viralflowai.ay670744.workers.dev
- GitHub: https://github.com/Aman12357/ViralFlowAI
- Cloudflare Worker: `viralflowai`
- D1: `viralflowai-db`
- R2 is not required or enabled.

## Local YouTube automation (new)

The automation runner in `apps/local-agent/automation.py`:
1. Polls configured public YouTube source channels using the official YouTube Data API.
2. Waits for the corresponding creator-authorized original file in `C:\\ViralFlowAI\\storage\\intake\\<youtube_video_id>.<extension>`.
3. Transcribes the file locally with Faster-Whisper.
4. Ranks speech-rich candidate moments and renders up to three 9:16 clips with FFmpeg and burned-in captions.
5. Optionally uploads rendered clips to the user's own YouTube channel through the official YouTube Data API OAuth flow.

**Important source limitation:** the YouTube Data API provides channel/video metadata, not a general-purpose download of the audiovisual file. This project does not scrape YouTube or bypass download restrictions. The source creator must supply the original file or an authorized transfer. Once that file arrives in the intake folder, highlight selection, editing, and (when explicitly enabled) upload are automated.

## Windows setup

Requirements: Windows 10/11, Python 3.10+, FFmpeg + ffprobe on PATH, and a YouTube Data API key.

1. Clone the repository:
   ```powershell
   git clone https://github.com/Aman12357/ViralFlowAI.git
   cd ViralFlowAI
   ```
2. Create the local folders and config:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\\apps\\local-agent\\Start-ViralFlow.ps1
   ```
   On first run the script creates `C:\\ViralFlowAI\\config.json`. Edit it and replace the example channel ID with the public channel IDs whose owners have granted permission.
3. Set your YouTube Data API key in the current PowerShell session:
   ```powershell
   $env:YOUTUBE_DATA_API_KEY = "YOUR_API_KEY"
   ```
4. Put each creator-authorized source file into `C:\\ViralFlowAI\\storage\\intake` using the exact YouTube video ID as its filename, e.g. `VIDEO_ID.mp4`.
5. Start the runner:
   ```powershell
   python .\\apps\\local-agent\\automation.py
   ```

Install Python dependencies separately if needed:
```powershell
python -m pip install -r .\\apps\\local-agent\\requirements-automation.txt
``

## YouTube publishing

Uploading is OFF by default. To enable it after testing:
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
