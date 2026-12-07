# Révision M1 CHPS — l'app Mac

Le site de révision (dossier `Cours/`) dans une vraie app Mac : icône dans le Dock, fenêtre dédiée, **100 % hors ligne**
(le site est copié dans l'app), progression enregistrée sur ce Mac.

## Construire / mettre à jour

```bash
bash App/build_app.sh --install      # construit, teste, puis copie dans ~/Applications
```

À relancer **après chaque modification du site** : le site est copié dans l'app au moment de la construction.
Sans `--install`, l'app est seulement construite dans `App/build/` (ignoré par git).

## Ce que fait l'app

- affiche le site via un schéma privé `revision://site/…` (adresse stable : la progression, les scores de QCM, la taille du
  texte et le thème mémorisés par le site persistent d'un lancement à l'autre) ;
- rouvre la dernière page consultée, retient la taille et la position de la fenêtre ;
- liens externes (`http…`) ouverts dans le navigateur ; « Imprimer / PDF » (menu ⋯ du site) ouvre le PDF du cours dans Aperçu ;
- menus : ⌘F recherche dans le cours · ⌘+ / ⌘− / ⌘0 taille · ⌘[ ⌘] précédent/suivant · ⇧⌘H accueil · ⌘1…⌘4 les 4 cours ·
  ⇧⌘P PDF du cours · ⌘P imprimer · plein écran.

## Fichiers

- `RevisionCHPS.swift` : tout le code de l'app (AppKit + WebKit).
- `make_icon.py` : dessine l'icône (`AppIcon.icns`).
- `build_app.sh` : copie du site, compilation (`swiftc`), `Info.plist`, signature locale, auto-test (`--selftest`).

L'app est signée « ad hoc » (locale) : elle s'ouvre sans souci sur le Mac où elle a été construite. Sur un autre Mac, il faudra
faire clic droit → Ouvrir la première fois. Compilée pour Apple silicon (arm64), macOS 13 ou plus.
