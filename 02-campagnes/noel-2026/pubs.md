# Campagne Noël 2026 · Pubs Meta

> Tout est créé **en pause** et n'est activé qu'après ton go sur le budget.
> **Le jeu concours n'est pas sponsorisé** : Meta encadre strictement les publicités qui mettent en avant des concours, et ce genre de pub risque d'être refusé. Le jeu tourne en organique, et l'argent va sur les bons cadeaux, ce qui rapporte.

## Campagne 1 · Bons cadeaux, test A/B
- **Nom** : `2026-12_TRAFIC_LOCAUX_BonsCadeauxNoel`
- **Objectif Meta** : Trafic vers le lien de paiement Stripe. Indicateur suivi : coût par clic sur le lien, et nombre de bons vendus (Stripe). Si les liens ne sont pas prêts au lancement, on démarre en Interactions (messages).
- **Dates** : du 1er au 24 décembre.
- **Budget** : 10 €/jour pendant 14 jours, soit **140 €**, réparti également entre A et B. Ensuite, le gagnant seul à 10 €/jour du 15 au 24, soit **100 €**.
- **Audience** : La Réunion (974), 25-60 ans, sans centre d'intérêt (on laisse Meta trouver), placements automatiques.
- **Indicateur de décision** (fixé avant de lancer) : **le coût par bon vendu** (dépense de la version ÷ bons vendus via son lien Stripe, grâce à un lien différent par version, avec `?utm_content=A` ou `B`). Avec peu de ventes, on départage au coût par clic.

### Version A · `T01-ACCROCHE-A` (émotion)
- **Visuel** : le reel du lever de soleil (post [2]), 9:16 et 4:5.
- **Texte** : « Offre-lui le plus beau réveil de sa vie 🌋 Le lever de soleil au Volcan en trottinette électrique, avec café, croissants et photos souvenirs. Bon cadeau à -10 % jusqu'au 24/12, valable 12 mois. »
- **Titre** : « Le cadeau qu'on n'oublie pas »
- **Bouton** : Acheter

### Version B · `T01-ACCROCHE-B` (choix et prix)
- **Visuel** : le carrousel des 4 balades (post [3]).
- **Texte** : « 4 balades, 4 idées cadeaux, dès 58,50 €. Volcan, lever de soleil, Saint-Pierre avec la Saga du Rhum, ou Entre-Deux face à Cilaos. -10 % jusqu'au 24/12, bon valable 12 mois. 230 avis 5★ sur Google. »
- **Titre** : « Bons cadeaux de Noël -10 % »
- **Bouton** : Acheter

## Campagne 2 · Reciblage « dernière ligne droite »
- **Nom** : `2026-12_TRAFIC_RETARGETING_DerniersJoursNoel`
- **Dates** : du 15 au 24 décembre.
- **Budget** : 8 €/jour, soit **80 €**.
- **Audience** : les personnes qui ont interagi avec le compte Instagram ou la page Facebook ces 60 derniers jours (ça inclut les participants du jeu), et celles qui ont vu au moins 50 % d'une vidéo.
- **Visuel** : le reel [7] « Tu sais pas quoi offrir ? ».
- **Texte** : « Tu hésites encore ? Le lever de soleil au Volcan, tu peux aussi l'offrir 😉 -10 % jusqu'au 24 décembre, bon valable 12 mois, et ton bon arrive par mail dans la journée. »
- **Titre** : « Le cadeau qu'on n'oublie pas »
- Corrigé le 1/12 : plus de mention du jeu (la pub démarre avant le tirage, et on ne met pas le jeu en avant dans une pub).
- **Indicateur de décision** : coût par bon vendu (lien Stripe avec `?utm_content=RT`).
- **Bouton** : Acheter

## Budget total proposé
| Campagne | Budget |
|---|---|
| Bons cadeaux, test A/B | 140 € |
| Bons cadeaux, gagnant | 100 € |
| Reciblage | 80 € |
| **Total** | **320 €** |

Avec New Trafic Campaign (~250 € en décembre), le mois ferait ~570 €, sous le plafond de 600 €.

## Après la campagne
Le résultat du test va dans `03-meta/journal-tests.md`, et le bilan (bons vendus, coût par bon vendu) dans la section résultats du brief.

> Prérequis à vérifier : que le Pixel Meta et la messagerie Instagram/WhatsApp sont bien reliés au compte publicitaire.
