#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本地静态服务，比 python -m http.server 多做一件事：禁止缓存。

为什么需要：改了 CSS/JS 之后，浏览器会拿着旧缓存继续跑，
看起来像"改了半天没生效"。加上 no-store 就不必手动清缓存。

用法：
  python3 tools/serve.py [端口]
"""
import functools
import http.server
import os
import socketserver
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, fmt, *args):
        # 只报错，不刷屏
        if str(args[1] if len(args) > 1 else '').startswith(('4', '5')):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    handler = functools.partial(NoCacheHandler, directory=root)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', port), handler) as httpd:
        print(f'  河洛精蕴 · 互动教学站')
        print(f'  http://127.0.0.1:{port}/')
        httpd.serve_forever()


if __name__ == '__main__':
    main()
