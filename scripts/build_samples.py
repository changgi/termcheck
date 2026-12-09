#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 목록 두 벌을 만든다 — 지금은 공개할 수 없는 목록 / 공개해도 되는 목록.

같은 사례를 한국어·영어 머리글로 두 번 쓴다(계산은 언어와 무관하게 같다).
작품·저작자·기관은 모두 가상이며, 연도만 실제 규칙(사후 70년·2013년 이전 50년 만료)을
적용해 계산한다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import csv
import io
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

HEAD_KO = ["작품명", "저작자", "유형", "사망연도", "공표연도", "판본·출처", "비고"]
HEAD_EN = ["Title", "Author", "Type", "Death year", "Published", "Edition / source", "Note"]

BUSY = [
    ("겨울 편지", "Winter Letters", "김도현", "Kim Do-hyeon", "개인", "personal", "1961", "1961", "1998", "1998", "초판 · 판권지", "first edition · colophon", ""),
    ("산길과 강", "Mountain Path and River", "박서우", "Park Seo-u", "개인", "personal", "1985", "1985", "2011", "2011", "개정판 · 판권지", "revised edition · colophon", "증보 2판"),
    ("바닷가의 기록", "Notes from the Shore", "이난영", "Yi Nan-yeong", "개인", "personal", "2019", "2019", "1992", "1992", "초판 · 판권지", "first edition · colophon", ""),
    ("마을지 1집", "Village Chronicles, vol. 1", "한결마을 편찬위원회", "Han-gyeol Village Editorial Board", "단체명의", "collective", "", "", "1982", "1982", "발간사", "foreword", ""),
    ("민요 채록 음반", "Folk Song Field Recordings", "한결문화원", "Han-gyeol Cultural Institute", "음반", "phonogram", "", "", "1979", "1979", "LP · 해설지", "LP · liner notes", ""),
    ("1900년대 사진 12점", "Twelve Photographs, 1900s", "미상", "unknown", "사진", "photograph", "", "", "1910", "1910", "소장 대장", "holding register", ""),
    ("기행 일기", "Travel Diary", "저자 미상", "unknown author", "무명", "anonymous", "", "", "1935", "1935", "필사본 · 소장 대장", "manuscript · holding register", ""),
    ("옛 지도 해설", "Commentary on Old Maps", "정운", "Jeong Un", "단체명의", "collective", "", "", "1968", "1968", "초판 · 판권지", "first edition · colophon", "편집위원 공저"),
    ("번역 시선집", "Anthology in Translation", "서지훈", "Seo Ji-hun", "개인", "personal", "1974", "1974", "2003", "2003", "재판 · 판권지", "reprint · colophon", ""),
    ("구술 기록 7편", "Seven Oral History Recordings", "", "", "개인", "personal", "", "", "", "", "채록 · 동의서", "interview · consent form", ""),
    ("사진집 『항구』", "\"Harbour\", a photobook", "J. Hartley", "J. Hartley", "사진", "photograph", "1952", "1952", "1968", "1968", "원서 · 외국 판권지", "original edition · foreign colophon", "영국"),
    ("교양 강의록", "General Lecture Notes", "최민", "Choi Min", "업무상", "work for hire", "", "", "1994", "1994", "기관 발간", "institutional publication", ""),
    ("사진 화보", "Photo Feature", "한결출판 편집부", "Han-gyeol Press Editorial", "업무상", "work for hire", "", "", "2008", "2008", "초판 · 판권지", "first edition · colophon", "촬영자 별도"),
    ("옛 신문 스크랩", "Old Newspaper Clippings", "미상", "unknown", "무명", "anonymous", "", "", "1929", "1929", "스크랩 · 소장 대장", "scrapbook · holding register", ""),
]

