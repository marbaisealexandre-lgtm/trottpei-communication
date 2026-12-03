# TROTT'PÉI · Workflow de communication (Claude prépare, Alex valide)

Ce fichier passe avant tout le reste, avec `preferences.md`.

## Le principe
1. Claude prépare **entre 1 semaine et 1 mois à l'avance** chaque publication et chaque pub.
2. Claude vérifie lui-même chaque élément avec la checklist ci-dessous et corrige ce qui ne passe pas.
3. Claude dépose l'élément dans la file « À valider » du cockpit, au statut `Proposé`.
4. Alex valide, demande une modification ou refuse, depuis le cockpit (sur son téléphone).
5. Seul ce qui est `Validé` est programmé dans PlugKit. Une pub est toujours créée **en pause**, et n'est activée qu'après un accord explicite d'Alex sur le budget et l'audience.
6. Claude suit les résultats de chaque publication et de chaque pub, et alerte Alex quand quelque chose cloche.

## Le cockpit (où tout se passe)
- Page : https://claude.ai/artifact/HZpFAySsSbbZVmoBQqmyNL (slug `86272272-9bf6-4323-a05c-7f53f442dd75`)
- File à valider : collection `data/com/file`, un document par élément (`q01`, `q02`…, prendre le numéro suivant).
- Planning de campagne : collection `data/com/planning`.
- Champs d'un élément de la file :
  `ordre` (nombre), `titre`, `type` (Post, Reel, Story, Carrousel, Pub Meta, Pub Google…), `reseaux`, `quand` (date et heure lisibles, heure de La Réunion), `texte` (le texte prêt à publier), `visuel` (description), `apercu` (lien https vers la vidéo ou le visuel), `miniature` (image du visuel affichée sur la carte : envoyer un JPEG 4:5 d'environ 480×600 au cockpit avec upload_asset, puis mettre ici l'adresse `/_blob/…` qu'il renvoie ; pour une vidéo, l'image de couverture), `budget` (pubs seulement), `verif` (le résultat de la checklist, une ligne ✔ ou ⚠ par point), `statut`, `demande` (rempli par Alex), `repondu_le` (rempli par la page), `plugkit_post_id` / `campagne_id` (une fois programmé ou créé).
- Statuts : `Proposé` → (Alex) `Validé` / `À modifier` / `Refusé` → (Claude) `Programmé` → `Publié`. Un élément `À modifier` est corrigé selon la `demande`, puis repasse en `Proposé` avec la demande conservée dans `verif` (« Modifié suite à ta demande : … »).
- Toujours lire un document (sa version) avant de l'écrire. Ne jamais supprimer un élément refusé : le laisser `Refusé`.

## Checklist de vérification (à chaque élément, avant de le proposer)
**Marque et ton**
- [ ] Tutoiement partout, y compris LinkedIn et les patrons de PME.
- [ ] Ton humain, chaleureux, parfois drôle, jamais « pub générique » ni « texte d'IA », jamais de ton téléachat.
- [ ] Pour les entreprises : rappeler que tout est faisable sur mesure.
- [ ] Hashtags : toujours #TrottPei #LaReunion #974 #TrottinetteElectrique, plus 2 à 4 hashtags du sujet.
- [ ] Aucun compte tagué dont Alex n'a pas donné le nom exact. La Saga du Rhum remerciée quand le départ se fait depuis son parking.
- [ ] Ne jamais parler d'Étang-Salé, du Maïdo ni de Saint-Joseph tant que ce n'est pas commercialisé.
- [ ] Pas de guerre des prix : on vend l'expérience.

