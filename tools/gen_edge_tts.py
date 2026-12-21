#!/usr/bin/env python3
"""
Dual-mode narration pipeline:
1) If voice/elevenlabs.mp3 (or .wav) exists -> converts to voice/voice_clean.wav + transcribes exact word timings into src/words.json (faster-whisper).
2) Otherwise -> generates free high-quality narration via edge-tts (default: en-US-AndrewMultilingualNeural, +14% conversational pace) with exact word timings directly into src/words.json!
"""
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "voice"
VOICE_DIR.mkdir(exist_ok=True)
WORDS_OUT = ROOT / "src" / "words.json"
CLEAN_WAV = VOICE_DIR / "voice_clean.wav"

SCRIPT = (
    "In 1956, a trucker bolted fifty-eight metal boxes onto an oil tanker, and every sailor laughed him off the pier. "
    "\"Nice tin cans, pal!\" the dock boss yelled. \"You're hauling empty air!\" "
    "You see, for a thousand years, loading a ship meant chaos. Barrels, crates, burlap sacks — every single piece hauled by hand, swung in rope nets, and stuffed inside the hull. "
    "A ship sat trapped at the dock for seven full days. Stuff vanished. Crates smashed. Just loading the boat cost five dollars and eighty-six cents a ton. "
    "Back in 1937, a trucker named Malcom McLean sat stewing on a Hoboken pier, watching men hoist bales of cotton one tiny hook at a time. "
    "He asked the obvious question: why unpack the truck at all? Just lift the whole box onto the ship. "
    "Shipping bosses didn't even blink. Laws blocked truckers from owning ships. Unions hated the idea. They called him \"the box idiot.\" "
    "So McLean sold his trucking empire, bought a beaten-up World War Two oil tanker, and welded a steel deck right over its pipes. "
    "Then, on April twenty-sixth, 1956, rain clouds rolled over Port Newark. Fifty-eight gleaming thirty-three-foot boxes swung up in under eight hours. "
    "Dock bosses waited for the disaster. \"Wait till the Atlantic hits those things! They'll slide right into the mud!\" Instead, steel twist-locks snapped ninety degrees shut in all four corners. "
    "No rope nets. No unpacking. No wasted hands. One crane lifted thirty tons in seconds, locked it solid to the deck, and stacked the next one flat on top. "
    "Five days later, the ship pulled into Houston. Fifty-eight trucks backed up, caught the boxes, and drove straight out. Cost per ton? SIXTEEN cents. "
    "Not five eighty-six. SIXTEEN cents. One cheap steel box quietly killed a week of misery and rewired the entire planet. "
    "Every shirt, phone, and shoe you own still rides inside that \"idiot's\" tin can."
)


def use_custom_voice(path: Path):
    print(f"[voice] Found user ElevenLabs take: {path}")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(path), "-ar", "48000", "-ac", "1", str(CLEAN_WAV)],
        check=True,
    )
    from faster_whisper import WhisperModel
    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, _ = model.transcribe(
        str(CLEAN_WAV),
        word_timestamps=True,
        initial_prompt="Malcom McLean Hoboken Ideal X Port Newark Houston twist-locks",
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            tok = w.word.strip()
            if tok:
                words.append({"w": tok, "s": round(w.start, 3), "e": round(w.end, 3)})
    WORDS_OUT.write_text(json.dumps(words, indent=2), encoding="utf-8")
    print(f"[voice] Transcribed {len(words)} words -> {WORDS_OUT}")


async def gen_edge_tts():
    import edge_tts
    voice = os.environ.get("EDGE_VOICE", "en-US-AndrewMultilingualNeural")
    rate = os.environ.get("EDGE_RATE", "+28%")
    mp3_path = VOICE_DIR / "edge_raw.mp3"
    print(f"[voice] Generating free Edge TTS ({voice}, rate={rate})...")
    try:
        comm = edge_tts.Communicate(SCRIPT, voice=voice, rate=rate, boundary="WordBoundary")
    except TypeError:
        comm = edge_tts.Communicate(SCRIPT, voice=voice, rate=rate)
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 10_000_000.0
                d = chunk["duration"] / 10_000_000.0
                txt = chunk["text"].strip()
                if txt:
                    words.append({"w": txt, "s": round(s, 3), "e": round(s + d, 3)})
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", "48000", "-ac", "1", str(CLEAN_WAV)],
        check=True,
    )
    if len(words) > 20:
        WORDS_OUT.write_text(json.dumps(words, indent=2), encoding="utf-8")
        print(f"[voice] Saved {len(words)} Edge TTS word timings -> {WORDS_OUT}")
    else:
        print("[voice] Edge TTS returned few boundaries; checking faster-whisper or rescaling existing words.json")
        try:
            use_custom_voice(mp3_path)
        except Exception as exc:
            print(f"[voice] faster-whisper unavailable ({exc}); scaling placeholder words.json to audio duration")
            dur = float(subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(CLEAN_WAV)]
            ).decode().strip())
            cur = json.loads(WORDS_OUT.read_text(encoding="utf-8"))
            old_end = max(1.0, cur[-1]["e"])
            k = (dur - 0.15) / old_end
            for x in cur:
                x["s"] = round(x["s"] * k, 3)
                x["e"] = round(x["e"] * k, 3)
            WORDS_OUT.write_text(json.dumps(cur, indent=2), encoding="utf-8")
            print(f"[voice] Scaled {len(cur)} words to {dur:.2f}s -> {WORDS_OUT}")


def main():
    for candidate in ("elevenlabs.wav", "elevenlabs.mp3", "custom.wav", "custom.mp3"):
        p = VOICE_DIR / candidate
        if p.exists():
            use_custom_voice(p)
            return
    asyncio.run(gen_edge_tts())


if __name__ == "__main__":
    main()