CLEAN = [
    ("옛 지도 해설", "Commentary on Old Maps", "정운", "Jeong Un", "개인", "personal", "1908", "1908", "1896", "1896", "초판 · 판권지", "first edition · colophon", ""),
    ("봄의 노래", "Song of Spring", "김소한", "Kim So-han", "개인", "personal", "1945", "1945", "1938", "1938", "초판 · 판권지", "first edition · colophon", ""),
    ("마을지 1집", "Village Chronicles, vol. 1", "한결마을 편찬위원회", "Han-gyeol Village Editorial Board", "단체명의", "collective", "", "", "1958", "1958", "발간사", "foreword", ""),
    ("사진 12점", "Twelve Photographs", "이정호", "Yi Jeong-ho", "사진", "photograph", "1931", "1931", "1910", "1910", "원판 · 소장 대장", "original plate · holding register", ""),
    ("기행 일기", "Travel Diary", "박문수", "Park Mun-su", "개인", "personal", "1936", "1936", "1924", "1924", "필사본 · 소장 대장", "manuscript · holding register", ""),
    ("항구 사진", "Harbour Photograph", "이정호", "Yi Jeong-ho", "사진", "photograph", "1931", "1931", "1924", "1924", "원판 · 소장 대장", "original plate · holding register", ""),
    ("민요 채록 음반", "Folk Song Field Recordings", "한결문화원", "Han-gyeol Cultural Institute", "음반", "phonogram", "", "", "1950", "1950", "LP · 해설지", "LP · liner notes", ""),
    ("옛 신문 스크랩", "Old Newspaper Clippings", "한결자료실", "Han-gyeol Reading Room", "단체명의", "collective", "", "", "1929", "1929", "스크랩 · 소장 대장", "scrapbook · holding register", ""),
    ("번역 시선집", "Anthology in Translation", "서지훈", "Seo Ji-hun", "개인", "personal", "1938", "1938", "1930", "1930", "초판 · 판권지", "first edition · colophon", ""),
    ("강의록", "Lecture Notes", "최민", "Choi Min", "업무상", "work for hire", "", "", "1949", "1949", "기관 발간", "institutional publication", ""),
]


def table(rows, lang: str) -> str:
    head = HEAD_KO if lang == "ko" else HEAD_EN
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(head)
    for r in rows:
        title, title_en, author, author_en, type_ko, type_en, death, death_en, pub, pub_en, src, src_en, note = r
        if lang == "ko":
            w.writerow([title, author, type_ko, death, pub, src, note])
        else:
            w.writerow([title_en, author_en, type_en, death_en, pub_en, src_en, ""])
    return buf.getvalue()


def main() -> None:
    DATA.mkdir(exist_ok=True)
    files = {
        "sample-busy-ko.csv": table(BUSY, "ko"),
        "sample-busy-en.csv": table(BUSY, "en"),
        "sample-clean-ko.csv": table(CLEAN, "ko"),
        "sample-clean-en.csv": table(CLEAN, "en"),
    }
    for name, text in files.items():
        (DATA / name).write_text(text, encoding="utf-8")

    def js(name: str, text: str) -> str:
        return f'export const {name} = `{text.replace("`", "\\`")}`;\n'

    body = "/* 표본 — 스크립트가 만든다(scripts/build_samples.py). 직접 고치지 말 것. */\n\n"
    body += js("SAMPLE_BUSY_KO", files["sample-busy-ko.csv"]) + "\n"
    body += js("SAMPLE_BUSY_EN", files["sample-busy-en.csv"]) + "\n"
    body += js("SAMPLE_CLEAN_KO", files["sample-clean-ko.csv"]) + "\n"
    body += js("SAMPLE_CLEAN_EN", files["sample-clean-en.csv"]) + "\n"
    body += """
export function sample(kind, lang = "ko") {
  const k = String(kind || "busy");
  const en = lang === "en";
  if (k === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BUSY_EN : SAMPLE_BUSY_KO;
}

export const SAMPLES = { busy: SAMPLE_BUSY_KO, clean: SAMPLE_CLEAN_KO };
"""
    (DATA / "samples.js").write_text(body, encoding="utf-8")
    print("wrote", len(files), "csv + samples.js")


if __name__ == "__main__":
    main()
