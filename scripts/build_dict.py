#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Termcheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Termcheck — when does this work enter the public domain",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "When does this work enter the public domain",
        "og:description": "Compute the copyright term end and public-domain date of a list of works from death and publication years — Korea and the US side by side — and see what needs clearing before publication. The list never leaves the browser.",
        "twitter:title": "Termcheck — when does this work enter the public domain",
        "twitter:description": "70 years after death, 70 from publication, and the 50-year term that ended before 2013, on one screen.",
        "description": "Compute the copyright term and public-domain date of a list of works from author death years, publication years and types, with Korea and US terms side by side, and see which rights to clear before publishing. The list stays in the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Termcheck 홈": "Termcheck home",
    "보호기간 판정": "Copyright term check",
    "주요 섹션": "Main sections",
    "목록": "List",
    "판정": "Verdict",
    "전환": "Transitions",
    "작품": "Works",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "목록 넣기로 바로 가기": "Skip to the list input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 작품, 언제": "When does this work",
    "공유저작물이 되는가": "enter the public domain",
    "작품 목록을 그대로 넣으면 저작자 사망연도와 공표연도로 보호기간이 끝나는 해를 계산합니다. 한국은 사후 70년(2013년 7월 이전에 50년이 끝난 작품은 50년), 미국은 발행 95년·사후 70년을 간이로 함께 보여 줍니다. 지금 공개할 수 있는 것, 권리자를 찾아야 하는 것, 몇 년 뒤에 열리는 것까지 한 화면에서 가립니다. 넣은 목록은 저장되지도 전송되지도 않습니다.": "Paste a list of works and Termcheck computes the year their protection ends from the author's death year and the publication year. Korea applies 70 years after death (50 years where the old term had already ended before July 2013); the US is shown as a simplified 95 years from publication or 70 after death. What you can publish now, what needs a rights holder found, and what opens in a few years all appear on one screen. The list is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 목록 넣기": "Try my own list",
    "계산 규칙": "Term rules",
    "사후 70년": "70 after death",
    "한국 원칙": "Korea, default",
    "50년": "50 years",
    "2013년 이전 만료": "ended before 2013",
    "표본 작품": "sample works",
    "전송": "sent",
    "판정 · 한결출판 기획 목록 14점": "Check · Han-gyeol Press, 14 planned works",
    "14작품 · 7열": "14 works · 7 columns",
    "공유 5 · 보호 8 · 미상 1": "5 public · 8 protected · 1 unknown",
    "기초 정보": "Essentials",
    "산정 확정": "Certainty",
    "공개 준비": "Ready to publish",
    "근거 기록": "Evidence",
    "만료": "Ends",
    "겨울 편지": "Winter Letters",
    "공유": "public",
    "산길과 강": "Mountain Path and River",
    "보호": "protected",
    "구술 기록 7편": "Seven Oral History Recordings",
    "미상": "unknown",
    "5점": "5 works",
    "8점": "8 works",
    "다음 전환": "Next opens",
    "미국 보호": "US protected",
    "6점": "6 works",
    # ── 01 목록 ──────────────────────────────────────────────────
    "01 — 목록": "01 — List",
    "작품 목록을 머리글까지 그대로 넣으세요": "Paste the list of works with its header",
    "작품명·저작자·유형·사망연도·공표연도·판본/출처 순으로 쓰면 그대로 읽습니다. 머리글 이름이 달라도 알아보고, 못 알아보면 왼쪽부터 차례로 맡깁니다. 연도에 “?”나 “경”을 붙이면 추정으로 남겨 두고, 비어 있으면 확정하지 않습니다.": "Write title, author, type, death year, publication year and edition/source in that order and it reads them as they are. Different header names are recognised; if none match, the columns are taken from the left. A year marked with “?” or “circa” is kept as an estimate, and an empty year is left unsettled.",
    "작품 표": "Works table",
    "표 파일 고르기": "Choose a table file",
    "표본 — 지금은 공개할 수 없는 목록": "Sample — a list you cannot publish yet",
    "표본 — 공개해도 되는 목록": "Sample — a list that is clear to publish",
    "판정하기": "Check",
    "비우기": "Clear",
    "작품 목록": "List of works",
    "기준 연도": "Base year",
    "오늘 날짜 대신 이 해를 기준으로 “이미 공유인가”를 판정합니다.": "“Already public?” is judged against this year instead of today.",
    "머리글 예 — 작품명, 저작자, 유형(개인·단체명의·업무상·무명·사진·음반·방송), 사망연도, 공표연도, 판본·출처, 비고.": "Header example — title, author, type (personal, collective, work for hire, anonymous, photograph, recording, broadcast), death year, publication year, edition/source, note.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 목록으로 공개를 진행해도 되는가": "Can this list go forward to publication",
    "점수는 네 축의 합입니다. 높은 점수는 “목록이 정리되었고 지금 공유로 둘 수 있다”는 뜻이며, 권리 침해가 없다는 보증이 아닙니다. 확정하지 못한 값은 점수에서 빼고, 무엇이 비었는지 함께 적습니다.": "The score is the sum of four axes. A high score means the list is in order and can stand as public now — not that no right is infringed. Values that could not be settled are left out of the score, and what is missing is written beside it.",
    "판정 점수": "Verdict score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "네 축": "Four axes",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 전환 ──────────────────────────────────────────────────
    "03 — 전환": "03 — Transitions",
    "몇 년 1월 1일에 문이 열리는가": "On which 1 January the door opens",
    "보호기간은 만료 연도의 12월 31일에 끝나고, 다음 해 1월 1일부터 공유저작물이 됩니다. 보호 중인 작품을 그 해별로 묶어, 기다리면 열리는 것과 기다려도 열리지 않는 것을 나눠 보여 줍니다.": "Protection ends on 31 December of the final year, and the work is public from 1 January after it. Protected works are grouped by that year, so you can see what waiting will open and what it will not.",
    "이미 공유": "Already public",
    "보호 중": "Protected",
    "만료 연도 분포": "Final years",
    "앞으로": "Ahead",
    "공유 전환 연표": "Public-domain calendar",
    # ── 04 작품 ──────────────────────────────────────────────────
    "04 — 작품": "04 — Works",
    "작품마다 만료 연도와 판정": "Each work, its final year and verdict",
    "한국 판정이 기준입니다. 미국은 출판·유통을 할 때 함께 보는 참고값이며, 재등록·저작권 표시·외국인 요건에 따라 달라질 수 있습니다.": "The Korean verdict is the standard. The US figure is a reference for publication and distribution, and can change with renewal, notice and foreign-author rules.",
    "작품별 계산": "Computed per work",
    "저작자": "Author",
    "유형": "Type",
    "한국 만료": "Korea ends",
    "공유 전환": "Public from",
    "미국 만료": "US ends",
    "작품 CSV": "Works CSV",
    # ── 05 할 일 ─────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "공개 전에 채울 세 가지": "Three things to fill before publishing",
    "점수를 가장 많이 잃은 축부터 정합니다. 권리는 “모르면 빼는” 것이 아니라 “모르는 것을 적어 두는” 일부터 시작합니다.": "They start from the axis that lost the most. Rights work begins not with removing what you do not know, but with writing it down.",
    "확인 목록": "Checklist",
    # ── 06 보고서 ────────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(작품 수, 기준 연도, 적용한 기간 규칙)을 함께 적습니다. 이 보고서는 법률 검토를 대신하지 않고, 검토에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — number of works, base year, term rules applied. This report does not replace legal review; it leaves the evidence to bring to one.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ──────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 계산하고, 무엇은 계산하지 않는가": "What is computed, and what is not",
    "사후 70년, 다음 해 1월 1일부터": "70 years after death, from the next 1 January",
    "개인저작물은 저작자가 죽은 해의 다음 해부터 70년을 세어, 만료 연도 12월 31일에 보호가 끝납니다. 사망연도가 없으면 공표연도로 대신하지 않고 “미상”으로 남깁니다. 그럴 때는 등록부·판권지·신문 부고에서 사망연도를 먼저 확인하세요.": "A personal work counts 70 years from the year after the author died, and protection ends on 31 December of the final year. With no death year, the tool does not substitute the publication year; it stays “unknown”. Check a register, colophon or newspaper obituary for the death year first.",
    "2013년 이전에 끝난 50년은 그대로": "A 50-year term that ended before 2013 stays ended",
    "2013년 7월 1일 70년으로 늘기 전에 50년이 이미 끝난 작품은 다시 보호되지 않습니다. 그래서 1963년 이전에 사망한 저자의 작품은 대개 이미 공유이고, 1964년 이후 사망자는 70년이 적용됩니다. 단체명의·업무상 저작물과 무명 저작물은 공표 후 70년, 방송은 50년입니다.": "Works whose 50 years had already run out before the term grew to 70 on 1 July 2013 are not protected again. So works by authors who died before 1963 are mostly public already, and deaths from 1964 on get 70 years. Collective and work-for-hire works and anonymous works count 70 years from publication; broadcasts 50.",
    "미국은 간이 계산이다": "The US figure is simplified",
    "미국은 1930년 이전 발행물이 공유이고, 1931~1977년 발행물은 95년(재등록 여부에 따라 다름), 1978년 이후는 사후 70년·발행 95년으로 계산합니다. 재등록·저작권 표시·외국인 요건을 따지지 않은 참고값이므로, 미국에서 유통하려면 별도 확인이 필요합니다.": "In the US, works published before 1930 are public, 1931–1977 publications are counted at 95 years (depending on renewal), and 1978 onward at 70 after death or 95 from publication. It ignores renewal, notice and foreign-author rules, so distribution in the US needs its own check.",
    "이 계산은 목록에 적힌 연도만 봅니다. 저작자 여부가 다투어지는 경우, 공동저작·2차적저작물·편집저작물의 별도 권리, 출판권·배타적발행권, 초상권·소장처 이용조건, 외국 법 적용은 세지 못합니다. 사진은 촬영자와 소장처의 권리가 따로 붙을 수 있고, 음반·방송·실연은 저작권과 별도의 저작인접권이 있습니다. 계산 결과가 공유라도 인용·출처 표기와 소장처 이용 조건은 지켜야 합니다.": "This check sees only the years in the list. It cannot count disputed authorship, separate rights in joint, derivative and collective works, publishing and exclusive-distribution rights, portrait rights, a holding institution's terms, or foreign law. A photograph may carry the photographer's and the holder's rights separately, and recordings, broadcasts and performances carry neighbouring rights apart from copyright. Even when a work is public, credit and the holder's terms still apply.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "작품 목록에서 저작자 사망연도·공표연도·유형으로 한국과 미국의 보호기간 만료 시점을 계산하고, 공개·게재 전에 확인할 권리 위험을 가려내는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that computes the copyright term end and public-domain date of a list of works from death years, publication years and types, Korea and the US side by side, and shows the rights to clear before publication. It neither stores nor sends the list.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 보호기간을 계산합니다. JavaScript를 켜 주세요.": "This tool computes terms in your browser. Please turn on JavaScript.",
    # ── 속성 ─────────────────────────────────────────────────────
    "보호기간 판정 요약": "Copyright term check summary",
    "심각도 필터": "Filter by severity",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
