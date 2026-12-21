#!/usr/bin/env python3
"""
Upgraded cinematic sound design mixer for "The Metal Box Everyone Laughed At" (@mwone_ithenth).
Reads src/words.json + voice/voice_clean.wav and builds:
- Breathing low ocean swell & harbor ambient bed (modulated low-pass noise, ~17 dB under voice)
- Sparse music-box / pizzicato pulse (drops cleanly during the Port Newark rain turn)
- Rich low-end synced SFX: deep harbor foghorn, brass whistle, 3x cargo thuds, clock tick speedup,
  crate smash sub-thump, cash sting, DENIED stamp slam, welding arc crackle, rain & thunder bed,
  hero ISO 1161 twist-lock CLUNK-LOCK, 30-ton container seat sub-thump, Houston diesel rumble +
  air-brake hiss, soft transition whooshes, crisp $0.16 coin bell DING, warm closer resolve.
Masters final public/mix.wav to -14 LUFS integrated, true peak < -1.2 dBTP via ffmpeg loudnorm.
"""
import json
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


def lowpass(sig: np.ndarray, win: int = 48) -> np.ndarray:
    kernel = np.ones(win, dtype=np.float32) / float(win)
    return np.convolve(sig, kernel, mode="same")


def add_tone(buf: np.ndarray, t0: float, dur: float, freq: float, amp: float, decay: float = 4.0, f_end: float = None):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    if i0 >= len(buf) or i0 < 0 or n <= 0:
        return
    n = min(n, len(buf) - i0)
    tt = np.arange(n, dtype=np.float32) / SR
    if f_end is None:
        phase = 2 * np.pi * freq * tt
    else:
        f_inst = np.linspace(freq, f_end, n, dtype=np.float32)
        phase = 2 * np.pi * np.cumsum(f_inst) / SR
    sig = np.sin(phase) * np.exp(-decay * tt) * (1.0 - np.exp(-140.0 * tt))
    buf[i0:i0 + n] += sig * amp


def add_noise(buf: np.ndarray, t0: float, dur: float, amp: float, decay: float = 5.0, lp: int = 1, seed: int = 1):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    if i0 >= len(buf) or i0 < 0 or n <= 0:
        return
    n = min(n, len(buf) - i0)
    rng = np.random.default_rng(seed)
    tt = np.arange(n, dtype=np.float32) / SR
    sig = rng.standard_normal(n).astype(np.float32)
    if lp > 1:
        sig = lowpass(sig, lp)
    sig *= np.exp(-decay * tt) * (1.0 - np.exp(-40.0 * tt))
    buf[i0:i0 + n] += sig * amp


def add_whoosh(buf: np.ndarray, t0: float, dur: float = 0.55, amp: float = 0.08, seed: int = 7):
    i0 = int(t0 * SR)
    n = int(dur * SR)
    if i0 >= len(buf) or i0 < 0 or n <= 0:
        return
    n = min(n, len(buf) - i0)
    rng = np.random.default_rng(seed)
    tt = np.linspace(0.0, 1.0, n, dtype=np.float32)
    env = np.sin(np.pi * tt) ** 1.8
    sig = lowpass(rng.standard_normal(n).astype(np.float32), 28) * env
    buf[i0:i0 + n] += sig * amp


