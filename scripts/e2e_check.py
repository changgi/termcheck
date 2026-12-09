#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 기준 연도 → 전환 연표 → 작품 표
→ 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=6, retry_wait=(0.5, 1.0, 2.0, 3.0, 5.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        sb.goto(page, url, attempts=4)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", page.title().startswith("Termcheck"), page.title())
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 자동 판정 — 입력 상태", "14작품" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("표본 점수 69.4", abs(float(page.inner_text("#score")) - 69.4) < 0.05, page.inner_text("#score"))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("발견 8건", page.locator("#findings li").count() == 8, str(page.locator("#findings li").count()))
        check("높음 3건", page.inner_text("#c-high") == "3", page.inner_text("#c-high"))
        check("보통 3건", page.inner_text("#c-med") == "3", page.inner_text("#c-med"))
        check("낮음 2건", page.inner_text("#c-low") == "2", page.inner_text("#c-low"))
        check("작품 14", page.inner_text("#k-total") == "14", page.inner_text("#k-total"))
        check("공유 5", page.inner_text("#k-pd") == "5", page.inner_text("#k-pd"))
        check("보호 8", page.inner_text("#k-prot") == "8", page.inner_text("#k-prot"))
        check("미상 1", page.inner_text("#k-unk") == "1", page.inner_text("#k-unk"))
        check("다음 전환 2039", page.inner_text("#k-next") == "2039", page.inner_text("#k-next"))
        check("분포 막대 6개", page.locator("#chart .tb-bar").count() == 6, str(page.locator("#chart .tb-bar").count()))
        check("전환 연표 8줄", page.locator("#transitions .release-row").count() == 8, str(page.locator("#transitions .release-row").count()))
        check("연표 첫 줄 2039", "2039" in page.inner_text("#transitions .release-row:first-child"), page.inner_text("#transitions .release-row:first-child")[:60])
        check("작품 표 14행", page.locator("#works-table tbody tr").count() == 14, str(page.locator("#works-table tbody tr").count()))
        check("겨울 편지 공유 칩", "공유" in page.inner_text("#works-table tbody tr:first-child"), page.inner_text("#works-table tbody tr:first-child")[:60])
        check("산길과 강 2055", "2055" in page.inner_text("#works-table tbody tr:nth-child(2)"), page.inner_text("#works-table tbody tr:nth-child(2)")[:60])
        check("보고서 문장 7개", page.locator("#report-body li").count() == 7, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))

        if shots:
            page.screenshot(path=str(shots / "termcheck-01-busy-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="low"]')
        check("낮음 필터 2건", page.locator("#findings li").count() == 2, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        # 기준 연도를 옮기면 공개 가능한 작품이 늘어난다
        page.fill("#year-input", "2050")
        page.dispatch_event("#year-input", "change")
        page.wait_for_timeout(500)
        check("2050년 기준 공유 8", page.inner_text("#k-pd") == "8", page.inner_text("#k-pd"))
        page.fill("#year-input", "2026")
        page.dispatch_event("#year-input", "change")
        page.wait_for_timeout(500)
        check("2026년 기준 복귀 5", page.inner_text("#k-pd") == "5", page.inner_text("#k-pd"))

        # 공개해도 되는 목록
        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=15000)
        check("공개 가능 목록 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("공유 10", page.inner_text("#k-pd") == "10", page.inner_text("#k-pd"))
        check("발견 2건", page.locator("#findings li").count() == 2, str(page.locator("#findings li").count()))
        check("전환 연표 비어 있음", "앞으로 열릴 작품이 없습니다" in page.inner_text("#transitions"), page.inner_text("#transitions")[:40])

        page.click("#sample-busy-2")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '69.4'", timeout=15000)
        with page.expect_download() as dl:
            page.click("#export-csv")
        text = pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig")
        check("CSV 내려받기", "작품" in text.splitlines()[0] and len(text.splitlines()) == 15, text.splitlines()[0][:40])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "보호기간 판정" in md, md[:30])
        page.click("#copy-report")
        page.wait_for_timeout(300)

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.on("pageerror", lambda e: errors.append("en:" + str(e)))
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        en_txt = en.inner_text("body")
        ratio = len(HANGUL.findall(en_txt)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", en_txt)))
        check("영문판 한글 0.1% 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 69.4", en.inner_text("#score") == "69.4", en.inner_text("#score"))
        check("영문 h1", "When does this work" in en.inner_text("h1"), en.inner_text("h1")[:40])
        check("영문 연표", "1 January 2039" in en.inner_text("#transitions"), en.inner_text("#transitions")[:60])
        if shots:
            en.screenshot(path=str(shots / "termcheck-06-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mp = ctx.new_page()
        mp.set_viewport_size({"width": 390, "height": 844})
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "termcheck-07-390.png"), full_page=True)
        mp.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
