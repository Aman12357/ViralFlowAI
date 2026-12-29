#!/usr/bin/env python3
"""ViralFlow AI local bridge. Polls the Worker outbound; never exposes a local port."""
import json, os, pathlib, platform, sys, time, urllib.error, urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import automation

API = "https://viralflowai.ay670744.workers.dev"
ROOT = pathlib.Path(r"C:\ViralFlowAI")
CONFIG_DIR = pathlib.Path(os.environ.get("LOCALAPPDATA", pathlib.Path.home())) / "ViralFlowAI"
CONFIG_FILE = CONFIG_DIR / "agent.json"
FOLDERS = ["intake", "originals", "licensed-clips", "generated", "rendered", "published", "inbox", "failed", "models"]

def request(path, method="GET", data=None, token=None):
    body = None if data is None else json.dumps(data).encode("utf-8")
    headers = {
        "Accept": "application/json",
        # workers.dev applies Browser Integrity Check to automated clients.
        # Identify this legitimate local agent instead of urllib's default UA.
        "User-Agent": "ViralFlowAI-LocalAgent/0.1 (+https://github.com/Aman12357/ViralFlowAI)",
    }
    if body is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(API + path, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=25) as response:
            raw = response.read().decode("utf-8", "replace")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        # Preserve the server/Cloudflare response so pairing failures are diagnosable.
        detail = exc.read().decode("utf-8", "replace").strip()
        ray = exc.headers.get("cf-ray", "not provided")
        content_type = exc.headers.get("content-type", "unknown")
        server = exc.headers.get("server", "unknown")
        message = (
            f"HTTP {exc.code} {exc.reason} for {path}; "
            f"server={server}; content-type={content_type}; cf-ray={ray}; "
            f"response={detail[:1000] or '(empty response)'}"
        )
        raise RuntimeError(message) from exc

def prepare_storage():
    ROOT.mkdir(parents=True, exist_ok=True)
    for name in FOLDERS:
        (ROOT / "storage" / name).mkdir(parents=True, exist_ok=True)
    (ROOT / "logs").mkdir(exist_ok=True)

def enroll():
    print("ViralFlow AI - secure local PC pairing")
    code = input("Paste the one-time pairing code from your ViralFlow dashboard: ").strip()
    if not code:
        raise SystemExit("Pairing code is required.")
    name = platform.node() or "Windows PC"
    try:
        result = request("/api/agent/enroll", "POST", {"pair_code": code, "device_name": name})
    except RuntimeError as exc:
        raise SystemExit("Pairing failed. " + str(exc)) from exc
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    CONFIG_FILE.write_text(json.dumps({"device_id": result["device_id"], "device_token": result["device_token"]}), encoding="utf-8")
    try:
        os.chmod(CONFIG_FILE, 0o600)
    except OSError:
        pass
    print("Paired successfully. Device ID:", result["device_id"])
    print("Credential stored in:", CONFIG_FILE)

def update_job(token, job_id, status, error=None):
    payload = {"status": status}
    if error:
        payload["error"] = str(error)[:900]
    return request("/api/agent/jobs/" + job_id + "/status", "POST", payload, token)

def process_claimed_job(job, token):
    job_id = job["id"]
    video_id = job.get("source_url", "")
    if not video_id or len(video_id) != 11:
        update_job(token, job_id, "failed", "Job is missing a valid source video ID.")
        return
    if not automation.source_for(video_id):
        update_job(token, job_id, "queued")
        print("Waiting for authorized source file:", ROOT / "storage" / "intake" / (video_id + ".mp4"))
        return False
    update_job(token, job_id, "rendering")
    config = automation.load_json(automation.CONFIG, {
        "clips_per_video": 3, "clip_seconds": 45, "whisper_model": "base", "auto_upload": False
    })
    item = {"video_id": video_id, "title": job.get("title", "ViralFlow Short")}
    try:
        ok, result = automation.process_one(item, config)
        if ok:
            update_job(token, job_id, "ready")
            print("Job ready:", job_id, json.dumps(result))
        else:
            update_job(token, job_id, "failed", result)
            print("Job failed:", job_id, result)
    except Exception as exc:
        try:
            update_job(token, job_id, "failed", exc)
        finally:
            print("Job processing error:", job_id, str(exc))
    return True

def main():
    prepare_storage()
    if "--enroll" in sys.argv or not CONFIG_FILE.exists():
        enroll()
    config = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
    token = config["device_token"]
    print("ViralFlow local agent running. Storage:", ROOT)
    print("Press Ctrl+C to stop.")
    while True:
        try:
            request("/api/agent/heartbeat", "POST", {"agent_version": "0.1.0"}, token)
            result = request("/api/agent/jobs/claim", "POST", {}, token)
            job = result.get("job")
            if job:
                manifest = ROOT / "storage" / "inbox" / (job["id"] + ".json")
                temp = manifest.with_suffix(".json.tmp")
                temp.write_text(json.dumps(job, indent=2), encoding="utf-8")
                temp.replace(manifest)
                print("Received job:", job.get("title", job["id"]))
                waiting_for_file = process_claimed_job(job, token) is False
                time.sleep(60 if waiting_for_file else 5)
            else:
                time.sleep(15)
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode("utf-8", "replace")
            print("API error", exc.code, detail[:500])
            if exc.code in (401, 403):
                print("Device credential is invalid or revoked. Re-enroll with --enroll.")
                time.sleep(60)
            else:
                time.sleep(20)
        except Exception as exc:
            print("Connection/storage error:", exc)
            time.sleep(20)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nViralFlow local agent stopped.")