def main():
    voice = read_wav(CLEAN) if CLEAN.exists() else np.zeros(int(SR * 96), dtype=np.float32)
    dur = max(len(voice) / SR + 0.9, (WORDS[-1]["e"] + 0.9) if WORDS else 96.0)
    N = int(dur * SR)
    tt_all = np.arange(N, dtype=np.float32) / SR
    mix = np.zeros(N, dtype=np.float32)
    mix[:len(voice)] += voice

    # 1. Breathing low ocean swell & harbor wind bed (~17 dB under voice)
    rng = np.random.default_rng(42)
    swell_mod = 0.65 + 0.35 * np.sin(2 * np.pi * 0.14 * tt_all)
    ocean = lowpass(rng.standard_normal(N).astype(np.float32), 96) * swell_mod * 0.085
    air = lowpass(rng.standard_normal(N).astype(np.float32), 18) * 0.022
    mix += ocean + air

    # 2. Key word anchors (re-synced automatically to ElevenLabs or Edge TTS!)
    t_whistle = find_word("nice", 1, 6.4)
    t_hoboken = find_word("see", 1, 9.8)
    t_barrels = find_word("barrels", 1, 13.0)
    t_trapped = find_word("trapped", 1, 19.0)
    t_smashed = find_word("smashed", 1, 22.8)
    t_cost = find_word("cost", 1, 23.7)
    t_blocked = find_word("blocked", 1, 40.9)
    t_drydock = find_word("so", 1, 44.2)
    t_welded = find_word("welded", 1, 48.2)
    t_turn = find_word("then", 1, 50.3)
    t_storm = find_word("instead", 1, 64.2)
    t_snapped = find_word("snapped", 1, 65.8)
    t_solid = find_word("solid", 1, 74.8)
    t_houston = find_word("five", 2, 77.6)
    t_trucks = find_word("trucks", 1, 80.3)
    t_sixteen = find_word("sixteen", 1, -1.0)
    if t_sixteen < 0:
        t_sixteen = find_word("16", 1, 99.04)
    t_mega = find_word("cheap", 1, 87.6)

    # 3. Sparse music-box / pizzicato harmonic bed (drops during rain storm turn)
    notes = [261.63, 311.13, 392.00, 349.23, 293.66, 392.00, 466.16, 392.00]
    t = 0.25
    idx = 0
    while t < dur - 1.5:
        if not (t_turn <= t <= t_storm):
            add_tone(mix, t, 0.95, notes[idx % len(notes)], 0.032, decay=3.8)
            if idx % 4 == 0:
                add_tone(mix, t, 1.4, notes[idx % len(notes)] * 0.5, 0.036, decay=2.2)
        t += 0.64
        idx += 1

    # 4. Rich low-end SFX & transitions
    # Deep opening harbor foghorn (sub-bass body + fifth harmonic + air breath)
    add_tone(mix, 0.0, 2.8, 62.0, 0.16, decay=0.75)
    add_tone(mix, 0.0, 2.6, 93.0, 0.09, decay=0.8)
    add_tone(mix, 0.0, 2.4, 124.0, 0.05, decay=0.9)
    add_noise(mix, 0.0, 2.2, 0.04, decay=0.9, lp=40, seed=10)

    # Brass dock boss whistle chirp
    add_tone(mix, t_whistle, 0.18, 2240.0, 0.035, decay=5.0, f_end=2480.0)
    add_tone(mix, t_whistle + 0.2, 0.16, 2320.0, 0.03, decay=6.0, f_end=2080.0)

    # Soft scene transition whooshes
    for k, tw in enumerate([t_hoboken, t_drydock, t_storm, t_houston, t_mega]):
        add_whoosh(mix, max(0.0, tw - 0.18), 0.55, 0.09, seed=20 + k)

    # 3x heavy breakbulk cargo thuds (barrels, crates, sacks)
    for k in range(3):
        add_tone(mix, t_barrels + k * 0.62, 0.28, 72.0, 0.16, decay=11.0, f_end=46.0)
        add_noise(mix, t_barrels + k * 0.62, 0.14, 0.08, decay=14.0, lp=12, seed=30 + k)

    # Clock tick speedup during "seven full days"
    for k in range(7):
        add_tone(mix, t_trapped + k * (0.28 - k * 0.022), 0.05, 1180.0 if k % 2 else 980.0, 0.038, decay=42.0)

    # Shattered crate wood crack + low sub-thump
    add_noise(mix, t_smashed, 0.35, 0.20, decay=9.0, lp=4, seed=2)
    add_tone(mix, t_smashed, 0.28, 86.0, 0.22, decay=11.0, f_end=44.0)

    # Subtle cash register sting on "$5.86 / ton"
    add_tone(mix, t_cost + 0.45, 0.45, 880.0, 0.045, decay=6.0)
    add_tone(mix, t_cost + 0.55, 0.55, 1174.66, 0.04, decay=5.5)

    # DENIED heavy rubber stamp slam
    add_tone(mix, t_blocked, 0.28, 76.0, 0.26, decay=10.0, f_end=42.0)
    add_noise(mix, t_blocked, 0.12, 0.10, decay=18.0, lp=8, seed=11)

    # Drydock welding arc electric crackle + low transformer hum
    add_noise(mix, t_welded, 0.9, 0.085, decay=2.2, lp=3, seed=3)
    add_tone(mix, t_welded, 1.1, 60.0, 0.075, decay=1.8)
    add_tone(mix, t_welded, 1.1, 120.0, 0.04, decay=2.0)

    # Rain storm bed + deep rolling thunder at turn
    rain_i0 = int(t_turn * SR)
    rain_i1 = min(N, int((t_houston) * SR))
    if rain_i1 > rain_i0:
        rn = rain_i1 - rain_i0
        r_sig = lowpass(rng.standard_normal(rn).astype(np.float32), 6) * 0.036
        fade = np.minimum(1.0, np.arange(rn, dtype=np.float32) / (SR * 1.2))
        fade *= np.minimum(1.0, np.arange(rn, 0, -1, dtype=np.float32) / (SR * 1.2))
        mix[rain_i0:rain_i1] += r_sig * fade
    add_noise(mix, t_turn + 0.5, 3.2, 0.22, decay=0.9, lp=64, seed=4)
    add_tone(mix, t_turn + 0.5, 2.2, 52.0, 0.12, decay=1.1, f_end=38.0)

    # HERO ISO 1161 TWIST-LOCK CLUNK-LOCK (deep steel impact + cam detent + snap!)
    add_tone(mix, t_snapped, 0.42, 92.0, 0.30, decay=8.5, f_end=48.0)
    add_noise(mix, t_snapped, 0.14, 0.16, decay=18.0, lp=10, seed=12)
    add_tone(mix, t_snapped + 0.06, 0.18, 480.0, 0.11, decay=18.0)
    add_tone(mix, t_snapped + 0.14, 0.26, 680.0, 0.09, decay=14.0)

    # 30-ton container seat heavy sub-thump
    add_tone(mix, t_solid, 0.48, 58.0, 0.28, decay=6.5, f_end=34.0)
    add_noise(mix, t_solid, 0.28, 0.14, decay=9.0, lp=18, seed=5)

    # Houston dawn low diesel truck rumble + air brake hiss
    add_tone(mix, t_trucks, 2.4, 48.0, 0.095, decay=0.9)
    add_tone(mix, t_trucks, 2.4, 72.0, 0.05, decay=1.0)
    add_noise(mix, t_trucks + 1.1, 0.48, 0.075, decay=5.5, lp=4, seed=14)

    # Crisp $0.16 coin bell DING!
    add_tone(mix, t_sixteen, 1.6, 1046.5, 0.14, decay=2.2)
    add_tone(mix, t_sixteen, 1.6, 1567.98, 0.08, decay=2.8)
    add_tone(mix, t_sixteen, 1.2, 2093.0, 0.04, decay=3.6)

    # Warm closer resolve chord + gentle deep harbor bass note
    add_tone(mix, dur - 2.0, 1.9, 65.41, 0.09, decay=1.2)
    add_tone(mix, dur - 1.9, 1.8, 261.63, 0.075, decay=1.4)
    add_tone(mix, dur - 1.9, 1.8, 329.63, 0.065, decay=1.4)
    add_tone(mix, dur - 1.9, 1.8, 392.00, 0.065, decay=1.4)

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
    print(f"[mix] Wrote mastered audio with low-end SFX -> {OUT_FINAL} ({dur:.2f}s)")


if __name__ == "__main__":
    main()
