#!/usr/bin/env python3
"""ViralFlow AI YouTube Shorts automation.

Discovers new uploads on configured YouTube channels, waits for a creator-authorized
source file in storage/intake/<video_id>.<ext>, finds speech-rich highlight windows
with local Whisper transcription, renders vertical clips with FFmpeg, and optionally
uploads them to the user's own YouTube channel using OAuth.
"""
import argparse, json, os, re, shutil, subprocess, sys, time
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path("C:/ViralFlowAI")
CONFIG = ROOT / "config.json"
STATE = ROOT / "state.json"
VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}
TRIGGERS = {"amazing", "secret", "mistake", "important", "never", "best", "worst", "surprising",
            "finally", "because", "truth", "actually", "incredible", "problem", "solution",
            "tip", "trick", "why", "how", "money", "learn", "remember", "first"}

def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError((p.stderr or p.stdout)[-2500:])
    return p.stdout

def load_json(path, default):
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return default

def save_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, indent=2), encoding="utf-8")
    tmp.replace(path)

def ensure_dirs():
    for name in ("intake", "originals", "rendered", "published", "failed", "logs", "models"):
        (ROOT / "storage" / name if name in ("intake", "originals", "rendered", "published", "failed") else ROOT / name).mkdir(parents=True, exist_ok=True)

def youtube_api():
    from googleapiclient.discovery import build
    key = os.environ.get("YOUTUBE_DATA_API_KEY")
    if not key:
        raise RuntimeError("Set YOUTUBE_DATA_API_KEY in the environment or config.json.")
    return build("youtube", "v3", developerKey=key, cache_discovery=False)

def discover(api, channel_ids):
    found = []
    for channel_id in channel_ids:
        ch = api.channels().list(part="contentDetails,snippet", id=channel_id).execute()
        for item in ch.get("items", []):
            playlist = item["contentDetails"]["relatedPlaylists"]["uploads"]
            page = api.playlistItems().list(part="snippet,contentDetails", playlistId=playlist, maxResults=10).execute()
            for video in page.get("items", []):
                sn = video["snippet"]
                vid = video["contentDetails"]["videoId"]
                found.append({"video_id": vid, "title": sn.get("title", "Untitled"),
                              "channel": sn.get("channelTitle", ""), "channel_id": channel_id,
                              "published_at": sn.get("publishedAt", ""),
                              "url": "https://www.youtube.com/watch?v=" + vid})
    return found

def source_for(video_id):
    folder = ROOT / "storage" / "intake"
    return next((p for p in folder.glob(video_id + ".*") if p.suffix.lower() in VIDEO_EXTS), None)

def transcribe(path, model_name):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device="cpu", compute_type="int8",
                         download_root=str(ROOT / "models" / "whisper"))
    segments, info = model.transcribe(str(path), vad_filter=True, word_timestamps=True)
    result = []
    for seg in segments:
        words = [w.word.strip() for w in (seg.words or []) if w.word.strip()]
        text = " ".join(words) if words else seg.text.strip()
        result.append({"start": float(seg.start), "end": float(seg.end), "text": text, "words": words})
    return result

def choose_highlights(segments, duration, count=3, clip_seconds=45):
    candidates = []
    step = 5.0
    start = 0.0
    while start < max(0, duration - 8):
        end = min(duration, start + clip_seconds)
        window = [s for s in segments if s["end"] > start and s["start"] < end]
        words = re.findall(r"[a-zA-Z']+", " ".join(s["text"] for s in window).lower())
        if len(words) >= 35:
            density = min(len(words) / max(1, end - start), 4.0)
            trigger = sum(1 for w in words if w in TRIGGERS)
            unique = len(set(words)) / max(1, len(words))
            score = density * 2.0 + trigger * 0.8 + unique
            candidates.append({"start": start, "end": end, "score": score,
                               "text": " ".join(s["text"] for s in window)})
        start += step
    selected = []
    for item in sorted(candidates, key=lambda x: x["score"], reverse=True):
        if all(abs(item["start"] - old["start"]) >= clip_seconds * 0.7 for old in selected):
            selected.append(item)
        if len(selected) >= count:
            break
    return sorted(selected, key=lambda x: x["start"])

def srt_time(seconds):
    ms = int(seconds * 1000)
    h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"

def write_srt(segments, start, end, target):
    rows, n = [], 1
    for seg in segments:
        a, b = max(start, seg["start"]), min(end, seg["end"])
        text = re.sub(r"\s+", " ", seg["text"]).strip()
        if b > a and text:
            rows.extend([str(n), f"{srt_time(a-start)} --> {srt_time(b-start)}", text, ""])
            n += 1
    target.write_text("\n".join(rows), encoding="utf-8-sig")

