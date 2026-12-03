---
name: story-trottpei
description: "Make a Trott'Péi video (vertical story or short reel, 10-20 s) from a shared Google Photos album of a balade and the owner's short account of the day, in the exact house style: real footage cut on the voice, punchy text pops, lime/orange tags, white flash + punch zoom on every cut, green hearts, big TOP-style finale, end card with the Trott'Péi logo, Grégory's ElevenLabs voice and royalty-free punchy music, then delivered through PlugKit (phone link) and published on request. Use whenever Alexandre says 'story Trott'Péi', 'fais-moi la vidéo de la balade', sends a photos.app.goo.gl link with a story of a sortie, or asks to change the house style ('plus de cœurs à partir de maintenant')."
---

# Story Trott'Péi

Trott'Péi (TROTT'PÉI) runs guided all-terrain electric scooter balades in La Réunion. Owner: Alexandre. He speaks
French; answer in French, short and plain. He works from his phone: always hand him a PlugKit link to open the video.

Before anything, read `preferences.md` at the repository root. It holds his standing choices and overrides this file.

## What he sends
- A shared Google Photos album link (photos.app.goo.gl/...).
- A few sentences about the day: who came, which balade (Volcan, Dimitile, Littoral/Saint-Pierre), what was great,
  partners to thank (e.g. la Saga du Rhum, notre partenaire, départ depuis son parking).
If the story is missing, ask for it in one line. Never invent facts (numbers, names, places) he did not give.

## Steps (all scripts in `scripts/`, run with `python3 -I`, workdir in the session scratchpad, never in the repo)
1. **Album**: `gphotos.py <album_url> <work>` → downloads everything, proxies, one contact sheet per video
   (`sheets/sheet_NN.jpg`, a frame per second with timestamps) and `sheets/photos.jpg`. Read EVERY sheet.
2. **Pick 8-10 moments**, 0.7-2.5 s each in the final cut (source sped up 1.2-1.6x): smiles and faces close to camera,
   action (stairs, cane fields with sprinklers, tree alleys, POV), scenery (sea, cirques, volcano), and ALWAYS end on
   the best group photo then one big smile. Skip blurry, pocket and ground shots. Note them as src/from/to.
3. **Voice text**: 35-45 words in French from his story, warm and energetic, spoken style, structure:
   hook ("Aujourd'hui, ...") → what made it special → the activity in a rhythmic list → thanks → "c'était vraiment top !".
   Tone: natural and conspiratorial, never infomercial ("téléachat"): no hard-sell words, few [excited] tags.
   Show it to him only if he asked to validate; otherwise go.
   `voice.py <work> "<tagged>" "<plain>"` (tags: [excited] [impressed] [quickly], numbers in words) → voice.mp3 +
   words.json with exact word times. Check the take by ear if whisper is available; regenerate whole if a word is off.
4. **Music**: `music.py <work> <video_seconds+1>` (default prompt = the house punchy track).
5. **Spec**: write `<work>/spec.json` (format in `scripts/story.py` header; full example `examples/apprentis-auteuil/spec.json`).
   Times are final-video seconds; voice starts at 0.3 s, so a word at t in words.json lands at t+0.3.
   One clip per voice beat; cut ON the beat word. Text items: a lime tag + white line for the opener; brand/partner
   name in lime; one orange tag for the emotional peak; one big "huge" word; thanks with a heart; finale "c'était /
   vraiment / TOP !" tag. Keep text between y 380 and 900 (Instagram covers the top 250 and the bottom 340 px).
6. **Render**: `story.py <work>/spec.json` (≈2 min). Then look at 6-8 frames (ffmpeg select + tile) and fix overlaps.
7. **Deliver**: PlugKit `create_media_upload` → `curl -T <mp4> <apiUploadUrl>` → `check_media_upload` → give him the
   `mediaUrl` (opens on his phone) and send the file. Publishing only on his explicit go, with one caption per
   network (Instagram, Facebook, TikTok public), hashtags always including #TrottPei, #LaReunion, #974,
   #TrottinetteElectrique (+ partner and group tags). Never tag an account he did not name.
8. **Story or reel: ALWAYS ask before publishing**, every time, even when he just says "publie" — one line:
   « En story ou en reel ? (Insta / Facebook) ». "Story" in his request means a real story (`asStory: true`,
   no caption, 24 h), never a reel. TikTok has no story: ask whether to post it there too.
   **Cover (thumbnail) on every reel / TikTok**: always a frame of the video where the big headline is on screen
   (e.g. "Artiste mystère…", "Invité très spécial 👀", the big "huge" word), ideally on the group photo or a big smile,
   never a transition, flash or text-less frame. Pick the time from the spec's text items, check the frame by eye
   (ffmpeg -ss), save it as `cover.jpg`, upload it with `create_media_upload`, pass it as `mediaItems[].thumbnail`
   (Instagram/Facebook reel) and `coverTimestampMs` of that frame (TikTok and reel).
   Show him the cover with the video link before publishing.
   `scripts/cover.py <photo|video> cover.jpg "Ligne 1|Ligne 2" [--t sec] [--x 0.5] [--y 400] [--tag "…"] [--size big|mid|huge]`
   draws the headline on a photo or a frame of the video in the house style (yellow #E3EF26 by default), keeps it in the
   centre band visible in the profile grid (y 260-1680), and also writes `cover-4x5.jpg` (480x600) for the cockpit card.

## House style (encoded in story.py: change it there, never per video)
- Fonts: Inter Display Black Italic (big text), Inter Display Black (tags), Inter ExtraBold (end card). In `assets/fonts`.
- Colours: teal #003539, lime #B5E61D, orange #FF6900, heart green #2BB673, white text with soft shadow.
- Motion: tags pop with overshoot and a slight tilt; text rises in; punch zoom 1.12→1 and a 3-frame white flash on
  every cut; hearts beat; end card wipes up in teal, logo pops, "Explorez La Réunion autrement" + "trott-pei.com".
- Sound: Grégory (ElevenLabs id ctilxqiD5xHFsAqEwjvS, eleven_v3), music ducked under the voice, loudness -14 LUFS.
- Options in a spec: tag style / text colour `yellow` (#E3EF26, signature colour), emoji in any text (Noto Color Emoji),
  `"ambient": 1.0` to keep the clips' own sound (a photo borrows some with `"amb": {"src", "from"}`), `"music_volume"`,
  `"lufs"`. Before keeping ambient sound, transcribe it (ElevenLabs speech-to-text) and skip clips where clients talk
  or say names.

## When he asks for a change
Ask yourself: this video only, or from now on? ("à partir de maintenant", "toujours", "jamais" = from now on.)
- This video only: change the spec and re-render.
- From now on: change `scripts/story.py` (style) or this file (method), add one line to `preferences.md`
  in his words, test by rebuilding `examples/apprentis-auteuil` if its media is available, commit with a clear French
  message and push. To undo: `git revert` the commit he names ("reviens à la version d'avant").

## Environment needs (already set on his Default cloud environment)
Network: photos.app.goo.gl, photos.google.com, lh3.googleusercontent.com, video-downloads.googleusercontent.com,
api.elevenlabs.io (key saved as a network secret, header xi-api-key: send "proxy-injected"), api.plugkit.co.
Tools: ffmpeg, Python 3 with Pillow. PlugKit connector for upload and publishing.
