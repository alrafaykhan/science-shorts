"""Text-to-speech for the narration.

Provider order (PROJECT.md):
  1. ElevenLabs  (needs ELEVENLABS_API_KEY and a voice id in config.yaml)
  2. edge-tts    (free Microsoft voices, no key)
  3. espeak-ng   (offline, robotic, TEST ONLY; used only with allow_test_voice=True)

Every provider writes ``voice.wav`` (44.1 kHz mono) and returns a VoiceResult. When the
provider reports timing (ElevenLabs character alignment, edge-tts WordBoundary events),
the word timings are returned too, as a fallback for captions if Whisper is unavailable.

Usage:
    python -m src.voice content/samples/sample_body_if.json [--allow-test-voice]
"""
from __future__ import annotations

import argparse
import asyncio
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
from dataclasses import asdict, dataclass, field
from pathlib import Path

from .config import ROOT, load_config

TEST_PROVIDERS = {"espeak-ng"}


@dataclass
class Word:
    word: str
    start: float
    end: float


@dataclass
class VoiceResult:
    path: Path
    provider: str
    duration: float
    words: list[Word] = field(default_factory=list)

    @property
    def is_test_voice(self) -> bool:
        return self.provider in TEST_PROVIDERS

    def to_json(self) -> dict:
        return {"path": str(self.path), "provider": self.provider, "duration": self.duration,
                "test_voice": self.is_test_voice, "words": [asdict(w) for w in self.words]}


class VoiceError(RuntimeError):
    pass


# ------------------------------------------------------------------ helpers
def ffprobe_duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def to_wav(src: Path, dst: Path) -> None:
    """Convert to 44.1 kHz mono WAV and trim leading/trailing silence."""
    trim = ("silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,"
            "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.1,areverse")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", trim,
                    "-ar", "44100", "-ac", "1", str(dst)], check=True)


# ------------------------------------------------------------------ providers
def elevenlabs_tts(text: str, out_wav: Path, cfg: dict) -> VoiceResult:
    import requests

    key = os.environ.get("ELEVENLABS_API_KEY")
    voice_id = cfg["voice"].get("elevenlabs_voice_id", "")
    if not key:
        raise VoiceError("ELEVENLABS_API_KEY not set")
    if not voice_id or voice_id.startswith("REPLACE"):
        raise VoiceError("voice.elevenlabs_voice_id not set in config.yaml")

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    body = {
        "text": text,
        "model_id": cfg["voice"].get("elevenlabs_model", "eleven_multilingual_v2"),
        "voice_settings": cfg["voice"].get("elevenlabs_settings",
                                           {"stability": 0.5, "similarity_boost": 0.75}),
    }
    r = requests.post(url, params={"output_format": "mp3_44100_128"}, json=body,
                      headers={"xi-api-key": key}, timeout=120)
    if r.status_code != 200:
        raise VoiceError(f"ElevenLabs HTTP {r.status_code}: {r.text[:300]}")
    js = r.json()
    with tempfile.TemporaryDirectory() as td:
        mp3 = Path(td) / "voice.mp3"
        mp3.write_bytes(base64.b64decode(js["audio_base64"]))
        # Keep raw timing: don't trim, or the alignment would shift.
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "44100", "-ac", "1",
                        str(out_wav)], check=True)
    words = _chars_to_words(js.get("alignment") or {})
    return VoiceResult(out_wav, "elevenlabs", ffprobe_duration(out_wav), words)


def _chars_to_words(al: dict) -> list[Word]:
    chars = al.get("characters") or []
    starts = al.get("character_start_times_seconds") or []
    ends = al.get("character_end_times_seconds") or []
    words, cur, s, e = [], "", None, None
    for ch, cs, ce in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append(Word(cur, s, e))
            cur, s = "", None
            continue
        if s is None:
            s = cs
        cur += ch
        e = ce
    if cur:
        words.append(Word(cur, s, e))
    return words


def edge_tts_tts(text: str, out_wav: Path, cfg: dict) -> VoiceResult:
    try:
        import edge_tts
    except ImportError as e:
        raise VoiceError("edge-tts not installed") from e

    voice = cfg["voice"].get("edge_tts_voice", "en-US-GuyNeural")
    rate = cfg["voice"].get("edge_tts_rate", "+0%")

    async def run(mp3: Path) -> list[Word]:
        words: list[Word] = []
        com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
        with open(mp3, "wb") as f:
            async for chunk in com.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    st = chunk["offset"] / 1e7
                    words.append(Word(chunk["text"], st, st + chunk["duration"] / 1e7))
        return words

    with tempfile.TemporaryDirectory() as td:
        mp3 = Path(td) / "voice.mp3"
        try:
            words = asyncio.run(run(mp3))
        except Exception as e:  # network errors, service changes
            raise VoiceError(f"edge-tts failed: {e}") from e
        if mp3.stat().st_size == 0:
            raise VoiceError("edge-tts returned no audio")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "44100", "-ac", "1",
                        str(out_wav)], check=True)
    return VoiceResult(out_wav, "edge-tts", ffprobe_duration(out_wav), words)


