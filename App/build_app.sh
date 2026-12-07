#!/bin/bash
# build_app.sh -- construit « Révision M1 CHPS.app » (app Mac native, hors ligne) à partir du dossier Cours/.
#
# Usage :   bash App/build_app.sh              construit App/build/Révision M1 CHPS.app et lance l'auto-test
#           bash App/build_app.sh --install    ... puis copie l'app dans ~/Applications
#
# À relancer après chaque modification du site (le site est COPIÉ dans l'app au moment de la construction).
# Il faut seulement les outils en ligne de commande d'Apple (swiftc) : aucun projet Xcode.
set -euo pipefail
DEPOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_SRC="$DEPOT/App"
BUILD="$APP_SRC/build"
NOM="Révision M1 CHPS"
APP="$BUILD/$NOM.app"

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

echo "→ copie du site dans l'app"
rsync -a --exclude '_sources' --exclude '*.zip' --exclude '.DS_Store' --exclude '__pycache__' --exclude '__MACOSX' \
  "$DEPOT/Cours/" "$APP/Contents/Resources/site/"

echo "→ icône"
[ -f "$BUILD/AppIcon.icns" ] || python3 "$APP_SRC/make_icon.py" "$BUILD"
cp "$BUILD/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"

echo "→ compilation (Swift)"
swiftc -O -swift-version 5 -target "$(uname -m)-apple-macosx13.0" -framework Cocoa -framework WebKit \
  "$APP_SRC/RevisionCHPS.swift" -o "$APP/Contents/MacOS/RevisionCHPS"

cat > "$APP/Contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Révision M1 CHPS</string>
  <key>CFBundleDisplayName</key><string>Révision M1 CHPS</string>
  <key>CFBundleIdentifier</key><string>local.revision.m1chps</string>
  <key>CFBundleExecutable</key><string>RevisionCHPS</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.education</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSSupportsAutomaticTermination</key><false/>
</dict></plist>
EOF
plutil -lint "$APP/Contents/Info.plist" >/dev/null

echo "→ signature locale (ad hoc)"
codesign --force --deep -s - "$APP" 2>&1 | grep -v "replacing existing signature" || true

echo "→ auto-test"
"$APP/Contents/MacOS/RevisionCHPS" --selftest

du -sh "$APP" | awk '{print "app prête : " $1}'
if [ "${1:-}" = "--install" ]; then
  mkdir -p "$HOME/Applications"
  rm -rf "$HOME/Applications/$NOM.app"
  cp -R "$APP" "$HOME/Applications/"
  echo "installée : $HOME/Applications/$NOM.app"
fi
