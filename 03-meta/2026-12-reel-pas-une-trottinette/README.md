# Reel « Ceci n'est pas une trottinette » (décembre 2026)

Reel / TikTok vertical 1080×1920, 30 i/s, 30 s. Fait avec Remotion (React) et **notre trottinette modélisée en 3D** (Three.js), avec la voix de Grégory.

| Scène | Temps | Fichier |
|---|---|---|
| 1 · Accroche | 0-3 s | `src/scenes/Scene1Accroche.tsx` |
| 2 · Devinette (VTT ? quad ? ville ? c'est quoi ?!) | 3-10 s | `src/scenes/Scene2Devinette.tsx` |
| 3 · Révélation 3D | 10-20 s | `src/scenes/Scene3Revelation3D.tsx` (+ `src/three/`) |
| 4 · Le vrai message | 20-27 s | `src/scenes/Scene4Message.tsx` |
| 5 · Appel à l'action | 27-30 s | `src/scenes/Scene5Action.tsx` |

## Lancer
```bash
npm install          # une seule fois
npm run studio       # aperçu en direct dans le navigateur (on peut y changer les paramètres)
npm run render       # → out/trottpei-reel.mp4 (H.264)
npm run previews     # → out/previews/*.png + out/previews/_controle-zones.jpg
```
Le rendu prend environ 10 min sur un ordinateur sans carte graphique (la 3D est calculée en logiciel).

## Changer les paramètres
Dans `src/Root.tsx`, bloc `PARAMETRES` (ou dans le Studio, panneau de droite) :

| Paramètre | Valeurs | Effet |
|---|---|---|
| `hook` | `'magritte'` / `'pei'` | « Ceci n'est pas une trottinette. » ou « Lé pa in trottinette… lé in TROTT'PÉI ! » |
| `noel` | `true` / `false` | Bandeau orange « 🎁 Idée cadeau de Noël : bons cadeaux disponibles » |
| `PUISSANCE_MOTEURS` | `'1500 W'` (vide = pas affiché) | Affiché à la fin de la 3D |
| `AUTONOMIE` | `'50 km'` (vide = pas affiché) | Idem |
| `voixOff` | `true` / `false` | Joue la voix de Grégory (`voixoff.mp3`, ou `voixoff-pei.mp3` avec `hook: 'pei'`), musique baissée, textes gardés comme sous-titres |

Sans toucher au code : `npx remotion render TrottpeiReel out/reel-pei.mp4 --props='{"hook":"pei","noel":false}'`

## Remplacer un média
Tout est dans `assets/`. Dépose ton fichier **avec le même nom** : une vidéo `.mp4` passe avant la photo `.jpg` du même nom.
Si un média manque, un écran « À REMPLACER : … » s'affiche à sa place.

| Fichier | Plan | Photo de l'album utilisée |
|---|---|---|
| `s1-roue-crantee` | Gros plan roue crantée (scène 1) | n° 25 |
| `s2-vtt` | « Un VTT ? » | n° 16 |
| `s2-quad` | « Un quad ? » | n° 13 |
| `s2-trottinette-ville` | « Une trottinette de ville ? » | n° 22 |
| `s2-suspense-logo` | « Alors c'est quoi ?! » | n° 12 |
| `s4-paysage-volcan` | Paysage (scène 4) | n° 10 |
| `s4-balade-groupe` | Groupe en balade | n° 09 |
| `s4-groupe-vue` | Le groupe admire la vue | n° 03 |
| `s4-grand-sourire` | Grand sourire | n° 06 |
| `logo.png` | Logo de fin (jaune, sans fond) | `00-marque/logos/declinaisons/logo-jaune-transparent.png` |
| `musique.mp3` | Musique (ElevenLabs, libre de droits) | supprime-la pour un reel sans musique |
| `voixoff.mp3` / `voixoff-pei.mp3` | Voix de Grégory (ElevenLabs), calée phrase par phrase sur les scènes | texte : `scripts/voixoff-texte.txt`, calage : `scripts/montage-voix.py` |
| `decal-panneau.png` | Autocollant TROTT'PÉI de la colonne (3D) | généré avec le logo de `00-marque` |
| `sfx/*.mp3` | Bruitages : buzzer, whoosh, impact, suspense, boing (ressort), zap (moteurs), pop | ElevenLabs |

Les photos ne sont **pas** dans le dépôt (règle : pas de photos de clients sur GitHub). Elles viennent de l'album Google Photos « Album partagé » du 02/12/2026 ; numéros ci-dessus = ordre dans l'album.
Le cadrage 9:16 de chaque photo se règle dans `src/media.ts` (`cadrage: '30% 50%'` = on garde plutôt la gauche).

## La trottinette 3D
Modélisée d'après les photos de la flotte (album du 02/12) : cadre vert sauge (colonne inclinée + plateau perforé), panneau vert foncé avec le logo TROTT'PÉI, bande jaune, fourche suspendue à arceau, bras oscillant à boucle et amortisseur à air horizontal (corps noir, bague bleue, molette rouge), pneus 24 × 4.0 à gros crampons, jantes noires à rayons, deux moteurs-moyeux et freins à disque.
Pièces et cotes : `src/three/Trottinette.tsx` et `src/three/timeline.ts`. Déroulé : un tour complet, zoom fourche (elle s'enfonce et rebondit), zoom amortisseur, moteur avant puis arrière qui s'allument, dézoom avec un petit saut et les deux moteurs allumés.

## Changer un texte
Les textes sont écrits en clair dans chaque fichier de scène (`src/scenes/…`). Les couleurs et les zones de sécurité sont dans `src/theme.ts`, le déroulé de la 3D (temps, caméra, ressorts, moteurs) dans `src/three/timeline.ts`.

## Charte
Polices Inter Display Black (+ Italic) et Inter ExtraBold (dans `assets/fonts`), jaune #E3EF26 sur vert profond #003539, vert tropical #B4E214, rouge volcan #C8381E pour les croix et les ressorts, orange #FF6900 seulement pour le bandeau Noël. Aucun texte dans les 250 px du haut ni les 340 px du bas.
