---
name: souvenir-trottpei
description: "Make the Trott'Péi souvenir film of one balade (3-4 min, sent to the clients after the outing) in two formats, 9:16 and 16:9, from the shared Google Photos album and Alexandre's account of the day: big animated 'BALADE TROTT'PÉI' opening with the island outline, a timeline of the day (départ at what time, each pause, retour) with times taken from the photos, dynamic house-style editing (flash + punch zoom, slides, a picture coming over another, three-image split screens that grow in turn), every participant shown at least once, best group photo at the end, then the Trott'Péi end card. Use whenever Alexandre says 'vidéo souvenir', 'film de la balade pour les clients', 'la vidéo longue', or sends an album asking for the souvenir. Not for the 10-20 s story (that is story-trottpei)."
---

# Souvenir Trott'Péi

Trott'Péi (TROTT'PÉI): guided all-terrain electric scooter balades in La Réunion. Owner: Alexandre. Answer in French,
short and plain. He works from his phone: always hand him PlugKit links to open the videos.

Before anything, read `preferences.md` at the repository root. It holds his standing choices and overrides this file.
Never put client photos or videos in the repository: work in the session scratchpad.

## What he sends
- The shared Google Photos album link (photos.app.goo.gl/...), usually about 60 photos and videos.
- The day in a few lines: which balade, the date, who came (group name, first names if he gives them), and **where the
  pauses were**, in order. The times come from the photos (step 2); he can correct them.
If the pauses are missing, ask for them in one line. Never invent facts (names, places, times, numbers).

## Steps (scripts: `scripts/` here, plus the story scripts in `../story-trottpei/scripts/`; run with `python3 -I`)
1. **Album**: `../story-trottpei/scripts/gphotos.py <album_url> <work>` → raw/, px/, one contact sheet per video and
   `sheets/photos.jpg`. Read EVERY sheet once; the same viewing serves the story if he wants both (do them in one session).
2. **Times**: `scripts/times.py <work> --fetch` → `times.json` (taken time of each file, Réunion time). Match each pause
   he named to the files taken there (time + what you see). Times on screen are written like "6h10". A time marked
   `guess` is never shown without his OK; if the départ time is only a guess, ask him in one line.
3. **Cast**: from the sheets, list every participant (helmet, jacket, hair…) with the files where the face is clear and
   smiling. Each person must appear clearly at least once (≥1.5 s or in a picture-over-picture card). Tick the list off
   against the spec before rendering. Ends on the best group photo, then one big smile.
4. **Storyboard** for 180-240 s:
   - `title` 5-6 s on the best wide scenery shot: kicker "BALADE", "TROTT'PÉI" letter by letter, the balade name, the
     date written out ("samedi 22 novembre 2026"), the group ("avec la team …").
   - **Départ** 15-25 s: a `step` item (time + place) on the first shot, then briefing, helmets, first metres, smiles.
   - **One act per pause**, 25-45 s each: the ride there (POV, action, sped 1.2-1.5x), the spot (calm scenery 3-4 s,
     one `trio`), the people (faces, a `pip`). The act opens with its `step` item (time + place of the pause).
   - **Retour + finale** ~15 s: `step` "Retour …", best group photo, big smile, "c'était / vraiment / TOP !".
   - `end` 5 s, line "Merci d'avoir roulé avec nous !" (or his words).
   Rhythm: shots 1.5-4 s; `flash` cuts inside an act, `slide`/`zoom`/`fade` between acts; a `trio` every 40-60 s (4-5
   max); 4-6 `pip`s; never the same source twice in a row; long videos can feed several moments. Text tells HIS story
   in a few words per beat (lime tag + white line, an orange tag for the emotional peak, hearts for thanks), on about one
   shot in three: let the scenery breathe. Place text with `pos` + `line`, never pixels; both formats come from one spec.
5. **Music**: `../story-trottpei/scripts/music.py <work> <seconds+2> "Warm uplifting cinematic travel track, acoustic
   guitar and light percussion building to an energetic tropical groove, island adventure feeling, no vocals, gentle ending"`.
   If the API refuses the length, ask for the longest it accepts: `souvenir.py` loops it and fades out the end.
   No voice by default (music only). If he asks for a voice, use `../story-trottpei/scripts/voice.py` for a short intro.
6. **Spec + render**: write `<work>/souvenir.json` (format in the header of `scripts/souvenir.py`), then
   `scripts/souvenir.py <work>/souvenir.json` (both formats, ≈7-8 min for 3.5 min of film). Check each format with a
   contact sheet (`ffmpeg -i X.mp4 -vf "fps=0.5,scale=270:-2,tile=10x10" -frames:v 1 sheet.jpg`): text over faces,
   overlaps, a missing participant, a dull stretch. Fix the spec and re-render only the format that needs it
   (`--format v` or `--format h`).
7. **Deliver**: PlugKit `create_media_upload` → `curl -T <mp4> <apiUploadUrl>` → `check_media_upload`, for both files.
   Give him the two `mediaUrl` links (9:16 for phones and WhatsApp, 16:9 for computer and TV) and a short ready-to-send
   message for the client in his usual warm tone. These films show clients' faces: never publish them on the networks
   unless he says the client agreed.

## House style (encoded in `scripts/souvenir.py`: change it there, never per video)
Same identity as the story: Inter Display Black / Black Italic and Inter ExtraBold (`assets/fonts`); teal #003539, lime
#B5E61D, orange #FF6900, heart green #2BB673; tags pop with overshoot and a slight tilt; punch zoom 1.12→1 + white flash
on every `flash` cut; island outline (`assets/island.txt`) drawn in lime on the opening; timeline rail of the day under
each step (past stops lime, current one pulsing); end card wipes up in teal with the island, the logo,
"Explorez La Réunion autrement" and "trott-pei.com". In 16:9 a vertical phone video gets a blurred background
instead of a crop. Video 30 fps, music at -14 LUFS.

## When he asks for a change
This video only, or from now on? ("à partir de maintenant", "toujours", "jamais" = from now on.)
- This video only: change the spec and re-render.
- From now on: change `scripts/souvenir.py` (style) or this file (method), add one line to `preferences.md` in his
  words, commit with a clear French message and push. To undo: `git revert` the commit he names.

## Environment needs
Same as story-trottpei (Google Photos hosts, api.elevenlabs.io, api.plugkit.co; ffmpeg, Python 3 with Pillow).