**Faits**
- [ ] Chaque prix, date, horaire, nom de client ou de partenaire vient d'Alex ou du dossier de com. Rien d'inventé. Un doute = ⚠ dans `verif`.
- [ ] Bons cadeaux valables 12 mois. Prix de Noël : Saint-Pierre 51,30 € (balade seule), Saint-Pierre + Saga du Rhum 58,50 €, Volcan 81 €, lever de soleil 94,50 €, Entre-Deux 90 € (jusqu'au 24/12).
- [ ] Noms d'entreprises clientes : seulement ceux qu'Alex a confirmés pour une publication.

**Visuel**
- [ ] Uniquement de vraies photos et vidéos TROTT'PÉI, avec des gens en action de préférence.
- [ ] Textes lisibles, rien de coupé, rien dans les zones couvertes par Instagram (250 px en haut, 340 px en bas en 9:16).
- [ ] Reel ou TikTok : une miniature où le gros titre est écrit.
- [ ] Vidéo souvenir montrant des clients : jamais publiée sans leur accord.

**Liens et prérequis**
- [ ] Chaque lien fonctionne (paiement Stripe, réservation, site, règlement du jeu).
- [ ] Ce qui dépend d'une étape pas encore faite (ex. lien en bio, règlement en ligne) est signalé ⚠.

**Pubs**
- [ ] Créée en pause. Budget en unités de la devise du compte (2000 = 20,00 €).
- [ ] Le total du mois (toutes campagnes, y compris celles déjà actives) reste sous 600 € (tout compris) sauf accord d'Alex. Le dire chiffres à l'appui.
- [ ] Pas de pub sponsorisant un jeu concours.

**TikTok**
- [ ] Aucune mention de jeu concours sur TikTok : ni légende, ni texte à l'écran, ni renvoi vers le jeu sur Insta (vidéo du jeu de Noël supprimée par TikTok le 30/11). Si la vidéo est partagée avec Instagram, prévoir une version TikTok sans le passage du jeu.
- [ ] Un indicateur de décision fixé avant le lancement (ex. coût par bon vendu), et un lien par version pour un test A/B.

**Publication**
- [ ] Toujours demander à Alex « story ou reel » quand ce n'est pas précisé dans l'élément.
- [ ] Une « story » est une vraie story (24 h), jamais un reel.

## Les tâches programmées (à créer dans Claude Code, environnement habituel)
Heures de La Réunion.

Permissions (`.claude/settings.json`) : les tâches peuvent tout faire dans PlugKit et le cockpit sans demander (programmer, créer les pubs en pause, changer un budget validé). Elles doivent demander pour supprimer, dépublier ou envoyer un message en masse. Un garde-fou (`.claude/hooks/bloque-activation-pub.sh`) refuse toute activation de pub et tout boost : la dépense reste toujours la décision d'Alex.

1. **Préparation (chaque lundi à 7 h)**
   « Lis WORKFLOW.md, preferences.md, le planning et les campagnes en cours. Regarde la file du cockpit. Pour chaque publication ou pub prévue dans les 4 semaines qui viennent et qui n'est pas encore dans la file, prépare-la (texte, visuel avec les vraies photos, vidéo avec le skill story-trottpei si besoin), vérifie-la avec la checklist, corrige ce qui ne passe pas, puis ajoute-la à la file au statut Proposé. Priorité aux 7 prochains jours. Envoie-moi une notification avec le nombre d'éléments à valider. Ne publie rien. »

2. **Traitement des réponses (toutes les 2 heures, de 7 h à 21 h)**
   « Lis la file du cockpit. Pour chaque élément Validé : programme-le dans PlugKit à la date prévue (pubs : crée-les en pause seulement et dis-moi qu'elles attendent mon feu vert sur le budget), passe-le en Programmé et note l'identifiant PlugKit. Pour chaque élément À modifier : corrige-le selon ma demande, revérifie-le, et repasse-le en Proposé. Préviens-moi s'il y a du nouveau à valider. Ne fais rien si rien n'a changé. »

3. **Suivi du soir (chaque jour à 20 h)**
   « Passe en Publié les éléments Programmés qui sont sortis. Relève les résultats des publications des 7 derniers jours et des pubs actives (dépense, clics, coût par résultat). Si une pub dépense sans résultat ou si le budget du mois va dépasser 600 €, propose-moi dans la file une action (pause, baisse de budget, changement de visuel), sans rien modifier toi-même. »

4. **Bilans**
   - Chaque lundi à 8 h : le bilan de la semaine (meilleures et moins bonnes publications, dépense pub, ce qu'on garde, ce qu'on change), en notification.
   - Le 1er de chaque mois à 8 h : le bilan du mois et le planning du mois suivant, à valider dans la file.
