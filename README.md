# TROTT'PÉI · Communication

Ici vit toute la communication de TROTT'PÉI : la marque, le planning, les campagnes, Meta, Google Ads, le blog et les bilans. Claude s'en sert comme référence pour que tout ce qui sort ait le même ton et le même style.

## Comment s'en servir
Ouvre une session Claude Code avec ce dépôt et parle normalement, par exemple :

- « Prépare le planning de décembre »
- « Écris 3 posts Instagram sur la sortie Volcan de ce matin avec l'équipe de [entreprise] »
- « Lance une campagne EVJF pour février »
- « Prépare une pub Meta team building avec 3 variantes à tester »
- « Fais les annonces Google Ads pour "activité Réunion" »
- « Écris un article de blog sur le lever de soleil au Volcan »
- « Fais le bilan de novembre »
- « Analyse ce que font mes concurrents sur Instagram »
- « Fais la story de la balade d'aujourd'hui : Volcan avec la team X, le moment fort était…, merci à… » (dans un chat relié au serveur)
- « Vidéo souvenir : https://photos.app.goo.gl/… Volcan samedi avec la team X. Départ du Pas de Bellecombe, pause au Formica Leo, pause café au gîte, retour au parking. »

**Rien n'est publié ni dépensé sans ton accord explicite.**

## Structure
| Dossier | Contenu |
|---|---|
| `00-marque/` | Charte graphique, ligne éditoriale, ton de voix, cibles, offres, entreprise, références clients, logos. **La base de tout.** |
| `01-planning/` | Temps forts de l'année et calendriers mensuels de publication |
| `02-campagnes/` | Un dossier par campagne : brief, messages, visuels, budget, résultats |
| `03-meta/` | Instagram, Facebook : modèles de posts, pubs, tests A/B et leurs résultats |
| `04-google-ads/` | Mots-clés, campagnes, annonces |
| `05-seo-blog/` | Plan de mots-clés et articles prêts pour WordPress |
| `06-reporting/` | Indicateurs suivis et bilans mensuels |
| `07-veille/` | Fiches concurrents, analyses, idées à reprendre |
| `.claude/skills/` | Les méthodes de Claude (une par métier) |
| `assets/` | Logo, blason, trottinette, contour de l'île et polices des vidéos |
| `examples/` | Un exemple complet de story (Apprentis d'Auteuil, 25/11/2026) |
| `preferences.md` | Tes préférences : elles passent avant tout le reste |
| `WORKFLOW.md` | Le circuit de com : Claude prépare 1 semaine à 1 mois à l'avance, vérifie, tu valides dans le cockpit |

## Les skills
| Skill | Ce qu'elle fait |
|---|---|
| `trottpei-marque` | Charge la marque avant tout travail (utilisée par toutes les autres) |
| `trottpei-posts` | Posts prêts à publier pour Instagram, Facebook, TikTok, LinkedIn, Google Business |
| `trottpei-calendrier` | Planning mensuel de publications |
| `trottpei-campagne` | Campagne complète sur tous les canaux à partir d'un objectif |
| `trottpei-meta-ads` | Pubs Meta structurées, tests A/B, analyse des résultats |
| `trottpei-google-ads` | Campagnes Search, mots-clés, annonces |
| `trottpei-blog-seo` | Articles de blog optimisés pour Google, prêts pour WordPress |
| `trottpei-reporting` | Bilan mensuel et recommandations |
| `trottpei-veille` | Analyse des concurrents à La Réunion et en métropole, inspirations |
| `story-trottpei` | La story ou le reel de 10-20 s d'une balade, à partir d'Immich (sur ton serveur) et de ton récit |
| `souvenir-trottpei` | Le film souvenir de 3-4 min envoyé aux clients, en 9:16 et 16:9 |

Les vidéos (stories et vidéos souvenirs) sont dans ce dépôt depuis le 30/11/2026.

## Règles
- Jamais de photo ni de vidéo de client dans ce dépôt (elles restent dans Immich, sur ton serveur).
- Pour les vidéos, la session doit pouvoir joindre Google Photos, ElevenLabs et PlugKit : utilise le même environnement que pour les stories.
- Jamais de mot de passe, de clé API ni de donnée bancaire.
- « À partir de maintenant… » : Claude met à jour `preferences.md` ou la skill concernée, puis enregistre la modification sur GitHub.
