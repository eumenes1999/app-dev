#!/bin/zsh
# バーチャルオフィスを自分のMac内だけで開く。止めるときはこのウィンドウで Ctrl+C。
cd "$(dirname "$0")" || exit 1

PORT=8765
URL="http://127.0.0.1:${PORT}/"

if lsof -nP -iTCP:${PORT} -sTCP:LISTEN >/dev/null 2>&1; then
  echo "ポート${PORT}は使用中のため、そのままブラウザを開きます。"
  open "$URL"
  exit 0
fi

(sleep 1 && open "$URL") &
echo "起動しました: ${URL}(止めるときは Ctrl+C)"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
