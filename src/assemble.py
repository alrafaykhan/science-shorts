"""Final FFmpeg merge: silent video + captions + voice + music (+ optional transition SFX).

Audio levels:
  voice  -> loudness-normalised to `audio.voice_lufs` (default -14 LUFS, the Shorts norm)
  music  -> normalised to voice_lufs + music_db_under_voice (default -20 dB under the voice),
            looped/trimmed to length with fade in/out
  sfx    -> a transition sound (assets/sfx/transition*.*) at each scene change, if present
"""
from __future__ import annotations

import random
import subprocess
import sys
from pathlib import Path

from .config import ROOT

AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"}


def pick_music(cfg: dict, seed: int) -> Path | None:
    d = ROOT / cfg["audio"]["music_dir"]
    tracks = sorted(p for p in d.glob("*") if p.suffix.lower() in AUDIO_EXT)
    return random.Random(seed).choice(tracks) if tracks else None


def pick_sfx(cfg: dict, seed: int) -> Path | None:
    d = ROOT / cfg["audio"]["sfx_dir"]
    tracks = sorted(p for p in d.glob("transition*") if p.suffix.lower() in AUDIO_EXT)
    return random.Random(seed + 1).choice(tracks) if tracks else None


def assemble(video: Path, voice: Path, ass: Path, out: Path, cfg: dict, *, total: float,
             scene_starts: list[float], seed: int, voice_offset: float = 0.0,
             music: Path | None = None) -> Path:
    a = cfg["audio"]
    voice_lufs = a.get("voice_lufs", -14)
    music_lufs = voice_lufs + a.get("music_db_under_voice", -20)
    music = music or pick_music(cfg, seed)
    sfx = pick_sfx(cfg, seed)
    if music is None:
        print(f"[assemble] no music in {a['music_dir']}/ — rendering without music", file=sys.stderr)

    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(video.resolve()), "-i", str(voice.resolve())]
    fc = []
    mix = []
    delay = int(voice_offset * 1000)
    fc.append(f"[1:a]loudnorm=I={voice_lufs}:TP=-1.5:LRA=11,aresample=44100,"
              f"adelay={delay}|{delay},apad[voice]")
    mix.append("[voice]")
    idx = 2
    if music is not None:
        cmd += ["-stream_loop", "-1", "-i", str(music.resolve())]
        fade_out = max(0.0, total - 1.5)
        fc.append(f"[{idx}:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,aresample=44100,"
                  f"loudnorm=I={music_lufs}:TP=-6:LRA=11,"
                  f"afade=t=in:d=0.6,afade=t=out:st={fade_out:.3f}:d=1.5[music]")
        mix.append("[music]")
        idx += 1
    changes = [s for s in scene_starts if s > 0.05]
    if sfx is not None and changes:
        cmd += ["-i", str(sfx.resolve())]
        n = len(changes)
        fc.append(f"[{idx}:a]aresample=44100,volume={a.get('sfx_volume', 0.35)},asplit={n}"
                  + "".join(f"[s{i}]" for i in range(n)))
        for i, s in enumerate(changes):
            ms = max(0, int((s - 0.12) * 1000))
            fc.append(f"[s{i}]adelay={ms}|{ms}[sd{i}]")
            mix.append(f"[sd{i}]")
        idx += 1
    if len(mix) > 1:
        fc.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=longest,"
                  f"atrim=0:{total:.3f},alimiter=limit=0.95[aout]")
    else:
        fc.append(f"[voice]atrim=0:{total:.3f},alimiter=limit=0.95[aout]")
    fonts = ROOT / "assets" / "brand" / "fonts"
    fontsdir = f":fontsdir='{fonts}'" if fonts.is_dir() else ""
    fc.append(f"[0:v]ass='{ass.name}'{fontsdir}[vout]")

    cmd += ["-filter_complex", ";".join(fc), "-map", "[vout]", "-map", "[aout]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-r", str(cfg["video"]["fps"]), "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
            "-t", f"{total:.3f}", "-movflags", "+faststart", str(out.resolve())]
    subprocess.run(cmd, check=True, cwd=ass.parent)  # cwd so the ass filename needs no escaping
    return out
