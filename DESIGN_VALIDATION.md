# Référence graphique validée — 2026-12-03

Validation explicite de Cyril : « Parfait je valide » après présentation de la maquette générée du cockpit CFI U14-U19.

Référence visuelle : ui_dashboard_for_a_football_coaching_training_app.png (pièce jointe ChatGPT, identifiant file_00000000aee0821089ebd700d8c54aea). La copie binaire dans GitHub reste à effectuer ; cette référence textuelle ne garantit pas sa disponibilité future.

- Bandeau photographique : footballeurs de 15–16 ans en cercle, maillots bleus, composition sportive sans drapeau tricolore.
- Identité bleu nuit, bleu France, blanc, accents rouges.
- Icône carrée arrondie CFI U14-U19, ballon et mouvement graphique, sans logo officiel FFF.
- Navigation à pictogrammes, onglet actif rouge, cartes claires, titres bleu nuit.
- Typographies Instrument Sans et Plus Jakarta Sans.
- Adapter au smartphone et à la tablette sans supprimer les fonctionnalités existantes.
- Préserver les données, OAuth Google Sheets et la logique du cockpit.

Statut : maquette validée, intégration HTML/CSS et assets non encore réalisée ni testée. Prochaine action : intégrer les éléments graphiques et vérifier le rendu et les régressions.

## État de reprise
- Maquette originale sauvegardée dans la bibliothèque personnelle : /CFI-maquette-validee-2026-12-03.png (libfile_bc42454d21508191b5064965397fcab2).
- CSS intégré dans index.html ; icône SVG redessinée d’après la maquette ; cache PWA renouvelé.
- Bandeau photographique non intégré : transfert binaire vers GitHub non réalisé. Rendu et OAuth non testés.

## Contrainte d’architecture — 2026-12-03
Supabase est explicitement interdit pour CFI U14-U19. Conserver GitHub Pages et Google Sheets. Hop ! est uniquement une référence UX : connexion persistante et synchronisation automatique. Étudier une solution Google native sécurisée, sans secret OAuth dans le dépôt public. Ne pas modifier Hop !. Authentification persistante et synchronisation automatique restent à implémenter et tester.

## Synchronisation Google — état 2026-12-03
Commit b19e6217b7b6b825ec5ca50400b9ccb2f5c5686b : OAuth Google côté navigateur, tentative de reconnexion silencieuse à l’ouverture, lecture Sheets toutes les 15 s au premier plan et au retour réseau, écriture existante conservée. Aucun Supabase. Limite : renouvellement durable non acquis, expiration du jeton nécessite une nouvelle autorisation si Google ne permet pas la reconnexion silencieuse. Tests réels iOS/Mac et configuration OAuth restent à vérifier.

## État du 03/12/2026 — 22h31
Photographie issue de la maquette validée intégrée en WebP dans index.html (version compressée 300 px). Classeur canonique préconfiguré : 1ayQVmiIaTvjThYLTQrNR6DZVu-gfshaoEavCiFZ4hOA. Logo et titre alignés par grille. Commit 9b573146ced8fa8e39ce7f7ba1ba5e02f908a7c9. Syntaxe JS vérifiée. Client OAuth dédié et renouvellement durable non vérifiés ; tests réels et rendu à valider. Aucun Supabase.
