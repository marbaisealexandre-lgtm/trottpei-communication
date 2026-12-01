# Page « Bons cadeaux » (trott-pei.com)

Statut : **brouillon sur WordPress, rien n'est publié.** Créée le 01/12/2026.

- Page WordPress n° **4135**, adresse prévue : `https://www.trott-pei.com/bons-cadeaux/`
- Modifier : `https://www.trott-pei.com/wp-admin/post.php?post=4135&action=edit` (bouton « Utiliser Divi Builder »)
- Aperçu (connecté à WordPress) : `https://www.trott-pei.com/?page_id=4135&preview=true`

## SEO (Yoast)
- **Titre** : Bon cadeau trottinette électrique à La Réunion | TROTT'PÉI (58 caractères)
- **Méta-description** : Idée cadeau de Noël à La Réunion : offre une balade en trottinette électrique tout-terrain au Volcan, à l'Entre-Deux ou à Saint-Pierre. Valable 12 mois.
- **Requête principale** : bon cadeau trottinette La Réunion
- **Requêtes secondaires** : « idée cadeau Noël Réunion » (titre H2 du bloc Noël), « activité à offrir Saint-Pierre » (carte Saint-Pierre)
- **Slug** : `bons-cadeaux`
- Chaque image a un texte alternatif. Photos : uniquement la médiathèque du site (sorties réelles), aucune image IA ni de banque d'images.

## Structure (une section Divi par bloc, nommée dans le builder)
1. **Accroche** : « Un cadeau qui se vit, pas qui s'emballe » + boutons « Je choisis mon bon » / « Comment ça marche ? » + « Plus de 230 avis 5 étoiles sur Google ».
2. **BLOC NOËL** (section « 2 · BLOC NOËL – à masquer après le 24/12 ») : bandeau -10 % jusqu'au 24/12 inclus, 4 bons :
   Saint-Pierre + Saga du Rhum 65 € → 58,50 € · Volcan 90 € → 81 € · Lever de soleil 105 € → 94,50 € · Entre-Deux 100 € → 90 €.
   **Se masque tout seul le 25/12 à 0 h (heure de La Réunion)**, et les boutons « J'offre une balade » renvoient alors vers les bons de l'année. Pour le retirer à la main : Divi → section 2 → supprimer (ou Visibilité → désactiver sur tous les appareils).
3. **Bons cadeaux balade** (toute l'année) : Saint-Pierre 57 € · Saint-Pierre + Saga du Rhum 65 € · Volcan 90 € / lever de soleil 105 € · Entre-Deux 100 €.
4. **Montant libre** : 50 € / 100 € / 150 € / Autre montant.
5. **Comment ça marche** (3 étapes).
6. **Infos pratiques** (FAQ) : validité 12 mois, 14 ans, 110 kg (95 kg conseillé à l'Entre-Deux), chaussures fermées, météo, plusieurs personnes, réservation avec le code, groupes et entreprises (sur mesure), 0693 05 66 05 · contact@trott-pei.com.
7. **Avis Google** : 3 extraits réels (Zeli, Kyller K., Kelly), copiés mot pour mot depuis le widget d'avis du site + lien vers tous les avis.
8. **Bouton final** « J'offre une balade » → remonte aux offres.

Style : CSS de la page dans Divi → Réglages de la page → CSS personnalisé (classes `tp-…`).

## Liens Stripe à brancher (13 boutons)
Aucun lien Stripe n'existe encore sur le site. Chaque bouton pointe pour l'instant vers une ancre à remplacer :

| Bouton | Ancre provisoire | Lien Stripe |
|---|---|---|
| Noël · Saint-Pierre + Saga 58,50 € | `#stripe-a-completer-noel-stp` | [À COMPLÉTER] |
| Noël · Volcan 81 € | `#stripe-a-completer-noel-vol` | [À COMPLÉTER] |
| Noël · Lever de soleil 94,50 € | `#stripe-a-completer-noel-lev` | [À COMPLÉTER] |
| Noël · Entre-Deux 90 € | `#stripe-a-completer-noel-edx` | [À COMPLÉTER] |
| Saint-Pierre 57 € | `#stripe-a-completer-sp` | [À COMPLÉTER] |
| Saint-Pierre + Saga 65 € | `#stripe-a-completer-sp-saga` | [À COMPLÉTER] |
| Volcan 90 € | `#stripe-a-completer-vol` | [À COMPLÉTER] |
| Lever de soleil 105 € | `#stripe-a-completer-lev` | [À COMPLÉTER] |
| Entre-Deux 100 € | `#stripe-a-completer-edx` | [À COMPLÉTER] |
| Montant libre 50 € | `#stripe-a-completer-libre-50` | [À COMPLÉTER] |
| Montant libre 100 € | `#stripe-a-completer-libre-100` | [À COMPLÉTER] |
| Montant libre 150 € | `#stripe-a-completer-libre-150` | [À COMPLÉTER] |
| Montant libre · autre montant | `#stripe-a-completer-libre-autre` | [À COMPLÉTER] |

Réglages de chaque lien : voir `02-campagnes/noel-2026/process-bon-cadeau.md`.

## Menu principal (proposition, pas encore fait)
Ajouter « Bons cadeaux » entre « Tarifs » et « Galerie », le jour de la publication (pas avant : le lien mènerait à une page vide).

## Vérification
- ✔ Tutoiement partout, ton chaleureux, pas de téléachat.
- ✔ Prix repris de `00-marque/offres.md` et des prix de Noël validés (WORKFLOW).
- ✔ Bons valables 12 mois. Aucun parcours non commercialisé cité.
- ✔ Vraies photos de la médiathèque, texte alternatif sur chaque image.
- ✔ Responsive testé à 1440 px et sur iPhone 13 : pas de défilement horizontal, toutes les images chargent, ancres OK.
- ✔ Masquage automatique du bloc Noël testé (visible le 24/12 à 23 h 30, masqué le 25/12 à 0 h 30).
- ⚠ Liens Stripe : aucun fourni, les 13 boutons ne mènent encore nulle part.
- ⚠ Bon Saint-Pierre seul à 57 € : `offres.md` disait que le bon Saint-Pierre comprend la Saga du Rhum. À confirmer.
- ⚠ Montants libres 50 / 100 / 150 € : repris de ton exemple, à confirmer.
- ⚠ « 230+ avis » : le widget du site en affiche encore 200. Chiffre à revérifier sur Google avant publication.
- ⚠ WhatsApp : pas de numéro WhatsApp confirmé, la page affiche le téléphone et le mail.
