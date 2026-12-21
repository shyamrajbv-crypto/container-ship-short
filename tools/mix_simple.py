#!/usr/bin/env python3
"""
Self-contained procedural audio mixer for "The Metal Box Everyone Laughed At".
No paid sound bank required! Reads src/words.json + voice/voice_clean.wav, builds:
- Sparse curious music-box / plucked harmonic score (drops at Port Newark rain turn, blooms on $0.16!)
- Harbor / storm / dawn ambience bed (16 dB under voice)
- Key synced SFX (ship horn, whistle, crate smash, stamp thud, welding crackle, thunder, hero twist-lock clunk, $0.16 bell ding)
Masters final public/mix.wav to -14 LUFS integrated, true peak < -1 dBTP via ffmpeg loudnorm.
"""
import json
import math
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
WORDS = json.loads((ROOT / "src" / "words.json").read_text(encoding="utf-8"))
CLEAN = ROOT / "voice" / "voice_clean.wav"
OUT_RAW = ROOT / "voice" / "mix_raw.wav"
OUT_FINAL = ROOT / "public" / "mix.wav"
OUT_FINAL.parent.mkdir(exist_ok=True)


def find_word(word: str, occ: int = 1, default: float = 0.0) -> float:
    key = "".join(ch for ch in word.lower() if ch.isalnum())
    seen = 0
    for w in WORDS:
        cur = "".join(ch for ch in w["w"].lower() if ch.isalnum())
        if cur == key:
            seen += 1
            if seen == occ:
                return float(w["s"])
    return default


def read_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), "rb") as wf:
        frames = wf.readframes(wf.getnframes())
        arr = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
        if wf.getnchannels() == 2:
            arr = arr.reshape(-1, 2).mean(axis=1)
        return arr


def add_tone(buf: np.ndarray, t0: float, dur: float, freq: float, amp: float, decay: float = 4.0):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    n = min(n, len(buf) - i0)
    tt = np.arange(n, dtype=np.float32) / SR
    sig = np.sin(2 * np.pi * freq * tt) * np.exp(-decay * tt) * (1 - np.exp(-120 * tt))
    buf[i0:i0 + n] += sig * amp


def add_noise(buf: np.ndarray, t0: float, dur: float, amp: float, decay: float = 5.0, seed: int = 1):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    n = min(n, len(buf) - i0)
    rng = np.random.default_rng(seed)
    tt = np.arange(n, dtype=np.float32) / SR
    sig = rng.standard_normal(n).astype(np.float32) * np.exp(-decay * tt)
    buf[i0:i0 + n] += sig * amp


def main():
    voice = read_wav(CLEAN) if CLEAN.exists() else np.zeros(int(SR * 90), dtype=np.float32)
    dur = max(len(voice) / SR + 0.9, (WORDS[-1]["e"] + 0.9) if WORDS else 90.0)
    N = int(dur * SR)
    mix = np.zeros(N, dtype=np.float32)
    mix[:len(voice)] += voice

    # Sparse harbour wind/surf bed (gentle, ~17 dB under voice)
    rng = np.random.default_rng(42)
    raw_bed = rng.standard_normal(N).astype(np.float32)
    # simple moving-average lowpass for warm ocean rumble
    bed = np.convolve(raw_bed, np.ones(48, dtype=np.float32) / 48.0, mode="same")
    mix += bed * 0.032

    # Key word anchors
    t_turn = find_word("Then", 1, 48.6)
    t_smashed = find_word("smashed", 1, 21.6)
    t_blocked = find_word("blocked", 1, 38.8)
    t_welded = find_word("welded", 1, 46.5)
    t_snapped = find_word("snapped", 1, 61.2)
    t_solid = find_word("solid", 1, 69.2)
    t_sixteen = find_word("SIXTEEN", 1, 80.2)

    # Sparse music-box / pizzicato pulse (drops cleanly around turn 48.5–56s)
    notes = [261.63, 311.13, 392.00, 349.23, 293.66, 392.00, 466.16, 392.00]
    t = 0.25
    idx = 0
    while t < dur - 1.2:
        if not (t_turn <= t <= t_turn + 7.5):
            add_tone(mix, t, 0.95, notes[idx % len(notes)], 0.038, decay=3.6)
            if idx % 4 == 0:
                add_tone(mix, t, 1.3, notes[idx % len(notes)] * 0.5, 0.032, decay=2.4)
        t += 0.62
        idx += 1

    # Synced SFX hits
    # Opening deep ship horn
    add_tone(mix, 0.0, 2.2, 78.0, 0.14, decay=0.9)
    add_tone(mix, 0.0, 2.2, 117.0, 0.07, decay=0.9)
    # Crate smash
    add_noise(mix, t_smashed, 0.35, 0.22, decay=9.0, seed=2)
    add_tone(mix, t_smashed, 0.18, 95.0, 0.18, decay=16.0)
    # DENIED rubber stamp thud
    add_tone(mix, t_blocked, 0.22, 82.0, 0.22, decay=14.0)
    # Welding crackle
    add_noise(mix, t_welded, 0.7, 0.09, decay=2.5, seed=3)
    # Rain thunder roll at turn
    add_noise(mix, t_turn + 0.6, 2.4, 0.16, decay=1.3, seed=4)
    # HERO TWIST-LOCK CLUNK-LOCK
    add_tone(mix, t_snapped, 0.32, 110.0, 0.30, decay=10.0)
    add_tone(mix, t_snapped + 0.05, 0.25, 520.0, 0.12, decay=14.0)
    # Solid container seat thud
    add_tone(mix, t_solid, 0.38, 66.0, 0.26, decay=8.0)
    add_noise(mix, t_solid, 0.25, 0.14, decay=10.0, seed=5)
    # $0.16 bright coin bell DING!
    add_tone(mix, t_sixteen, 1.4, 1046.5, 0.16, decay=2.4)
    add_tone(mix, t_sixteen, 1.4, 1567.98, 0.09, decay=3.0)
    # Warm closer resolve chord
    add_tone(mix, dur - 1.6, 1.5, 261.63, 0.08, decay=1.6)
    add_tone(mix, dur - 1.6, 1.5, 329.63, 0.07, decay=1.6)
    add_tone(mix, dur - 1.6, 1.5, 392.00, 0.07, decay=1.6)

    # Save raw float->int16 wav, then loudnorm to -14 LUFS / -1 dBTP
    peak = max(1e-6, float(np.max(np.abs(mix))))
    mix = mix / max(1.0, peak * 1.05)
    pcm = (np.clip(mix, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(str(OUT_RAW), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    subprocess.run([
        "ffmpeg", "-y", "-i", str(OUT_RAW),
        "-af", "loudnorm=I=-14:TP=-1.2:LRA=4",
        "-ar", "48000", "-ac", "2", str(OUT_FINAL),
    ], check=True)
    print(f"[mix] Wrote mastered audio -> {OUT_FINAL} ({dur:.2f}s)")


if __name__ == "__main__":
    main()
