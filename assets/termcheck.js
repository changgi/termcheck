/*!
 * termcheck.js — 작품 목록에서 보호기간 만료(공유저작물 전환) 시점을 계산하고,
 * 공개·게재 전에 확인해야 할 권리 위험을 가린다.
 *
 * 판정 축(100점)
 *   기초 정보 25 · 산정 확정 25 · 공개 준비 30 · 근거 기록 20
 *
 * 계산은 한국 저작권법(제39조~제41조, 2013.7.1 시행 70년)과 미국 연방법(간이)을
 * 나란히 적용하고, 확정할 수 없는 값은 확정하지 않은 채로 남긴다.
 * 모든 계산은 브라우저 안에서만 한다.
 */

export const VERSION = '1.0.0';
export const RULE_DATE = '2026-12-09';

/* ── 표 읽기 ────────────────────────────────────────────────── */

export function detectDelimiter(line) {
  const counts = [
    [',', (line.match(/,/g) || []).length],
    ['\t', (line.match(/\t/g) || []).length],
    [';', (line.match(/;/g) || []).length],
  ].sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ',';
}

export function splitLine(line, delim) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i += 1; }
      else quoted = !quoted;
    } else if (ch === delim && !quoted) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function parseTable(text) {
  const raw = String(text || '').replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
  const lines = raw.split('\n');
  const first = lines.findIndex((l) => l.trim());
  if (first < 0) return { ok: false, error: 'empty' };
  const delim = detectDelimiter(lines[first]);
  const header = splitLine(lines[first], delim).map((h, i) => h.trim() || `열${i + 1}`);
  const rows = [];
  for (let i = first + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cells = splitLine(lines[i], delim);
    while (cells.length < header.length) cells.push('');
    rows.push({ line: i + 1, cells: cells.slice(0, header.length) });
  }
  if (!rows.length) return { ok: false, error: 'norows', header, delim };
  return { ok: true, header, rows, delim };
}

/* ── 열 찾기 ────────────────────────────────────────────────── */

const FIELDS = [
  { key: 'title', re: /작품|제목|서명|자료명|title|work|item|name/i },
  { key: 'author', re: /저작자|작가|글쓴이|만든이|author|creator|writer|artist/i },
  { key: 'type', re: /유형|종류|자료유형|저작물\s*종류|type|kind|category/i },
  { key: 'death', re: /사망|몰년|서거|작고|death|died/i },
  { key: 'pub', re: /공표|발행|출판|발간|간행|published|publication|issued|year/i },
  { key: 'source', re: /판본|출처|근거|소장|edition|source|provenance|basis/i },
  { key: 'note', re: /비고|메모|참고|note|memo|remark/i },
];

export function mapColumns(header) {
  const map = {};
  const used = new Set();
  for (const f of FIELDS) {
    const idx = header.findIndex((h, i) => !used.has(i) && f.re.test(h));
    if (idx >= 0) { map[f.key] = idx; used.add(idx); }
  }
  // 머리글을 못 알아보면 왼쪽부터 차례로 맡는다.
  const order = ['title', 'author', 'type', 'death', 'pub', 'source', 'note'];
  for (const key of order) {
    if (map[key] != null) continue;
    const free = header.findIndex((_, i) => !used.has(i));
    if (free < 0) break;
    if (key === 'title' || key === 'author' || key === 'type') { map[key] = free; used.add(free); }
  }
  return map;
}

/* ── 값 풀기 ────────────────────────────────────────────────── */

const UNKNOWN_WORDS = /^(미상|모름|불명|미확인|unknown|unknown author|n\/a|na|-|—|\?)$/i;

export function isUnknown(v) {
  const s = String(v == null ? '' : v).trim();
  return s === '' || UNKNOWN_WORDS.test(s) || /^(저자\s*)?미상/.test(s);
}

export function parseYear(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw || UNKNOWN_WORDS.test(raw)) return { year: null, estimated: false, unknown: true, raw };
  const m = raw.match(/(\d{4})/);
  if (!m) return { year: null, estimated: false, unknown: true, raw };
  const year = Number(m[1]);
  const estimated = /[?？~∼〜]|경|쯤|추정|대략|circa|c\.|ca\.|about|approx/i.test(raw);
  return { year, estimated, unknown: false, raw };
}

