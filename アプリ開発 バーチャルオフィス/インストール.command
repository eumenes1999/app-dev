#!/bin/zsh
# SV2 Office.app を ~/Applications に作る。絵やコードを直したら、もう一度実行する。
cd "$(dirname "$0")" || exit 1

HOME_DIR="$HOME/.sv2-office"
APP="$HOME/Applications/SV2 Office.app"
WEB="$APP/Contents/Resources/web"

mkdir -p "$HOME_DIR"
if [ ! -x "$HOME_DIR/venv/bin/python" ]; then
  echo "初回の準備中です。1分ほどかかります。"
  /usr/bin/python3 -m venv "$HOME_DIR/venv" && "$HOME_DIR/venv/bin/python" -m pip install -q pywebview==6.2.1 || exit 1
fi

# 実データはダウンロードの外に置く。macOSの保護でアプリから読めないため
[ -f "$HOME_DIR/status.json" ] || cp status.json "$HOME_DIR/status.json"

pkill -f 'desktop\.py' 2>/dev/null
rm -rf "$APP"
mkdir -p "$WEB" "$APP/Contents/MacOS"
cp -R index.html styles.css scene.js vault.js app.js assets desktop.py chat.py "$WEB/"
ln -s "$HOME_DIR/status.json" "$WEB/status.json"
ln -s "$HOME_DIR/dashboard.json" "$WEB/dashboard.json"

ICONSET="$(mktemp -d)/icon.iconset"
mkdir -p "$ICONSET"
sips -s format png -c 620 620 --cropOffset 150 390 assets/office.jpg --out "$ICONSET/base.png" >/dev/null
for size in 16 32 64 128 256 512; do
  sips -z $size $size "$ICONSET/base.png" --out "$ICONSET/icon_${size}x${size}.png" >/dev/null
done
rm "$ICONSET/base.png"
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/icon.icns"

cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>SV2 Office</string>
  <key>CFBundleIdentifier</key><string>local.eumenes1999.sv2-office</string>
  <key>CFBundleExecutable</key><string>sv2-office</string>
  <key>CFBundleIconFile</key><string>icon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>LSUIElement</key><true/>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST

cat > "$APP/Contents/MacOS/sv2-office" <<'LAUNCHER'
#!/bin/zsh
# 起動済みなら窓を呼び戻し、未起動なら裏で立ち上げる
HOME_DIR="$HOME/.sv2-office"
WEB="$(cd "$(dirname "$0")/../Resources/web" && pwd)"

if pgrep -f 'web/desktop\.py' >/dev/null; then
  touch "$HOME_DIR/show"
  exit 0
fi
cd "$WEB" || exit 1
nohup "$HOME_DIR/venv/bin/python" "$WEB/desktop.py" </dev/null >>"$HOME_DIR/app.log" 2>&1 &!
LAUNCHER
chmod +x "$APP/Contents/MacOS/sv2-office"
codesign --force --deep -s - "$APP" 2>/dev/null

echo "インストールしました: $APP"
open "$APP"
