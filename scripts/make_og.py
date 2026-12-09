#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Termcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용."""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 241, 234)
CARD = (255, 253, 248)
INK = (26, 34, 48)
MUT = (76, 85, 100)
FAINT = (92, 90, 76)
RULE = (213, 211, 198)
INDIGO = (59, 74, 107)
SIGNAL = (138, 90, 31)
OK = (47, 107, 87)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


sans = lambda s: _font(FONT_SANS, s)
sans_b = lambda s: _font(FONT_SANS_B, s)
serif_b = lambda s: _font(FONT_SERIF_B, s)
mono = lambda s: _font(FONT_MONO, s)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def icon(size, path):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rounded(d, (0, 0, size - 1, size - 1), max(6, size // 7), INDIGO)
    # 시계 — 기간이 끝나는 해
    cx = cy = size / 2
    r = size * 0.30
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(232, 238, 245), width=max(2, size // 34))
    d.line((cx, cy, cx, cy - r * 0.62), fill=(216, 160, 122), width=max(2, size // 30))
    d.line((cx, cy, cx + r * 0.52, cy + r * 0.30), fill=(232, 238, 245), width=max(2, size // 34))
    d.ellipse((cx - size * 0.035, cy - size * 0.035, cx + size * 0.035, cy + size * 0.035), fill=(232, 238, 245))
    img.save(path)
    return img


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Termcheck">
  <rect width="64" height="64" rx="13" fill="#3b4a6b"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="#e8eef8" stroke-width="2.5"/>
  <path d="M32 32 V19" stroke="#d8a07a" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M32 32 l10 7" stroke="#e8eef8" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="2.6" fill="#e8eef8"/>
</svg>
"""
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(H):
        if y % 4 == 0:
            d.line((0, y, W, y), fill=(238, 235, 226), width=1)
    d.rectangle((0, 0, W, 78), fill=(249, 247, 240))
    d.line((0, 78, W, 78), fill=RULE, width=2)
    d.text((64, 26), "Termcheck", font=serif_b(30), fill=INK)
    d.text((300, 34), "보호기간 판정", font=sans(17), fill=FAINT)
    d.text((W - 64, 38), "changgi.github.io/termcheck", font=mono(15), fill=FAINT, anchor="ra")

    d.text((64, 140), "이 작품, 언제", font=serif_b(58), fill=INK)
    d.text((64, 210), "공유저작물이 되는가", font=serif_b(58), fill=INDIGO)
    d.text((66, 300), "저작자 사망연도와 공표연도로 보호기간이 끝나는 해를 계산해", font=sans(22), fill=MUT)
    d.text((66, 336), "지금 공개할 것과 허락받을 것을 가립니다.", font=sans(22), fill=MUT)

    x0, y0, x1, y1 = 700, 130, 1136, 546
    rounded(d, (x0, y0, x1, y1), 18, CARD, RULE, 2)
    d.rectangle((x0, y0, x1, y0 + 46), fill=(238, 235, 226))
    d.text((x0 + 20, y0 + 15), "판정 · 한결출판 14점", font=sans_b(15), fill=INK)
    d.text((x0 + 20, y0 + 74), "D", font=serif_b(56), fill=INDIGO)
    d.text((x0 + 70, y0 + 88), "69.4", font=serif_b(44), fill=INDIGO)
    d.text((x0 + 196, y0 + 96), "/ 100", font=mono(18), fill=FAINT)
    rows = [("이미 공유", "5점", OK), ("보호 중", "8점", SIGNAL), ("미상", "1점", SIGNAL), ("다음 전환", "2039", INDIGO)]
    for i, (k, v, col) in enumerate(rows):
        ry = y0 + 178 + i * 56
        d.text((x0 + 24, ry), k, font=sans(18), fill=MUT)
        d.text((x1 - 24, ry - 3), v, font=sans_b(21), fill=col, anchor="ra")
        d.line((x0 + 24, ry + 38, x1 - 24, ry + 38), fill=(231, 228, 216), width=1)

    d.text((64, 470), "사후 70년", font=serif_b(40), fill=INDIGO)
    d.text((64, 520), "한국 원칙", font=sans(16), fill=MUT)
    d.text((276, 470), "50년", font=serif_b(40), fill=INDIGO)
    d.text((276, 520), "2013년 이전 만료", font=sans(16), fill=MUT)
    d.text((520, 470), "0", font=serif_b(40), fill=INDIGO)
    d.text((520, 520), "전송", font=sans(16), fill=MUT)

    d.line((64, 580, W - 64, 580), fill=RULE, width=2)
    d.text((64, 594), "만료 연도 12월 31일까지 보호 · 다음 해 1월 1일 공유 · 미국은 간이 계산", font=sans(15), fill=FAINT)
    img.save(ROOT / "og.png")
    print("icons + og.png")


if __name__ == "__main__":
    main()
