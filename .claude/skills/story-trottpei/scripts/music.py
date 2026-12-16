#!/usr/bin/env python3
"""Royalty-free music with ElevenLabs Music (commercial use OK on the paid plan).

usage: python3 -I music.py <workdir> <seconds> ["<prompt>"]
writes: <workdir>/music.mp3
"""
import json, sys, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from elevenkey import key
PROMPT = ("Upbeat energetic summer action-sports track, punchy drums at 125 BPM, bright synth plucks and electric guitar riff, "
          "festive tropical island vibe, instant start with a strong drop at 2 seconds, no vocals, clean ending")
work, secs = Path(sys.argv[1]), float(sys.argv[2])
prompt = sys.argv[3] if len(sys.argv) > 3 else PROMPT
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
                             data=json.dumps({"prompt": prompt, "music_length_ms": int(secs * 1000)}).encode(),
                             headers={"xi-api-key": key(), "Content-Type": "application/json"})
(work / "music.mp3").write_bytes(urllib.request.urlopen(req, timeout=600).read())
print("music.mp3 written")
