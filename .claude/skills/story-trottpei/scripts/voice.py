#!/usr/bin/env python3
"""Voice-over with ElevenLabs (Grégory - Dynamic, eleven_v3) + exact word times by forced alignment.

usage: python3 -I voice.py <workdir> "<tagged text>" "<plain text>"
  tagged text: same words with v3 audio tags, e.g. "[excited] Aujourd'hui, ... [impressed] ..."; numbers written in words
  plain text:  the same words without tags (used for alignment and on-screen sync)
writes: <workdir>/voice.mp3, <workdir>/words.json  ([{"w","t","e"}...] seconds)
The key comes from elevenkey.py (file on the server, or the cloud environment's network secret).
"""
import json, subprocess, sys, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from elevenkey import key
VOICE_ID = "ctilxqiD5xHFsAqEwjvS"   # Grégory - Dynamic (French, ElevenLabs library)
KEY = key()
work, tagged, plain = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
work.mkdir(parents=True, exist_ok=True)
body = json.dumps({"text": tagged, "model_id": "eleven_v3",
                   "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.0, "speed": 1.0}}).encode()
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_192",
                             data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
(work / "voice.mp3").write_bytes(urllib.request.urlopen(req, timeout=300).read())
(work / "voice-script.txt").write_text(plain)
out = subprocess.run(["curl", "-sS", "-X", "POST", "https://api.elevenlabs.io/v1/forced-alignment", "-H", "@-",
                      "-F", f"file=@{work / 'voice.mp3'}", "--form-string", f"text={plain}"], capture_output=True, text=True, check=True, input=f"xi-api-key: {KEY}").stdout
words = [{"w": w["text"], "t": round(w["start"], 3), "e": round(w["end"], 3)} for w in json.loads(out)["words"] if w["text"].strip()]
(work / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))
dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(work / "voice.mp3")], capture_output=True, text=True).stdout.strip()
print("voice.mp3", dur, "s")
for w in words: print(f'{w["t"]:6.2f} {w["e"]:6.2f} {w["w"]}')
