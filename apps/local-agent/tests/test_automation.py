import importlib.util
import tempfile
import unittest
from pathlib import Path

MODULE = Path(__file__).parents[1] / "automation.py"
spec = importlib.util.spec_from_file_location("viralflow_automation", MODULE)
automation = importlib.util.module_from_spec(spec)
spec.loader.exec_module(automation)


class HighlightTests(unittest.TestCase):
    def test_finds_non_overlapping_speech_windows(self):
        segments = []
        for second in range(0, 150, 2):
            segments.append({
                "start": float(second),
                "end": float(second + 1.5),
                "text": "This is an important tip because the best solution is actually simple and useful.",
                "words": [],
            })
        clips = automation.choose_highlights(segments, 150, count=3, clip_seconds=30)
        self.assertGreaterEqual(len(clips), 1)
        self.assertLessEqual(len(clips), 3)
        self.assertEqual(clips, sorted(clips, key=lambda x: x["start"]))
        for clip in clips:
            self.assertGreater(clip["end"], clip["start"])
            self.assertLessEqual(clip["end"] - clip["start"], 30)

    def test_empty_transcript_returns_no_candidates(self):
        self.assertEqual(automation.choose_highlights([], 90), [])

    def test_srt_time_format(self):
        self.assertEqual(automation.srt_time(3661.234), "01:01:01,234")

    def test_source_lookup_ignores_non_video_files(self):
        old_root = automation.ROOT
        try:
            with tempfile.TemporaryDirectory() as tmp:
                automation.ROOT = Path(tmp)
                intake = Path(tmp) / "storage" / "intake"
                intake.mkdir(parents=True)
                (intake / "abc.json").write_text("{}")
                (intake / "abc.mp4").write_bytes(b"video")
                self.assertEqual(automation.source_for("abc").suffix, ".mp4")
        finally:
            automation.ROOT = old_root


if __name__ == "__main__":
    unittest.main()
