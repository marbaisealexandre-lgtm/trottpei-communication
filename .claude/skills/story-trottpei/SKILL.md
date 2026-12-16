---
name: story-trottpei
description: "Make a Trott'Péi video (vertical story or short reel, 10-20 s) from the day's photos and videos in Immich (Alexandre's own server) and his short account of the day, in the exact house style: real footage cut on the voice, punchy text pops, lime/orange tags, white flash + punch zoom on every cut, green hearts, big TOP-style finale, end card with the Trott'Péi logo, Grégory's ElevenLabs voice and royalty-free punchy music, then delivered through PlugKit (phone link) and published on request. Use whenever Alexandre says 'story Trott'Péi', 'fais la story de la balade d'aujourd'hui', 'fais-moi la vidéo de la balade', or asks to change the house style ('plus de cœurs à partir de maintenant')."
---

# Story Trott'Péi

Trott'Péi (TROTT'PÉI) runs guided all-terrain electric scooter balades in La Réunion. Owner: Alexandre. He speaks
French; answer in French, short and plain. He works from his phone: always hand him a PlugKit link to open the video.

Before anything, read `preferences.md` at the repository root. It holds his standing choices and overrides this file.

## What he sends
- Which balade: usually "aujourd'hui" or a date. The media are in Immich on his server. He no longer uses Google Photos.
- A few words: who came (company, family...), what was great, partners to thank (e.g. la Saga du Rhum, notre partenaire,
  départ depuis son parking).
If who came is missing, ask for it in one line. Never invent facts (numbers, names, places) he did not give or the images do not show.

## Where things are (his Windows server, reached through the Claude desktop app's device tools)
- Originals, READ-ONLY: `D:\Immich\library`, one folder per day: `library\admin\YYYY\MM\DD`. Each file has an `.xmp` with its tags
  (Lieu/..., Moment/Action trott, Moment/Descente, Emotion/Sourire, Convivial/..., Source/Drone...).
- ElevenLabs key: `D:\TROTT-PEI\_CLES` (read-only). `elevenkey.py` finds it. Never print it, never ask for it in the chat.
- Finished videos: `D:\TROTT-PEI\STORIES`, named `YYYY-MM-DD Lieu Groupe story.mp4`.
Ask once for these three folders (device_request_folder_access: the first two read-only). Never ask for the whole disk.
No device tools, or the server does not answer: ask him to check that the server is on with the Claude app open. Only if he sends
a photos.app.goo.gl link himself, use `gphotos.py <album_url> <work>` instead of `immich.py`.

## Two machines
- **Server shell** (device_bash): `git clone --depth 1` this repository into `~/w`, then run `immich.py`, `voice.py`, `music.py` and
  `story.py --base`: the 4K originals never leave the server. A call stops at 180 s and kills background jobs: one script per call.
- **Cloud workspace** (Bash): `story.py --finish` (texts, sound, end card). Bring over only `.base.mp4`, `voice.mp3`, `music.mp3` and
  `spec.json` (copy them to `STORIES\_travail_<date>` first, then device_stage_files).

## Steps (all scripts in `scripts/`, run with `python3 -I`, never write media in the repo)
1. **Day folder**: `immich.py ~/mnt/library/library/admin/YYYY/MM/DD <work>` → tag list, and one small contact sheet per useful video
   (timestamps burned in) + `photos.jpg`. Clips without a useful tag are skipped. Run it again if the time limit cuts it.
   To spend fewer tokens, look at the drone sheets, the photos and the clips tagged Action trott / Sourire first; open the others only
   if a moment is missing. Two balades the same day: use the hours in the file names to keep the right group.
2. **Pick 8-10 moments**, 0.7-2.5 s each in the final cut (source sped up 1.1-1.6x, drone fly-overs up to 2.6x).
   **Drone first** (about 7 shots out of 9): the group in front of the volcano, close follow shots, orbits. Then smiles and faces close to the
   camera, action, POV. ALWAYS end on the best group photo, then one big smile or a wave. Skip blurry, pocket and ground shots,
   number plates and alcohol. Drone video is horizontal: set `x` (0..1) on each clip to keep the people in the vertical frame, and check
   the crops on stills before rendering. Put the original's absolute path in `src` / `photo`.
3. **Voice text**: 35-45 words in French from his story, warm and energetic, spoken style, structure:
   hook ("Aujourd'hui, ...") → what made it special → the activity in a rhythmic list → thanks → "c'était vraiment top !".
   Tone: natural and conspiratorial, never infomercial ("téléachat"): no hard-sell words, few [excited] tags.
   Always give him the text with the finished video, and ask him to check how names are pronounced.
   `voice.py <work> "<tagged>" "<plain>"` (tags: [excited] [impressed] [quickly], numbers in words) → voice.mp3 +
   words.json with exact word times. Check the take by ear if whisper is available; regenerate whole if a word is off.
4. **Music**: `music.py <work> <video_seconds+1>` (default prompt = the house punchy track).
5. **Spec**: write `<work>/spec.json` (format in `scripts/story.py` header; full example `examples/apprentis-auteuil/spec.json`).
   Times are final-video seconds; voice starts at 0.3 s, so a word at t in words.json lands at t+0.3.
   One clip per voice beat; cut ON the beat word. Text items: a lime tag + white line for the opener; brand/partner
   name in lime; one orange tag for the emotional peak; one big "huge" word; thanks with a heart; finale "c'était /
   vraiment / TOP !" tag. Keep text between y 270 and 1100 (Instagram covers the top 250 and the bottom 340 px)
   and NEVER over a face: put it in the sky, or lower on the body for the final TOP !.
6. **Render**: `story.py <work>/spec.json --base` on the server, then `--finish` in the cloud workspace (1-2 min each, ≈22 MB). Then look at 6-8 frames (ffmpeg select + tile) and fix overlaps.
7. **Deliver**: PlugKit `create_media_upload` → `curl -T <mp4> <apiUploadUrl>` → `check_media_upload` → give him the
   `mediaUrl` (opens on his phone), send the file, and save it in `D:\TROTT-PEI\STORIES`. Publishing only on his explicit go, with one caption per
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

## House style (encoded in story.py: change it there, never per video)
- Fonts: Inter Display Black Italic (big text), Inter Display Black (tags), Inter ExtraBold (end card). In `assets/fonts`.
- Colours: teal #003539, lime #B5E61D, orange #FF6900, heart green #2BB673, white text with soft shadow.
- Motion: tags pop with overshoot and a slight tilt; text rises in; punch zoom 1.12→1 and a 3-frame white flash on
  every cut; hearts beat; end card wipes up in teal, logo pops, "Explorez La Réunion autrement" + "trott-pei.com".
- Sound: Grégory (ElevenLabs id ctilxqiD5xHFsAqEwjvS, eleven_v3), music ducked under the voice, loudness -14 LUFS.

## When he asks for a change
Ask yourself: this video only, or from now on? ("à partir de maintenant", "toujours", "jamais" = from now on.)
- This video only: change the spec and re-render.
- From now on: change `scripts/story.py` (style) or this file (method), add one line to `preferences.md`
  in his words, test by rebuilding `examples/apprentis-auteuil` if its media is available, commit with a clear French
  message and push. To undo: `git revert` the commit he names ("reviens à la version d'avant").

## Environment needs
Network: github.com, api.elevenlabs.io, api.plugkit.co (allowed in his Claude settings, Capacités > Sites web autorisés).
In Claude Code's Default environment the ElevenLabs key is a network secret: `elevenkey.py` falls back to it.
Tools: ffmpeg, Python 3 with Pillow. PlugKit connector for upload and publishing.
