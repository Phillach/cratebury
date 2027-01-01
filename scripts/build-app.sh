#!/bin/sh
# Build "dist/Cratebury.app". With --install, also put it in /Applications and start it.
set -e
cd "$(dirname "$0")/.."
PATH="$HOME/.blood/bin:$PATH"

VERSION=0.6.0
APP="dist/Cratebury.app"
WORK=target/app
CONTENTS="$WORK/Cratebury.app/Contents"

rm -rf "$WORK"
mkdir -p "$CONTENTS/MacOS" "$CONTENTS/Resources/public" "$WORK/icon.iconset" dist

blood build village.main -o "$CONTENTS/MacOS/village"
blood build desktop.main -o "$CONTENTS/MacOS/Cratebury"
scripts/build-page.sh

rsync -a --exclude .DS_Store public/ "$CONTENTS/Resources/public/"
cp build/sounds/woah.aiff "$CONTENTS/Resources/woah.aiff"

for size in 16 32 128 256 512; do
  sips -z $size $size build/icon.png --out "$WORK/icon.iconset/icon_${size}x${size}.png" >/dev/null
  sips -z $((size * 2)) $((size * 2)) build/icon.png --out "$WORK/icon.iconset/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "$WORK/icon.iconset" -o "$CONTENTS/Resources/icon.icns"

cat > "$CONTENTS/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleDisplayName</key><string>Cratebury</string>
  <key>CFBundleExecutable</key><string>Cratebury</string>
  <key>CFBundleIconFile</key><string>icon</string>
  <key>CFBundleIdentifier</key><string>app.cratebury</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleName</key><string>Cratebury</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.developer-tools</string>
  <key>LSMinimumSystemVersion</key><string>15.0</string>
  <key>NSAppTransportSecurity</key>
  <dict><key>NSAllowsLocalNetworking</key><true/></dict>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
</dict>
</plist>
PLIST
plutil -lint -s "$CONTENTS/Info.plist"

# An ad hoc signature is enough on your own Mac, and notifications need one.
codesign --force --sign - "$CONTENTS/MacOS/village"
codesign --force --sign - "$WORK/Cratebury.app"
rm -rf "$APP"
mv "$WORK/Cratebury.app" "$APP"
echo "Built $APP"

[ "$1" = "--install" ] || exit 0

TARGET="/Applications/Cratebury.app"
LSREGISTER=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister

pkill -f "Cratebury.app/Contents/MacOS" || true
sleep 1
# Leave no files of an older version behind.
rm -rf "$TARGET"
ditto "$APP" "$TARGET"
"$LSREGISTER" -u "$PWD/$APP" 2>/dev/null || true
"$LSREGISTER" -f "$TARGET"
# Do not disturb the user: start behind the other windows, and without the focus.
open -g -a "$TARGET" --args --quiet
echo "Cratebury is installed in /Applications and running."