def edge_tts_retry(text: str, out_wav: Path, cfg: dict) -> VoiceResult:
    """edge-tts with a few retries: Microsoft's free endpoint sometimes fails for a while."""
    import time
    waits = [0, 10, 30]
    last = None
    for i, w in enumerate(waits):
        if w:
            print(f"[voice] edge-tts retry {i} in {w}s ({last})", file=sys.stderr)
            time.sleep(w)
        try:
            return edge_tts_tts(text, out_wav, cfg)
        except VoiceError as e:
            last = e
    raise last


def _xml(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def azure_tts(text: str, out_wav: Path, cfg: dict) -> VoiceResult:
    """Official Microsoft Azure Speech (same neural voices as edge-tts, licensed for commercial use;
    free tier 0.5M characters/month). Needs secret AZURE_SPEECH_KEY; region from AZURE_SPEECH_REGION
    or voice.azure_region in config.yaml."""
    import urllib.error
    import urllib.request
    key = os.environ.get("AZURE_SPEECH_KEY", "").strip()
    if not key:
        raise VoiceError("AZURE_SPEECH_KEY not set")
    vc = cfg["voice"]
    region = os.environ.get("AZURE_SPEECH_REGION", "").strip() or vc.get("azure_region", "eastus")
    voice = vc.get("azure_voice") or vc.get("edge_tts_voice", "en-US-AndrewNeural")
    rate = vc.get("edge_tts_rate", "+0%")
    lang = "-".join(voice.split("-")[:2])
    ssml = (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{lang}">'
            f'<voice name="{voice}"><prosody rate="{rate}">{_xml(text)}</prosody></voice></speak>')
    req = urllib.request.Request(
        f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1", data=ssml.encode("utf-8"),
        headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
                 "X-Microsoft-OutputFormat": "riff-44100hz-16bit-mono-pcm", "User-Agent": "arkeon-shorts"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            audio = r.read()
    except urllib.error.HTTPError as e:
        raise VoiceError(f"azure HTTP {e.code}: {e.read()[:200]!r}") from e
    except OSError as e:
        raise VoiceError(f"azure request failed: {e}") from e
    if len(audio) < 1000:
        raise VoiceError("azure returned no audio")
    with tempfile.TemporaryDirectory() as td:
        raw = Path(td) / "raw.wav"
        raw.write_bytes(audio)
        to_wav(raw, out_wav)
    return VoiceResult(out_wav, "azure", ffprobe_duration(out_wav), [])   # word timing comes from Whisper


def espeak_tts(text: str, out_wav: Path, cfg: dict) -> VoiceResult:
    exe = shutil.which("espeak-ng") or shutil.which("espeak")
    if not exe:
        raise VoiceError("espeak-ng not installed")
    with tempfile.TemporaryDirectory() as td:
        raw = Path(td) / "raw.wav"
        subprocess.run([exe, "-v", "en-us", "-s", "165", "-w", str(raw), text], check=True)
        to_wav(raw, out_wav)
    return VoiceResult(out_wav, "espeak-ng", ffprobe_duration(out_wav), [])


PROVIDERS = {"azure": azure_tts, "elevenlabs": elevenlabs_tts, "edge-tts": edge_tts_retry, "espeak-ng": espeak_tts}


def synthesize(text: str, out_wav: str | Path, *, allow_test_voice: bool = False,
               cfg: dict | None = None) -> VoiceResult:
    cfg = cfg or load_config()
    out_wav = Path(out_wav)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    vc = cfg["voice"]
    order = list(vc.get("providers") or [vc.get("provider", "elevenlabs"), vc.get("fallback_provider", "edge-tts")])
    if allow_test_voice:
        order.append("espeak-ng")
    errors = []
    for name in dict.fromkeys(order):
        try:
            res = PROVIDERS[name](text, out_wav, cfg)
            print(f"[voice] {name}: {res.duration:.2f}s, {len(res.words)} timed words", file=sys.stderr)
            return res
        except VoiceError as e:
            errors.append(f"{name}: {e}")
            print(f"[voice] {name} unavailable: {e}", file=sys.stderr)
    raise VoiceError("no TTS provider worked:\n  " + "\n  ".join(errors))


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Synthesize narration for a content JSON.")
    ap.add_argument("json_path")
    ap.add_argument("--out", help="output wav (default output/<date>/voice.wav)")
    ap.add_argument("--allow-test-voice", action="store_true", help="allow offline espeak-ng fallback")
    args = ap.parse_args(argv)
    data = json.loads(Path(args.json_path).read_text(encoding="utf-8"))
    out = Path(args.out or ROOT / load_config()["paths"]["output"] / data["date"] / "voice.wav")
    res = synthesize(data["script"], out, allow_test_voice=args.allow_test_voice)
    out.with_suffix(".json").write_text(json.dumps(res.to_json(), indent=2), encoding="utf-8")
    print(out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
