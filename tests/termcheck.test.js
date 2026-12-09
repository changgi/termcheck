import { describe, it, expect } from "vitest";
import {
  parseTable, splitLine, detectDelimiter, mapColumns, parseYear, parseType,
  krTerm, usTerm, computeWork, analyze, toCsv, typeLabel, VERSION, RULE_DATE,
} from "../assets/termcheck.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const q = (text, baseYear = 2026) => analyze(parseTable(text), { baseYear });
const codes = (r) => r.findings.map((f) => f.code);
const P = parseType("개인");
const C = parseType("단체명의");
const A = parseType("무명");
const B = parseType("방송");

describe("표 읽기", () => {
  it("쉼표와 탭을 읽는다", () => {
    const p = parseTable("작품명,저작자\n겨울 편지,김도현");
    expect(p.ok).toBe(true);
    expect(p.header).toEqual(["작품명", "저작자"]);
    expect(p.rows).toHaveLength(1);
    expect(parseTable("작품명\t저작자\n겨울 편지\t김도현").delim).toBe("\t");
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    expect(splitLine('"항구, 사진",사진', ",")).toEqual(["항구, 사진", "사진"]);
    expect(detectDelimiter("a\tb\tc")).toBe("\t");
  });

  it("빈 표는 오류", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable("작품명,저작자").error).toBe("norows");
  });
});

describe("머리글 알아보기", () => {
  it("한국어 머리글을 자리에 맞춘다", () => {
    const m = mapColumns(["작품명", "저작자", "유형", "사망연도", "공표연도", "판본·출처", "비고"]);
    expect(m).toMatchObject({ title: 0, author: 1, type: 2, death: 3, pub: 4, source: 5, note: 6 });
  });

  it("영문 머리글도 알아본다", () => {
    const m = mapColumns(["Title", "Author", "Type", "Death year", "Published", "Edition / source", "Note"]);
    expect(m).toMatchObject({ title: 0, author: 1, type: 2, death: 3, pub: 4, source: 5, note: 6 });
  });

  it("모르는 머리글은 왼쪽부터 맡긴다", () => {
    const m = mapColumns(["가", "나", "다", "라"]);
    expect(m.title).toBe(0);
    expect(m.author).toBe(1);
    expect(m.type).toBe(2);
  });
});

describe("값 풀기", () => {
  it("연도와 추정 표시를 가른다", () => {
    expect(parseYear("1961").year).toBe(1961);
    expect(parseYear("1961").estimated).toBe(false);
    expect(parseYear("1961?").estimated).toBe(true);
    expect(parseYear("1930년경").estimated).toBe(true);
    expect(parseYear("").unknown).toBe(true);
    expect(parseYear("미상").unknown).toBe(true);
  });

  it("유형을 알아본다", () => {
    expect(parseType("개인").key).toBe("personal");
    expect(parseType("단체명의").key).toBe("collective");
    expect(parseType("업무상").key).toBe("workhire");
    expect(parseType("무명").key).toBe("anonymous");
    expect(parseType("사진").key).toBe("photo");
    expect(parseType("음반").key).toBe("phonogram");
    expect(parseType("방송").key).toBe("broadcast");
    expect(parseType("work for hire").key).toBe("workhire");
    expect(parseType("").key).toBe("unknown");
  });
});

describe("한국 보호기간", () => {
  it("1963년 이전 사망은 50년이 이미 끝났다", () => {
    expect(krTerm({ type: P, death: 1961, pub: 1998 }).expiry).toBe(2011);
    expect(krTerm({ type: P, death: 1961 }).legacy).toBe(true);
  });

  it("1964년 이후 사망은 사후 70년", () => {
    expect(krTerm({ type: P, death: 1965 }).expiry).toBe(2035);
    expect(krTerm({ type: P, death: 2019 }).expiry).toBe(2089);
  });

  it("단체명의·업무상은 공표 후 70년", () => {
    expect(krTerm({ type: C, pub: 1982 }).expiry).toBe(2052);
    expect(krTerm({ type: C, pub: 1958 }).expiry).toBe(2008);
  });

  it("방송은 50년", () => {
    expect(krTerm({ type: B, pub: 1982 }).expiry).toBe(2032);
  });

  it("무명은 공표 후 70년(2013년 이전 만료는 50년)", () => {
    expect(krTerm({ type: A, pub: 1935 }).expiry).toBe(1985);
    expect(krTerm({ type: A, pub: 1990 }).expiry).toBe(2060);
  });

  it("사망연도가 없으면 개인저작물은 확정하지 않는다", () => {
    expect(krTerm({ type: P, pub: 1988 }).expiry).toBe(null);
    expect(krTerm({ type: P, death: null, pub: null }).expiry).toBe(null);
  });
});

