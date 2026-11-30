# Charte graphique TROTT'PÉI (v4)

La base reste la **charte v3** réalisée par Yello (`charte-graphique-v3-originale.pdf`). La v4, décidée par Alex en novembre 2026, change trois choses :
1. Le **jaune #E3EF26** devient la couleur signature : c'est celui du camion floqué et des tee-shirts, celui que les gens voient en vrai.
2. Le logo garde sa forme, mais il a désormais des **déclinaisons officielles** : jaune, blanc, vert profond et noir.
3. Une **extension réseaux** reprend le style des stories : orange émotion et typo punchy.

L'identité voulue est **dynamique, sportive, moderne et premium, jamais chargée**.

---

## 1. Logo

Le logo original ne change pas (TROTT' avec l'île dans le O, guidon sur le T, « péi » manuscrit). Seule sa couleur s'adapte au support.

| Déclinaison | Fichier (`logos/declinaisons/`) | Quand l'utiliser |
|---|---|---|
| **Jaune sur vert profond** (version signature) | `logo-jaune-fond-vert-profond.png` | Photo de profil, couvertures, fin de vidéo, goodies |
| **Jaune** (transparent) | `logo-jaune-transparent.png` | Sur photo sombre ou sur fond vert profond |
| **Blanc** | `logo-blanc-transparent.png`, `logo-blanc-fond-vert-profond.png` | Sur photo, en version sobre ou premium |
| **Vert profond** | `logo-vert-profond-transparent.png`, `…-fond-jaune.png`, `…-fond-sable.png` | Sur fond clair, devis, documents |
| **Noir** | `logo-noir-transparent.png` | Impression monochrome, gravure, tampon |

Le **sigle** (l'île + le guidon) existe dans les mêmes déclinaisons (`sigle-…`). On l'utilise pour la photo de profil, le favicon, un filigrane ou les petits formats.

Les fichiers d'origine (vert #7EB928) restent dans `logos/` pour l'historique : on ne les utilise plus pour les nouveaux supports.

> Les déclinaisons sont des PNG haute définition (2363 px). Pour l'impression grand format (bâche, flocage), il faut demander à un graphiste les mêmes couleurs en vectoriel à partir du fichier `.ai`.

**Interdits** : déformer le logo, changer ses proportions, ajouter une ombre, un contour ou un dégradé, réorganiser ses éléments, le poser sur un fond chargé sans flou derrière, l'utiliser trop petit, mettre du texte dans sa zone de protection (la hauteur du T de TROTT, tout autour).

---

## 2. Couleurs

| Rôle | Nom | Hex | RVB | CMJN | Usage |
|---|---|---|---|---|---|
| **Signature** | Jaune TROTT'PÉI | `#E3EF26` | 227·239·38 | 19·0·100·0 | Logo, accents, boutons, étiquettes, camion, tee-shirts |
| **Premium** | Vert profond | `#003539` | 0·53·57 | 94·60·60·55 | Fonds, titres, fin de vidéo, documents entreprises |
| **Secondaire** | Vert lime | `#B4E214` | 180·226·20 | 41·0·100·0 | Dégradés avec le jaune, mots-clés secondaires |
| **Douceur** | Sable | `#EEE8D9` | 238·232·217 | 5·6·15·0 | Fonds clairs, respiration |
| Nature | Vert kaki | `#5C6C51` | 92·108·81 | 65·40·74·24 | Textile, fonds nature (avec parcimonie) |
| Texte | Noir | `#000000` | 0·0·0 | 75·68·67·90 | Texte courant |

**Le duo de base** : jaune #E3EF26 sur vert profond #003539. C'est la combinaison la plus reconnaissable, la plus lisible et la plus premium.

### Extension réseaux (style des stories)
| Nom | Hex | Règle |
|---|---|---|
| **Orange émotion** | `#FF6900` | Un seul élément par visuel : le moment fort, une promo, « dernières places ». Jamais en fond, jamais pour le logo. |
| **Vert cœur** | `#2BB673` | Uniquement pour les cœurs animés des stories. |

**Proportions sur un visuel** : 60-70 % de photo, 20 % de vert profond ou de sable, 10 % de jaune, 5 % d'orange au maximum. Un visuel ne mélange jamais plus de 3 couleurs de la palette.

> **Stories vidéo** : elles utilisent aujourd'hui le lime (#B5E61D) pour les étiquettes. Passer au jaune #E3EF26 est un changement de style à décider dans `story.py` et `souvenir.py`.

---

## 3. Typographies

| Police | Usage |
|---|---|
| **Inter Tight** (principale) | Bold pour les titres, SemiBold pour les intertitres, Regular pour le texte. Site, devis, flyers, LinkedIn. |
| **Inter Display Black / Black Italic** (réseaux) | Les gros mots percutants dans les stories, reels et pubs (« TOP ! », « 6 h 02 »). Même famille qu'Inter. |
| **Shadows Into Light** (manuscrite) | Avec parcimonie : un mot, une signature (« péi », « autrement »). Jamais pour une info pratique. |

Jamais plus de 2 polices sur un visuel.

---

## 4. Photographie : seulement du vrai

- **Exclusivement nos vraies photos et vidéos de sorties.** Jamais d'image générée par IA, jamais de banque d'images. Les visuels mis en scène de la charte v3 ne servent pas en communication.
- Lumière chaude et dorée (lever de soleil au Volcan, fin de journée), paysages forts, visages et sourires, groupes.
- Cadrages dynamiques : trottinette en mouvement, POV, drone quand c'est possible.
- Pour poser un texte ou le logo sur une photo : un léger flou, ou un dégradé vert profond en bas de l'image.
- À éviter : photos floues ou prises de poche, ciel blanc cramé, cadrages sans personne ni paysage.
- Les photos de clients ne vont jamais dans ce dépôt : elles restent dans Google Photos.

---

## 5. Formats et zones de sécurité

| Support | Taille (px) | Zone de sécurité |
|---|---|---|
| Story / Reel / TikTok | 1080 × 1920 | Rien d'important dans les 250 px du haut ni les 340 px du bas |
| Post Instagram / Facebook | 1080 × 1350 (4:5) | Marges de 60 px |
| Carrousel | 1080 × 1350, 5 à 8 slides | Même mise en page sur toutes les slides |
| LinkedIn | 1080 × 1350 ou 1200 × 627 | Texte lisible en miniature |
| Pub Meta | 1080 × 1350 + 1080 × 1920 | Texte sur moins de 20 % de l'image |
| Image de blog | 1200 × 630 | Logo en bas à droite |
| Bon cadeau | A5 paysage + PDF numérique | Voir `02-campagnes/` |

---

## 6. Slogans

- **Slogan principal** : **Explorez La Réunion autrement.** Il dit l'activité, la destination et la promesse.
- **Signature des valeurs** : **Explorez. Respectez. Vibrez.**
- Accroches possibles : « (Re)découvre La Réunion », « Partez à l'aventure ».

Contact à afficher : **trott-pei.com** · **0693 05 66 05** · **#TrottPei**
