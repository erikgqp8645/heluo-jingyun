#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从《河洛精蕴》EPUB 提取正文纯文本与插图。

只读 epub，写出两样东西：
  1. _src/textNN.txt   —— 每个正文文件去掉标签后的纯文本，供撰写课程时参考
  2. assets/img/original/*.jpg —— 整页图版（宽压到 900px），附录用
  3. _src/manifest.json —— 图片清单：来自哪个文件、alt、前后最近的小节标题

行内字形图（height:1em 的那种，用来代替生僻字）单独标记，不导出。

用法：
  python3 -I tools/extract_epub.py "<epub路径>" "<站点根目录>"
"""
import sys
import os
import re
import json
import zipfile
import subprocess
import html as htmllib


INLINE_STYLE = re.compile(r'height:\s*1em', re.I)


def strip_tags(fragment: str) -> str:
    """HTML 片段转纯文本，保留段落边界。"""
    s = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', fragment, flags=re.S | re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|div|h[1-6]|li|blockquote|tr)>', '\n', s, flags=re.I)
    s = re.sub(r'<[^>]+>', '', s)
    s = htmllib.unescape(s)
    lines = [ln.strip() for ln in s.split('\n')]
    return '\n'.join(ln for ln in lines if ln)


def scan_figures(body: str):
    """按出现顺序取出插图，并记下它前面最近的标题。"""
    heading = ''
    out = []
    token = re.compile(r'<(h[1-6])[^>]*>(.*?)</\1>|<img([^>]*)>', re.S | re.I)
    for m in token.finditer(body):
        if m.group(1):
            heading = strip_tags(m.group(2))[:40]
            continue
        attrs = m.group(3) or ''
        src_m = re.search(r'src\s*=\s*"([^"]+)"', attrs, re.I)
        alt_m = re.search(r'alt\s*=\s*"([^"]*)"', attrs, re.I)
        if not src_m:
            continue
        style_m = re.search(r'style\s*=\s*"([^"]*)"', attrs, re.I)
        inline = bool(style_m and INLINE_STYLE.search(style_m.group(1)))
        out.append({
            'src': src_m.group(1),
            'alt': (alt_m.group(1) if alt_m else ''),
            'heading': heading,
            'inline': inline,
        })
    return out


def resize(src_path: str, dst_path: str, width: int = 900, quality: int = 72) -> None:
    """用 macOS 自带 sips 缩放，避免依赖 Pillow。"""
    subprocess.run(
        ['sips', '-Z', str(width), '-s', 'formatOptions', str(quality),
         src_path, '--out', dst_path],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    epub_path, root = sys.argv[1], sys.argv[2]
    src_dir = os.path.join(root, '_src')
    img_dir = os.path.join(root, 'assets', 'img', 'original')
    os.makedirs(src_dir, exist_ok=True)
    os.makedirs(img_dir, exist_ok=True)

    z = zipfile.ZipFile(epub_path)
    names = z.namelist()
    texts = sorted(n for n in names if re.search(r'/text\d+\.html$', n))

    manifest = []
    tmp_dir = os.path.join(src_dir, '_tmp')
    os.makedirs(tmp_dir, exist_ok=True)

    for name in texts:
        raw = z.read(name).decode('utf-8', 'replace')
        body = raw.split('<body', 1)[-1]

        txt = strip_tags(body)
        stem = re.search(r'(text\d+)\.html$', name).group(1)
        with open(os.path.join(src_dir, stem + '.txt'), 'w', encoding='utf-8') as f:
            f.write(txt)

        for fig in scan_figures(body):
            if fig['inline']:
                continue
            img_name = os.path.basename(fig['src'])
            if not any(m['file'] == img_name for m in manifest):
                entry = {
                    'file': img_name,
                    'alt': fig['alt'],
                    'heading': fig['heading'],
                    'from': stem,
                }
                manifest.append(entry)

    # 导出并缩放
    exported = 0
    for entry in manifest:
        members = [n for n in names if n.endswith('/' + entry['file'])]
        if not members:
            continue
        data = z.read(members[0])
        tmp = os.path.join(tmp_dir, entry['file'])
        with open(tmp, 'wb') as f:
            f.write(data)
        dst = os.path.join(img_dir, entry['file'])
        try:
            resize(tmp, dst)
            exported += 1
        except subprocess.CalledProcessError:
            with open(dst, 'wb') as f:
                f.write(data)
            exported += 1

    for f in os.listdir(tmp_dir):
        os.remove(os.path.join(tmp_dir, f))
    os.rmdir(tmp_dir)

    with open(os.path.join(src_dir, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)

    total = sum(os.path.getsize(os.path.join(img_dir, e['file']))
                for e in manifest if os.path.exists(os.path.join(img_dir, e['file'])))
    print(f'正文 {len(texts)} 个文件 → _src/')
    print(f'图版 {exported} 张 → assets/img/original/ （{total/1024/1024:.1f} MB）')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