describe("미국 보호기간(간이)", () => {
  it("1930년 이전 발행은 95년", () => {
    expect(usTerm({ type: P, pub: 1910 }).expiry).toBe(2005);
    expect(usTerm({ type: P, pub: 1968 }).expiry).toBe(2063);
  });

  it("1978년 이후 개인저작물은 사후 70년", () => {
    expect(usTerm({ type: P, death: 1990, pub: 1980 }).expiry).toBe(2060);
    expect(usTerm({ type: C, pub: 1982 }).expiry).toBe(2077);
  });
});

describe("작품 하나 계산", () => {
  it("유작·개정판·외국 표시를 잡는다", () => {
    const parsed = parseTable("작품명,저작자,유형,사망연도,공표연도,판본·출처,비고\n겨울 편지,김도현,개인,1961,1998,개정판 · 판권지,영국");
    const w = computeWork(parsed.rows[0], mapColumns(parsed.header));
    expect(w.krExpiry).toBe(2011);
    expect(w.usExpiry).toBe(2031);
    expect(w.flags).toContain("posthumous");
    expect(w.flags).toContain("edition_new");
    expect(w.flags).toContain("foreign_work");
  });
});

describe("샘플 판정", () => {
  it("지금은 공개할 수 없는 목록 — 69.4 D", () => {
    const r = q(SAMPLE_BUSY_KO);
    expect(r.score).toBe(69.4);
    expect(r.grade).toBe("D");
    expect(r.axes).toEqual({ base: 22.6, certainty: 16.1, ready: 10.7, evidence: 20 });
    expect(r.stats.publicDomain).toBe(5);
    expect(r.stats.protected).toBe(8);
    expect(r.stats.unknown).toBe(1);
    expect(codes(r)).toEqual([
      "rights_unknown", "still_protected", "year_missing", "edition_new",
      "foreign_work", "adjacent_right", "posthumous", "photo_rights",
    ]);
  });

  it("공개해도 되는 목록 — 100.0 A+", () => {
    const r = q(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.stats.publicDomain).toBe(10);
    expect(r.transitions).toHaveLength(0);
    expect(codes(r)).toEqual(["adjacent_right", "photo_rights"]);
  });

  it("영문 표본도 같은 점수", () => {
    expect(q(SAMPLE_BUSY_EN).score).toBe(69.4);
    expect(q(SAMPLE_CLEAN_EN).score).toBe(100);
    expect(sample("clean", "en")).toBe(SAMPLE_CLEAN_EN);
    expect(sample("busy", "ko")).toBe(SAMPLE_BUSY_KO);
  });

  it("기준 연도를 올리면 공유가 늘어난다", () => {
    const r = q(SAMPLE_BUSY_KO, 2050);
    expect(r.stats.publicDomain).toBe(8);
  });

  it("전환 연표는 만료 다음 해 1월 1일로 묶인다", () => {
    const r = q(SAMPLE_BUSY_KO);
    expect(r.transitions[0].year).toBe(2039);
    expect(r.transitions[0].titles).toEqual(["옛 지도 해설"]);
    expect(r.stats.lastYear).toBe(2090);
  });
});

describe("내보내기·표기", () => {
  it("CSV는 BOM과 머리글을 갖는다", () => {
    const csv = toCsv(q(SAMPLE_BUSY_KO));
    expect(csv.startsWith("\uFEFF작품,")).toBe(true);
    expect(csv.trimEnd().split("\n")).toHaveLength(15);
    expect(csv).toContain("2039");
  });

  it("영문 CSV는 영문 머리글", () => {
    expect(toCsv(q(SAMPLE_BUSY_KO), "en").split("\n")[0]).toContain("Title,Author,Type");
  });

  it("유형 이름은 두 언어", () => {
    expect(typeLabel(P, "ko")).toBe("개인");
    expect(typeLabel(P, "en")).toBe("personal");
  });

  it("버전·규칙 날짜", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
  });
});
