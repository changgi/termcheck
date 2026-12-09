/*!
 * app.js — Termcheck 화면. 계산은 termcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { parseTable, analyze, toCsv, typeLabel, VERSION, RULE_DATE } from "./termcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const plural = (n, word) => `${NF.format(n)} ${word}${n === 1 ? "" : "s"}`;

let parsed = null;
let state = null;
let filter = "all";

const AXES = [
  { key: "base", max: 25 },
  { key: "certainty", max: 25 },
  { key: "ready", max: 30 },
  { key: "evidence", max: 20 },
];

const T = {
  ko: {
    ready: (s) => `${NF.format(s.rows)}작품 · 공유 ${NF.format(s.publicDomain)} · 보호 ${NF.format(s.protected)} · 미상 ${NF.format(s.unknown)} · 기준 ${NF.format(s.baseYear)}년`,
    empty: "목록을 기다리는 중입니다.",
    noDoc: "판정할 목록이 없습니다.",
    emptyTable: "머리글과 한 작품 이상이 필요합니다.",
    noRows: "읽을 작품이 없습니다.",
    band: {
      ready: "이대로 공개할 만함 — 남은 것은 계약·소장처 조건",
      partial: "절반쯤 정리됨 — 보호 중인 작품과 빈 칸부터",
      poor: "그대로 공개하면 위험 — 권리자와 연도부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "걸리는 자리를 찾지 못했습니다. 남은 것은 계약·소장처 이용 조건을 사람이 보는 몫입니다.",
    axes: { base: "기초 정보", certainty: "산정 확정", ready: "공개 준비", evidence: "근거 기록" },
    code: {
      rights_unknown: {
        title: (d) => `저작자를 모르는 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 무명 저작물로 계산했습니다. 권리자를 찾기 전에는 공유로 단정할 수 없고, 찾지 못하면 고아저작물 이용 절차를 봐야 합니다.`,
      },
      still_protected: {
        title: (d) => `아직 보호 중인 작품 ${NF.format(d.n)}점`,
        text: (d) => `가장 이른 만료가 ${d.earliest}년, 가장 늦은 만료가 ${d.latest}년입니다. ${(d.names || []).join(", ")} — 이 작품들은 게재 허락이나 계약이 먼저입니다.`,
      },
      year_missing: {
        title: (d) => `연도를 확정하지 못한 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 사망연도도 공표연도도 없어 기간을 계산하지 않았습니다. 등록부·판권지·부고에서 한쪽을 먼저 채우세요.`,
      },
      author_missing: {
        title: (d) => `저작자 칸이 빈 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 저자를 모르면 무명인지 미기재인지도 구분되지 않습니다. 판본에서 저자 표기를 확인하세요.`,
      },
      edition_new: {
        title: (d) => `개정·증보·재판 표시가 있는 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 새 판본은 편집·증보 부분에 별도 보호가 붙을 수 있습니다. 원판과 개정판을 나눠 적으세요.`,
      },
      foreign_work: {
        title: (d) => `해외 발행·외국 판권 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 외국 저작물은 그 나라 법과 조약에 따라 기간이 다를 수 있습니다. 원서 판권지와 발행국을 확인하세요.`,
      },
      adjacent_right: {
        title: (d) => `저작인접권이 따로 붙는 자료 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 음반·방송·실연은 저작권과 별도로 제작자·방송사업자·실연자의 권리가 있습니다. 음원을 쓰려면 두 권리를 모두 봐야 합니다.`,
      },
      source_missing: {
        title: (d) => `출처·판본이 빈 작품 ${NF.format(d.n)}점`,
        text: () => "어느 판본의 연도인지 적혀 있지 않습니다. 판권지·소장 대장·등록부 가운데 어디서 확인했는지 한 칸에 적어 두세요.",
      },
      type_unknown: {
        title: (d) => `유형을 알아보지 못한 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 개인·단체명의·무명·음반 중 무엇인지에 따라 기간이 달라집니다. 유형을 적어 주세요.`,
      },
      estimated_year: {
        title: (d) => `연도가 추정인 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — “경·?”로 적힌 연도는 그대로 계산했지만, 확정된 값이 아닙니다. 확정 값을 찾으면 바꿔 주세요.`,
      },
      posthumous: {
        title: (d) => `사망 뒤에 공표된 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.names || []).join(", ")} — 유작은 공표 시점과 상속인·출판사 권리가 따로 붙습니다. 초판 판권지를 함께 보세요.`,
      },
      photo_rights: {
        title: (d) => `사진 ${NF.format(d.n)}점 — 촬영자·소장처 권리`,
        text: (d) => `${(d.names || []).join(", ")} — 사진은 촬영자의 저작권과 소장처의 이용 조건, 인물의 초상권이 겹칩니다. 저작권이 끝나도 나머지 둘은 남습니다.`,
      },
      expiring_soon: {
        title: (d) => `3년 안에 공유로 바뀌는 작품 ${NF.format(d.n)}점`,
        text: (d) => `${(d.years || []).join(", ")} — 기다리면 열립니다. 급하면 그때까지 허락을 받고, 아니면 전환 연도를 기다리세요.`,
      },
    },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 계약·소장처 이용 조건을 사람이 보는 몫입니다.",
    fixNote: (n) => `확인 ${NF.format(n)}건`,
    next: {
      base: "저작자·사망연도·공표연도·유형 네 칸을 먼저 채우세요. 이 칸이 비면 기간을 계산할 수 없습니다.",
      certainty: "“미상·경”으로 남은 값을 판권지·등록부·부고에서 확정하고, 외국 발행물은 발행국을 적으세요.",
      ready: "보호 중인 작품은 게재 허락을 받거나 목록에서 빼세요. 기다리면 열리는 작품은 전환 연도를 적어 두세요.",
      evidence: "어느 판본·소장처에서 연도를 확인했는지 한 칸에 적으세요. 근거 없는 연도는 나중에 뒤집힙니다.",
    },
    chart: { bins: ["이미 공유", "~2030", "2031–2050", "2051–2070", "2071–", "미상"], note: (n) => `${NF.format(n)}작품`, cols: (n) => `${NF.format(n)}점` },
    release: {
      note: (n) => `${NF.format(n)}개 연도`,
      empty: "앞으로 열릴 작품이 없습니다.",
      line: (year, n) => `${year}년 1월 1일 — ${NF.format(n)}점`,
      more: (n) => `외 ${NF.format(n)}점`,
    },
    chip: { public: "공유", protected: "보호", unknown: "미상" },
    table: { empty: "작품이 없습니다.", more: (n) => `외 ${NF.format(n)}점`, none: "—" },
    report: (r) => {
      const S = r.stats;
      const L = [];
      L.push(`${NF.format(S.rows)}작품을 읽어 ${S.baseYear}년 1월 1일을 기준으로 보호기간을 계산했습니다. 한국은 사후 70년, 단체명의·업무상·무명은 공표 후 70년, 방송은 50년이며 2013년 7월 이전에 50년이 끝난 작품은 50년을 적용했습니다.`);
      L.push(`이미 공유인 작품은 ${NF.format(S.publicDomain)}점(${Math.round(S.pdShare * 1000) / 10}%), 보호 중인 작품은 ${NF.format(S.protected)}점, 기간을 확정하지 못한 작품은 ${NF.format(S.unknown)}점입니다.`);
      if (S.nextYear) L.push(`보호 중인 작품 가운데 가장 이른 공유 전환은 ${S.nextYear}년 1월 1일이고, 가장 늦은 전환은 ${S.lastYear}년입니다.`);
      L.push(`출처·판본이 적힌 작품은 ${NF.format(Math.round(S.sourceShare * 100))}%이며, 연도나 저작자가 확정되지 않은 작품은 ${NF.format(S.uncertain)}점입니다.`);
      L.push(`판정은 ${r.score.toFixed(1)}점 ${r.grade}이고, 네 축은 기초 정보 ${r.axes.base}/25 · 산정 확정 ${r.axes.certainty}/25 · 공개 준비 ${r.axes.ready}/30 · 근거 기록 ${r.axes.evidence}/20입니다.`);
      L.push("미국은 발행 95년·사후 70년의 간이 계산으로 함께 적었으며, 재등록·저작권 표시·외국인 요건에 따라 달라질 수 있습니다.");
      L.push("이 계산은 목록의 연도만 봅니다. 공동저작·2차적저작물·편집저작물, 출판권·배타적발행권, 초상권·소장처 이용 조건, 외국 법 적용은 세지 못합니다. 공유라도 출처 표기와 이용 조건은 지켜야 합니다.");
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 5MB보다 큽니다. 필요한 부분만 잘라 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}작품을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.rows)} works · ${NF.format(s.publicDomain)} public · ${NF.format(s.protected)} protected · ${NF.format(s.unknown)} unknown · base ${NF.format(s.baseYear)}`,
    empty: "Waiting for a list.",
    noDoc: "No list to check.",
    emptyTable: "A header and at least one work are needed.",
    noRows: "No works to read.",
    band: {
      ready: "Fit to publish — what remains is contracts and holding terms",
      partial: "Half sorted — protected works and empty cells first",
      poor: "Risky as it stands — rights holders and years first",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was caught. What remains is for a person to check contracts and holding terms.",
    axes: { base: "Essentials", certainty: "Certainty", ready: "Ready to publish", evidence: "Evidence" },
    code: {
      rights_unknown: {
        title: (d) => `No known author — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — counted as anonymous works. Until the rights holder is found this cannot be called public domain; with no holder, an orphan-works route applies.`,
      },
      still_protected: {
        title: (d) => `Still protected — ${plural(d.n, "work")}`,
        text: (d) => `The earliest term ends in ${d.earliest}, the latest in ${d.latest}. ${(d.names || []).join(", ")} — these need permission or a licence first.`,
      },
      year_missing: {
        title: (d) => `No year — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — neither a death year nor a publication year, so no term was computed. Fill one from a colophon, register or obituary.`,
      },
      author_missing: {
        title: (d) => `Empty author cell — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — with no author you cannot tell anonymous from unrecorded. Check the edition.`,
      },
      edition_new: {
        title: (d) => `Revised or enlarged edition — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — a new edition can carry its own protection for the editorial additions. List the original and the revision separately.`,
      },
      foreign_work: {
        title: (d) => `Published or cleared abroad — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — foreign works follow their own law and treaties. Check the original colophon and country of publication.`,
      },
      adjacent_right: {
        title: (d) => `Neighbouring rights — ${plural(d.n, "item")}`,
        text: (d) => `${(d.names || []).join(", ")} — recordings, broadcasts and performances carry separate rights for producers, broadcasters and performers. Using the sound needs both.`,
      },
      source_missing: {
        title: (d) => `No source or edition — ${plural(d.n, "work")}`,
        text: () => "Which edition the year comes from is not recorded. Note whether it was a colophon, a holding register or a registry.",
      },
      type_unknown: {
        title: (d) => `Unknown type — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — personal, collective, anonymous or recording changes the term. State the type.`,
      },
      estimated_year: {
        title: (d) => `Estimated year — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — a year written with “circa” or “?” was used as given, not as fact. Replace it when a firm year turns up.`,
      },
      posthumous: {
        title: (d) => `Published after the author died — ${plural(d.n, "work")}`,
        text: (d) => `${(d.names || []).join(", ")} — a posthumous work brings publication date and heirs' or publisher's rights with it. Read the first-edition colophon.`,
      },
      photo_rights: {
        title: (d) => `Photographer and holder rights — ${plural(d.n, "photograph")}`,
        text: (d) => `${(d.names || []).join(", ")} — a photograph layers the photographer's copyright, the holder's terms and the sitter's portrait right. The other two remain after copyright ends.`,
      },
      expiring_soon: {
        title: (d) => `Turning public within three years — ${plural(d.n, "work")}`,
        text: (d) => `${(d.years || []).join(", ")} — waiting opens them. If you cannot wait, licence them until then.`,
      },
    },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixEmpty: "No points lost. What remains is for a person to check contracts and holding terms.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      base: "Fill author, death year, publication year and type first. Without them no term can be computed.",
      certainty: "Settle the “unknown / circa” values from a colophon, register or obituary, and name the country for foreign publications.",
      ready: "Licence the protected works or drop them from the list. For works that open later, write down the transition year.",
      evidence: "Record which edition or holding supplied each year. A year with no source gets overturned later.",
    },
    chart: { bins: ["Already public", "–2030", "2031–2050", "2051–2070", "2071–", "Unknown"], note: (n) => `${NF.format(n)} works`, cols: (n) => `${NF.format(n)}` },
    release: {
      note: (n) => `${NF.format(n)} years`,
      empty: "No work opens in the future.",
      line: (year, n) => `1 January ${year} — ${NF.format(n)} work${n === 1 ? "" : "s"}`,
      more: (n) => `+${NF.format(n)}`,
    },
    chip: { public: "public", protected: "protected", unknown: "unknown" },
    table: { empty: "No works.", more: (n) => `+${NF.format(n)}`, none: "—" },
    report: (r) => {
      const S = r.stats;
      const L = [];
      L.push(`${NF.format(S.rows)} works were read and terms computed as of 1 January ${S.baseYear}. Korea applies 70 years after death, 70 years from publication for collective, work-for-hire and anonymous works, 50 years for broadcasts, and the old 50-year term where it expired before July 2013.`);
      L.push(`${NF.format(S.publicDomain)} works (${Math.round(S.pdShare * 1000) / 10}%) are already public, ${NF.format(S.protected)} are protected, and ${NF.format(S.unknown)} could not be computed.`);
      if (S.nextYear) L.push(`The earliest transition among protected works is 1 January ${S.nextYear}; the latest is ${S.lastYear}.`);
      L.push(`A source or edition is recorded for ${NF.format(Math.round(S.sourceShare * 100))}% of works, and ${NF.format(S.uncertain)} works carry an uncertain year, author or country.`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: essentials ${r.axes.base}/25, certainty ${r.axes.certainty}/25, ready to publish ${r.axes.ready}/30, evidence ${r.axes.evidence}/20.`);
      L.push("The US figures are a simplified 95-years-from-publication / 70-years-after-death check; renewal, notice and foreign-author rules can change them.");
      L.push("The check sees only the years in the list. Joint authorship, derivative and collective works, publishing and exclusive-distribution rights, portrait rights, holding terms and foreign law are not counted. Public domain still requires credit and respect for the holder's terms.");
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 5 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} works.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  for (const id of ["#score", "#grade", "#k-next"]) $(id).textContent = "\u2014";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-total", "#k-pd", "#k-prot", "#k-unk"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#chart", "#transitions", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#works-table tbody").innerHTML = "";
  for (const id of ["#chart-note", "#release-note", "#works-note", "#fix-note"]) $(id).textContent = "\u2014";
}

function run(reparse = true) {
  if (reparse) {
    parsed = parseTable($("#doc-text").value);
    if (!parsed.ok) {
      state = null;
      $("#input-status").textContent = parsed.error === "empty" ? t.emptyTable : t.noRows;
      renderEmpty();
      return;
    }
  }
  state = analyze(parsed, { baseYear: Number($("#year-input").value) || 2026 });
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#score-note").textContent = t.scoreNote(r.stats.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));
  $("#k-total").textContent = NF.format(r.stats.rows);
  $("#k-pd").textContent = NF.format(r.stats.publicDomain);
  $("#k-prot").textContent = NF.format(r.stats.protected);
  $("#k-unk").textContent = NF.format(r.stats.unknown);
  $("#k-next").textContent = r.stats.nextYear ? String(r.stats.nextYear) : "\u2014";

  renderAxes(r);
  renderFindings(r);
  renderChart(r);
  renderTransitions(r);
  renderWorks(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `line ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}행` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function barRow(name, value, max, met) {
  const row = document.createElement("div");
  row.className = "tb-bar";
  row.dataset.met = met ? "1" : "0";
  const n = document.createElement("span");
  n.className = "tb-bar__name";
  n.textContent = name;
  const track = document.createElement("span");
  track.className = "tb-bar__track";
  const fill = document.createElement("i");
  const ratio = value > 0 ? Math.max(0.02, Math.min(1, value / max)) : 0;
  fill.style.transform = `scaleX(${ratio})`;
  track.appendChild(fill);
  const v = document.createElement("span");
  v.className = "tb-bar__val";
  v.textContent = NF.format(value);
  row.append(n, track, v);
  return row;
}

function binsOf(r) {
  const bins = [0, 0, 0, 0, 0, 0];
  for (const w of r.works) {
    if (w.verdict === "public") bins[0] += 1;
    else if (w.krExpiry == null) bins[5] += 1;
    else if (w.pdFrom <= 2030) bins[1] += 1;
    else if (w.pdFrom <= 2050) bins[2] += 1;
    else if (w.pdFrom <= 2070) bins[3] += 1;
    else bins[4] += 1;
  }
  return bins;
}

function renderChart(r) {
  const box = $("#chart");
  box.innerHTML = "";
  const bins = binsOf(r);
  const max = Math.max(...bins, 1);
  bins.forEach((v, i) => box.appendChild(barRow(t.chart.bins[i], v, max, i === 0)));
  $("#chart-note").textContent = t.chart.note(r.works.length);
}

function renderTransitions(r) {
  const box = $("#transitions");
  box.innerHTML = "";
  const list = r.transitions.slice(0, 10);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "release-row release-row--empty";
    li.textContent = t.release.empty;
    box.appendChild(li);
    $("#release-note").textContent = t.release.note(0);
    return;
  }
  for (const tr of list) {
    const li = document.createElement("li");
    li.className = "release-row";
    const year = document.createElement("span");
    year.className = "release-row__year";
    year.textContent = String(tr.year);
    const body = document.createElement("div");
    body.className = "release-row__body";
    const head = document.createElement("b");
    head.textContent = t.release.line(tr.year, tr.titles.length);
    const names = document.createElement("p");
    names.textContent = tr.titles.slice(0, 4).join(EN ? ", " : " · ") + (tr.titles.length > 4 ? ` ${t.release.more(tr.titles.length - 4)}` : "");
    body.append(head, names);
    li.append(year, body);
    box.appendChild(li);
  }
  $("#release-note").textContent = t.release.note(r.transitions.length);
}

function renderWorks(r) {
  const tb = $("#works-table tbody");
  tb.innerHTML = "";
  if (!r.works.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = t.table.empty;
    tr.appendChild(td);
    tb.appendChild(tr);
    $("#works-note").textContent = t.table.none;
    return;
  }
  for (const w of r.works.slice(0, 60)) {
    const tr = document.createElement("tr");
    const title = document.createElement("td");
    title.className = "work-title";
    title.textContent = w.title;
    const author = document.createElement("td");
    author.textContent = w.authorUnknown ? "\u2014" : w.author || "\u2014";
    const type = document.createElement("td");
    type.textContent = typeLabel(w.type, EN ? "en" : "ko");
    const kr = document.createElement("td");
    kr.className = "num";
    kr.textContent = w.krExpiry == null ? t.table.none : String(w.krExpiry);
    const pd = document.createElement("td");
    pd.className = "num";
    pd.textContent = w.pdFrom == null ? t.table.none : String(w.pdFrom);
    const us = document.createElement("td");
    us.className = "num";
    us.textContent = w.usExpiry == null ? t.table.none : String(w.usExpiry);
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.dataset.state = w.verdict === "public" ? "pass" : w.verdict === "protected" ? "warn" : "fail";
    chip.textContent = t.chip[w.verdict];
    st.appendChild(chip);
    tr.append(title, author, type, kr, pd, us, st);
    tb.appendChild(tr);
  }
  $("#works-note").textContent = t.chart.cols(r.works.length);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run(true);
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", () => run(true));
  $("#year-input").addEventListener("change", () => run(false));
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    parsed = null;
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run(true);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    copyText(t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n"), $("#report-status"));
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Copyright term check" : "보호기간 판정"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("termcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  const csv = () => {
    if (!state || state.ok === false) return;
    download("termcheck-works.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
    $("#works-status").textContent = t.savedCsv;
  };
  $("#export-csv").addEventListener("click", csv);
  $("#export-csv-2").addEventListener("click", csv);
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy", false);

document.documentElement.removeAttribute("data-i18n-pending");
