# Le bon cadeau, de l'achat à la balade

## Le parcours en 5 étapes
1. **Le client paie** avec un lien de paiement Stripe (lien en bio, ou envoyé en message).
2. **Tu reçois la notification Stripe** : balade, nombre de personnes, prénom du bénéficiaire, prénom de l'acheteur, petit mot, mail et téléphone de l'acheteur.
3. **Tu crées un code de réduction dans Amelia**, à usage unique, qui couvre la balade offerte.
4. **Tu remplis le bon cadeau** (maquette Design : balade, prénoms, code, dates, numéro), tu l'exportes en PDF et tu l'envoies par mail ou WhatsApp, **dans la journée**.
5. **Le bénéficiaire réserve sa date** sur trott-pei.com et saisit le code : la balade passe à 0 €. S'il réserve par téléphone, tu appliques le code toi-même.

Le tout prend environ 5 minutes par bon. On pourra l'automatiser plus tard (voir la fin).

---

## 1. À créer une seule fois dans Stripe : les liens de paiement

Dans Stripe : **Liens de paiement → Créer**. Un lien par bon :

| Produit (nom affiché) | Prix Noël | Code Amelia |
|---|---|---|
| Bon cadeau · Saint-Pierre, entre canne et océan (avec dégustation à la Saga du Rhum) | 58,50 € | STP |
| Bon cadeau · Le Volcan, Plaine des Sables | 81,00 € | VOL |
| Bon cadeau · Le Volcan, lever de soleil | 94,50 € | LEV |
| Bon cadeau · Entre-Deux, panoramas sur Cilaos | 90,00 € | EDX |
| *(option)* Bon cadeau · valeur libre, le client choisit le montant | — | LIB |

**Réglages de chaque lien**
- **Quantité modifiable** par le client, de 1 à 14 (= le nombre de personnes).
- **Champs personnalisés** (3 au maximum) : « Prénom de la personne à qui tu l'offres » (obligatoire), « Ton prénom » (obligatoire), « Un petit mot pour le bon » (facultatif).
- **Collecter le numéro de téléphone** : oui, pour l'envoi par WhatsApp.
- **Page de confirmation**, message personnalisé : « Merci ! 🎁 Ton bon cadeau TROTT'PÉI arrive par mail dans la journée. Une question ? 0693 05 66 05 ».
- **Description** : « Bon valable 12 mois, utilisable dès le 26/12/2026. Non remboursable, cessible sur demande. »
- **Le 25 décembre**, désactive ces liens (ou remets les prix normaux, et tu as des liens de bons cadeaux pour toute l'année).

> Je ne peux pas me connecter à ton compte Stripe d'ici. Soit tu les crées avec ce tableau (environ 10 minutes), soit tu te connectes dans le navigateur intégré et je les crée avec toi, et tu vérifies avant chaque enregistrement.

---

## 2. À chaque vente : le code Amelia

Dans Amelia : **Coupons → Nouveau coupon**.
- **Code** : `NOEL26-[balade]-[numéro]`, par exemple `NOEL26-LEV-0003`. Le numéro est celui du registre, il se suit.
- **Réduction** : en **montant fixe**, égal au **prix normal** de la balade × le nombre de personnes (exemple : lever de soleil pour 2 = 210 €). On prend le prix normal, pas le prix Noël : le bénéficiaire a reçu une balade, pas une somme d'argent. Et s'il vient avec une personne de plus, il ne paie que la différence.
- **Limite d'utilisation** : 1.
- **Où il s'applique** : uniquement les **événements** de la balade concernée. Ton Amelia fonctionne par événements : le coupon doit être relié aux événements, pas aux services.
- **Date d'expiration** : la date d'émission + 12 mois, si ta version d'Amelia propose ce champ. Sinon, on suit la date dans le registre.

> ⚠️ **À tester une fois avant le lancement** : réserve un événement test avec un code, et vérifie que le montant passe bien à 0 € et que l'acompte de 30 € n'est pas demandé quand même. Si l'acompte reste demandé, il faudra ajuster le réglage d'acompte d'Amelia pour les réservations avec coupon.

---

## 3. Le bon cadeau
- La maquette est dans le canevas Design « TROTT'PÉI · Visuels Noël 2026 », sur l'artboard **Bon cadeau** : choisis la balade dans les réglages, puis remplace les prénoms, le petit mot, le nombre de personnes, le code, les dates et le numéro.
- Exporte-la en PDF, et envoie-la par mail (l'adresse de l'acheteur est dans Stripe) et/ou par WhatsApp.
- **Validité** : de la date d'achat jusqu'à la même date un an plus tard, utilisable à partir du 26 décembre 2026.

---

## 4. Le registre des bons
Un tableau, une ligne par bon (modèle : `registre-bons-cadeaux.csv`) : numéro, date d'achat, balade, nombre de personnes, acheteur, bénéficiaire, montant payé, code Amelia, fin de validité, utilisé le.
Il sert à ne jamais donner deux fois le même numéro, à relancer les bons bientôt périmés, et à faire le bilan de la campagne.

---

## Plus tard : l'automatisation
Quand le volume le justifie : paiement Stripe → un outil comme Make ou Zapier → le bon PDF généré automatiquement et envoyé par mail → une ligne ajoutée au registre. La création du code Amelia peut rester manuelle (1 minute), ou passer par l'API d'Amelia si ta licence l'inclut. À regarder après Noël.