def render_clip(source, highlight, segments, output, index):
    srt = output.with_suffix(".srt")
    write_srt(segments, highlight["start"], highlight["end"], srt)
    # FFmpeg is required locally. Burn captions and center-crop to a vertical 9:16 frame.
    subtitle_path = str(srt).replace("\\", "/").replace(":", "\\:")
    vf = ("scale=1080:1920:force_original_aspect_ratio=increase,"
          "crop=1080:1920,setsar=1,"
          f"subtitles='{subtitle_path}':force_style='FontName=Arial,FontSize=17,"
          "Bold=1,Outline=2,Shadow=1,Alignment=2,MarginV=120'")
    run(["ffmpeg", "-y", "-ss", str(highlight["start"]), "-i", str(source),
         "-t", str(highlight["end"] - highlight["start"]), "-vf", vf,
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
         "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(output)])
    srt.unlink(missing_ok=True)

def upload_youtube(video_path, title, description):
    from google_auth_oauthlib.flow import InstalledAppFlow
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    from google.oauth2.credentials import Credentials
    secret = ROOT / "youtube-client-secret.json"
    token_file = ROOT / "youtube-token.json"
    if not secret.exists():
        raise RuntimeError("Add your own Google OAuth Desktop client file as C:\\ViralFlowAI\\youtube-client-secret.json.")
    scopes = ["https://www.googleapis.com/auth/youtube.upload"]
    creds = Credentials.from_authorized_user_file(str(token_file), scopes) if token_file.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(str(secret), scopes)
        creds = flow.run_local_server(port=0)
        token_file.write_text(creds.to_json(), encoding="utf-8")
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    body = {"snippet": {"title": title[:100], "description": description[:5000],
                        "categoryId": "22", "tags": ["shorts", "viralflowai"]},
            "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": False}}
    media = MediaFileUpload(str(video_path), mimetype="video/mp4", resumable=True)
    request = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        _, response = request.next_chunk()
    return "https://www.youtube.com/watch?v=" + response["id"]

def process_one(item, config):
    video_id = item["video_id"]
    source = source_for(video_id)
    if not source:
        return False, "waiting_for_creator_authorized_source_file"
    original = ROOT / "storage" / "originals" / (video_id + source.suffix.lower())
    if source != original:
        shutil.copy2(source, original)
    probe = json.loads(run(["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", str(original)]))
    duration = float(probe["format"]["duration"])
    if duration < 10:
        return False, "source_video_too_short"
    segments = transcribe(original, config.get("whisper_model", "base"))
    highlights = choose_highlights(segments, duration, int(config.get("clips_per_video", 3)),
                                   int(config.get("clip_seconds", 45)))
    if not highlights:
        return False, "no_speech_highlights_found"
    if len(highlights) == 0:
        return False, "no_valid_highlights"
    results = []
    for i, highlight in enumerate(highlights, 1):
        out = ROOT / "storage" / "rendered" / f"{video_id}_short_{i}.mp4"
        render_clip(original, highlight, segments, out, i)
        title = re.sub(r"\s+", " ", item["title"]).strip()
        title = (title[:82] + " | #Shorts")[:100]
        published_url = None
        if config.get("auto_upload", False):
            published_url = upload_youtube(out, title, f"Edited highlight from creator-authorized source. #Shorts")
            dest = ROOT / "storage" / "published" / out.name
            dest.write_bytes(out.read_bytes())
        results.append({"file": str(out), "start": highlight["start"], "end": highlight["end"],
                        "score": round(highlight["score"], 2), "youtube_url": published_url})
    return True, results

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--once", action="store_true", help="Run one discovery and processing cycle")
    args = parser.parse_args()
    ensure_dirs()
    config = load_json(CONFIG, {"channel_ids": [], "poll_minutes": 30, "auto_upload": False,
                                "clips_per_video": 3, "clip_seconds": 45, "whisper_model": "base"})
    channel_ids = [x.strip() for x in config.get("channel_ids", []) if isinstance(x, str) and x.strip() and not x.startswith("UC_REPLACE")]
    if not channel_ids:
        raise SystemExit("Add permitted YouTube source channel IDs to C:/ViralFlowAI/config.json.")
    config["channel_ids"] = channel_ids
    api = youtube_api()
    print("ViralFlow automation running. Local storage:", ROOT)
    while True:
        try:
            state = load_json(STATE, {"processed": {}, "discovered": {}})
            for item in discover(api, config["channel_ids"]):
                vid = item["video_id"]
                state.setdefault("discovered", {})[vid] = item
                if vid in state.get("processed", {}):
                    continue
                ok, result = process_one(item, config)
                if ok:
                    state.setdefault("processed", {})[vid] = {"at": datetime.now(timezone.utc).isoformat(), "clips": result}
                    print("Rendered:", vid, json.dumps(result))
                else:
                    state.setdefault("attempts", {})[vid] = {"at": datetime.now(timezone.utc).isoformat(), "status": result}
                    print("Source pending/skip:", vid, result)
            save_json(STATE, state)
        except Exception as exc:
            log = ROOT / "logs" / "automation.log"
            with log.open("a", encoding="utf-8") as f:
                f.write(f"{datetime.now(timezone.utc).isoformat()} ERROR {exc}\n")
            print("Automation cycle error:", exc)
        if args.once:
            break
        time.sleep(max(5, int(config.get("poll_minutes", 30))) * 60)

if __name__ == "__main__":
    main()