export const TYPES = [
  { key: 'phonogram', ko: '음반', en: 'phonogram', re: /음반|레코드|lp|cd|phonogram|sound\s*recording|record(?:ing)?\b/i },
  { key: 'broadcast', ko: '방송', en: 'broadcast', re: /방송|broadcast/i },
  { key: 'performance', ko: '실연', en: 'performance', re: /실연|공연|performance/i },
  { key: 'collective', ko: '단체명의', en: 'collective', re: /단체|법인|기관\s*명의|collective|corporate|institutional/i },
  { key: 'workhire', ko: '업무상', en: 'work for hire', re: /업무상|직무상|work\s*for\s*hire|employee/i },
  { key: 'anonymous', ko: '무명', en: 'anonymous', re: /무명|익명|anonymous|unknown\s*author/i },
  { key: 'photo', ko: '사진', en: 'photograph', re: /사진|photo/i },
  { key: 'film', ko: '영상', en: 'film', re: /영상|영화|film|movie|video/i },
  { key: 'personal', ko: '개인', en: 'personal', re: /개인|저술|저작|personal|individual|text|book/i },
];

export function parseType(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return { key: 'unknown', ko: '미상', en: 'unknown' };
  for (const t of TYPES) if (t.re.test(s)) return { key: t.key, ko: t.ko, en: t.en };
  return { key: 'unknown', ko: s, en: s };
}

/* ── 보호기간 ───────────────────────────────────────────────── */

/** 한국 저작권법: 원칙 사후 70년, 2013.7.1 이전에 50년이 만료된 작품은 50년. */
export function krTerm({ type, death, pub }) {
  const kind = type.key;
  const byDeath = (kind === 'personal' || kind === 'photo' || kind === 'unknown') && death;
  const basisYear = byDeath ? death : pub;
  const basis = byDeath ? 'death' : 'pub';
  let years;
  if (kind === 'broadcast') years = 50;
  else if (kind === 'phonogram' || kind === 'performance' || kind === 'collective' || kind === 'workhire' || kind === 'film') years = 70;
  else if (kind === 'anonymous') years = 70;
  else years = 70;
  // 개인저작물은 사망연도가 없으면 기간을 확정하지 않는다(공표연도로 대신하지 않는다).
  if (!basisYear) return { expiry: null, basis, years, legacy: false };
  if (basis === 'pub' && (kind === 'personal' || kind === 'photo' || kind === 'unknown') && !death) {
    return { expiry: null, basis, years, legacy: false };
  }
  const legacy = basisYear + 50 < 2013;
  if (legacy) years = 50;
  return { expiry: basisYear + years, basis, years, legacy };
}

/** 미국 연방법 간이 계산 — 95년(발행) / 사후 70년. 재등록·표시 요건은 따지지 않는다. */
export function usTerm({ type, death, pub }) {
  const kind = type.key;
  const personal = kind === 'personal' || kind === 'photo' || kind === 'unknown';
  if (pub) {
    if (pub >= 1978) {
      if (personal && death) return { expiry: death + 70, basis: 'death' };
      return { expiry: pub + 95, basis: 'pub' };
    }
    return { expiry: pub + 95, basis: 'pub' };
  }
  if (death) return { expiry: death + 70, basis: 'death' };
  return { expiry: null, basis: null };

}

/* ── 판정 ───────────────────────────────────────────────────── */

function gradeFor(score) {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 85) return 'B+';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

const FOREIGN = /외국|해외|국외|일본|중국|영국|프랑스|독일|미국|러시아|foreign|abroad|japan|china|uk|france|germany|usa|u\.s\./i;
const NEW_EDITION = /개정|증보|재판|신판|2판|3판|제?\s*\d+\s*판|revised|new edition|2nd|3rd|enlarged/i;

export function computeWork(row, map) {
  const get = (key) => (map[key] == null ? '' : String(row.cells[map[key]] == null ? '' : row.cells[map[key]]).trim());
  const title = get('title');
  const authorRaw = get('author');
  const typeRaw = get('type');
  const sourceRaw = get('source');
  const noteRaw = get('note');
  const deathIn = parseYear(get('death'));
  const pubIn = parseYear(get('pub'));
  const type = parseType(typeRaw);
  const authorUnknown = isUnknown(authorRaw) || type.key === 'anonymous';
  const death = deathIn.year;
  const pub = pubIn.year;

  // 저작자가 없으면(무명·미상) 개인저작물이 아니라 무명 저작물로 계산한다.
  const termType = authorUnknown && ['personal', 'photo', 'unknown'].includes(type.key)
    ? { key: 'anonymous', ko: '무명', en: 'anonymous' }
    : type;
  const kr = krTerm({ type: termType, death, pub });
  const us = usTerm({ type: termType, death, pub });
  const flags = [];

  if (!title) flags.push('title_missing');
  if (authorUnknown) flags.push('rights_unknown');
  else if (!authorRaw) flags.push('author_missing');
  if (type.key === 'unknown') flags.push('type_unknown');
  if (!death && !pub) flags.push('year_missing');
  if (deathIn.estimated || pubIn.estimated) flags.push('estimated_year');
  if (type.key === 'phonogram' || type.key === 'broadcast' || type.key === 'performance') flags.push('adjacent_right');
  if (type.key === 'photo') flags.push('photo_rights');
  if (death && pub && pub > death) flags.push('posthumous');
  if (NEW_EDITION.test(`${get('source')} ${noteRaw}`)) flags.push('edition_new');
  if (FOREIGN.test(`${sourceRaw} ${noteRaw}`)) flags.push('foreign_work');
  if (!sourceRaw) flags.push('source_missing');

  return {
    line: row.line,
    title: title || '(제목 없음)',
    author: authorUnknown ? '' : authorRaw,
    authorUnknown,
    type,
    typeRaw,
    death,
    pub,
    deathRaw: get('death'),
    pubRaw: get('pub'),
    source: sourceRaw,
    note: noteRaw,
    krExpiry: kr.expiry,
    krBasis: kr.basis,
    krYears: kr.years,
    krLegacy: kr.legacy,
    usExpiry: us.expiry,
    usBasis: us.basis,
    flags,
  };
}

