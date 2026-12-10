#!/bin/bash
# 启动本地服务。默认端口 8787，被占用就自动往后找。
# 用法：./start.sh   或   bash start.sh

set -e
cd "$(dirname "$0")"

PORT=8787
while lsof -i ":$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
  if [ "$PORT" -gt 8800 ]; then
    echo "8787-8800 都被占用了，请手动指定端口：python3 -m http.server 9000"
    exit 1
  fi
done

URL="http://127.0.0.1:$PORT/"

echo ""
echo "  河洛精蕴 · 互动教学站"
echo "  ─────────────────────"
echo "  地址：$URL"
echo "  关闭：在本窗口按 Control-C"
echo ""

# 稍等服务起来再开浏览器
( sleep 1; open "$URL" ) &

exec python3 tools/serve.py "$PORT"