export function analyze(parsed, opts = {}) {
  if (!parsed || parsed.ok === false) return parsed;
  const baseYear = Math.max(1900, Math.min(2200, Number(opts.baseYear) || new Date().getFullYear()));
  const map = mapColumns(parsed.header);
  const works = parsed.rows.map((r) => computeWork(r, map));

  for (const w of works) {
    // 한국 기준으로 판정한다. 미국은 출판·유통을 할 때 함께 본다.
    if (w.krExpiry == null) w.verdict = 'unknown';
    else if (baseYear > w.krExpiry) w.verdict = 'public';
    else w.verdict = 'protected';
    w.pdFrom = w.krExpiry == null ? null : w.krExpiry + 1;
    w.yearsLeft = w.krExpiry == null ? null : Math.max(0, w.krExpiry - baseYear + 1);
    if (w.verdict === 'protected' && w.yearsLeft != null && w.yearsLeft <= 3) w.flags.push('expiring_soon');
    if (w.verdict === 'protected') w.flags.push('still_protected');
  }

  const total = works.length;
  const pd = works.filter((w) => w.verdict === 'public');
  const protectedList = works.filter((w) => w.verdict === 'protected');
  const unknownList = works.filter((w) => w.verdict === 'unknown');
  const sourceFilled = works.filter((w) => w.source);
  const uncertain = works.filter((w) => w.flags.includes('estimated_year') || w.flags.includes('rights_unknown') || w.flags.includes('year_missing') || w.flags.includes('foreign_work') || w.flags.includes('type_unknown'));

  // 다음 공유 전환 — 보호 중인 작품을 만료 연도별로 묶는다.
  const transitions = [];
  const byYear = new Map();
  for (const w of protectedList) {
    if (w.krExpiry == null) continue;
    const from = w.pdFrom;
    if (!byYear.has(from)) byYear.set(from, []);
    byYear.get(from).push(w.title);
  }
  [...byYear.keys()].sort((a, b) => a - b).forEach((year) => transitions.push({ year, titles: byYear.get(year) }));

  const findings = [];
  const push = (code, severity, list, data = {}) => {
    if (!list || !list.length) return;
    findings.push({ code, severity, rows: list.map((w) => w.line).slice(0, 40), data: { n: list.length, ...data } });
  };
  push('rights_unknown', 'high', works.filter((w) => w.flags.includes('rights_unknown')), {
    names: works.filter((w) => w.flags.includes('rights_unknown')).map((w) => w.title).slice(0, 6),
  });
  push('still_protected', 'high', protectedList, {
    earliest: protectedList.length ? Math.min(...protectedList.map((w) => w.krExpiry)) : null,
    latest: protectedList.length ? Math.max(...protectedList.map((w) => w.krExpiry)) : null,
    names: protectedList.map((w) => `${w.title}(${w.pdFrom})`).slice(0, 5),
  });
  push('year_missing', 'high', works.filter((w) => w.flags.includes('year_missing')), {
    names: works.filter((w) => w.flags.includes('year_missing')).map((w) => w.title).slice(0, 6),
  });
  push('author_missing', 'med', works.filter((w) => w.flags.includes('author_missing')), {
    names: works.filter((w) => w.flags.includes('author_missing')).map((w) => w.title).slice(0, 6),
  });
  push('edition_new', 'med', works.filter((w) => w.flags.includes('edition_new')), {
    names: works.filter((w) => w.flags.includes('edition_new')).map((w) => w.title).slice(0, 6),
  });
  push('foreign_work', 'med', works.filter((w) => w.flags.includes('foreign_work')), {
    names: works.filter((w) => w.flags.includes('foreign_work')).map((w) => w.title).slice(0, 6),
  });
  push('adjacent_right', 'med', works.filter((w) => w.flags.includes('adjacent_right')), {
    names: works.filter((w) => w.flags.includes('adjacent_right')).map((w) => w.title).slice(0, 6),
  });
  push('source_missing', 'med', works.filter((w) => w.flags.includes('source_missing')), {
    n: works.filter((w) => w.flags.includes('source_missing')).length,
  });
  push('type_unknown', 'low', works.filter((w) => w.flags.includes('type_unknown')), {
    names: works.filter((w) => w.flags.includes('type_unknown')).map((w) => w.title).slice(0, 6),
  });
  push('estimated_year', 'low', works.filter((w) => w.flags.includes('estimated_year')), {
    names: works.filter((w) => w.flags.includes('estimated_year')).map((w) => w.title).slice(0, 6),
  });
  push('posthumous', 'low', works.filter((w) => w.flags.includes('posthumous')), {
    names: works.filter((w) => w.flags.includes('posthumous')).map((w) => w.title).slice(0, 6),
  });
  push('photo_rights', 'low', works.filter((w) => w.flags.includes('photo_rights')), {
    names: works.filter((w) => w.flags.includes('photo_rights')).map((w) => w.title).slice(0, 6),
  });
  push('expiring_soon', 'low', works.filter((w) => w.flags.includes('expiring_soon')), {
    years: works.filter((w) => w.flags.includes('expiring_soon')).map((w) => `${w.title} ${w.pdFrom}`),
  });

  // 점수
  const basePer = (w) => (w.title && w.title !== '(제목 없음)' ? 4 : 0) + (w.author ? 6 : 0) + (w.type.key !== 'unknown' ? 6 : 0) + (w.death || w.pub ? 9 : 0);
  const baseScore = total ? (works.reduce((s, w) => s + basePer(w), 0) / (total * 25)) * 25 : 0;
  const certaintyScore = total ? 25 * (1 - uncertain.length / total) : 0;
  const readyScore = total ? 30 * (pd.length / total) : 0;
  const evidenceScore = total ? 20 * (sourceFilled.length / total) : 0;

  const axes = {
    base: Math.round(baseScore * 10) / 10,
    certainty: Math.round(certaintyScore * 10) / 10,
    ready: Math.round(readyScore * 10) / 10,
    evidence: Math.round(evidenceScore * 10) / 10,
  };
  const score = Math.round((axes.base + axes.certainty + axes.ready + axes.evidence) * 10) / 10;

  return {
    ok: true,
    baseYear,
    map,
    works,
    transitions,
    axes,
    score,
    grade: gradeFor(score),
    band: score >= 92 ? 'ready' : score >= 60 ? 'partial' : 'poor',
    findings,
    stats: {
      rows: total,
      publicDomain: pd.length,
      protected: protectedList.length,
      unknown: unknownList.length,
      pdShare: total ? pd.length / total : 0,
      sourceShare: total ? sourceFilled.length / total : 0,
      uncertain: uncertain.length,
      nextYear: transitions.length ? transitions[0].year : null,
      lastYear: transitions.length ? transitions[transitions.length - 1].year : null,
      baseYear,
      ruleDate: RULE_DATE,
    },
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */

export function toCsv(result, lang = 'ko') {
  const en = lang === 'en';
  const head = en
    ? ['Title', 'Author', 'Type', 'Korea protected through', 'Public domain from', 'US protected through', 'Verdict']
    : ['작품', '저작자', '유형', '한국 보호 만료', '공유 전환', '미국 보호 만료', '판정'];
  const esc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const verdict = { public: en ? 'public domain' : '공유', protected: en ? 'protected' : '보호', unknown: en ? 'unknown' : '미상' };
  const lines = [head.join(',')];
  for (const w of result.works) {
    lines.push([
      w.title,
      w.authorUnknown ? (en ? 'unknown' : '미상') : w.author,
      en ? w.type.en : w.type.ko,
      w.krExpiry == null ? '' : w.krExpiry,
      w.pdFrom == null ? '' : w.pdFrom,
      w.usExpiry == null ? '' : w.usExpiry,
      verdict[w.verdict],
    ].map(esc).join(','));
  }
  return '\uFEFF' + lines.join('\n') + '\n';
}

export function typeLabel(type, lang = 'ko') {
  return lang === 'en' ? type.en : type.ko;
}
