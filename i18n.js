/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 목록": "01 — List",
"02 — 판정": "02 — Verdict",
"03 — 전환": "03 — Transitions",
"04 — 작품": "04 — Works",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"14작품 · 7열": "14 works · 7 columns",
"2013년 7월 1일 70년으로 늘기 전에 50년이 이미 끝난 작품은 다시 보호되지 않습니다. 그래서 1963년 이전에 사망한 저자의 작품은 대개 이미 공유이고, 1964년 이후 사망자는 70년이 적용됩니다. 단체명의·업무상 저작물과 무명 저작물은 공표 후 70년, 방송은 50년입니다.": "Works whose 50 years had already run out before the term grew to 70 on 1 July 2013 are not protected again. So works by authors who died before 1963 are mostly public already, and deaths from 1964 on get 70 years. Collective and work-for-hire works and anonymous works count 70 years from publication; broadcasts 50.",
"2013년 이전 만료": "ended before 2013",
"2013년 이전에 끝난 50년은 그대로": "A 50-year term that ended before 2013 stays ended",
"50년": "50 years",
"5점": "5 works",
"6점": "6 works",
"8점": "8 works",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Termcheck 홈": "Termcheck home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"개인저작물은 저작자가 죽은 해의 다음 해부터 70년을 세어, 만료 연도 12월 31일에 보호가 끝납니다. 사망연도가 없으면 공표연도로 대신하지 않고 “미상”으로 남깁니다. 그럴 때는 등록부·판권지·신문 부고에서 사망연도를 먼저 확인하세요.": "A personal work counts 70 years from the year after the author died, and protection ends on 31 December of the final year. With no death year, the tool does not substitute the publication year; it stays “unknown”. Check a register, colophon or newspaper obituary for the death year first.",
"겨울 편지": "Winter Letters",
"계산 규칙": "Term rules",
"공개 전에 채울 세 가지": "Three things to fill before publishing",
"공개 준비": "Ready to publish",
"공유": "public",
"공유 5 · 보호 8 · 미상 1": "5 public · 8 protected · 1 unknown",
"공유 전환": "Public from",
"공유 전환 연표": "Public-domain calendar",
"공유저작물이 되는가": "enter the public domain",
"구술 기록 7편": "Seven Oral History Recordings",
"규칙": "Rules",
"근거 기록": "Evidence",
"기준 연도": "Base year",
"기초 정보": "Essentials",
"낮음": "Low",
"내 목록 넣기": "Try my own list",
"네 축": "Four axes",
"높음": "High",
"다음 전환": "Next opens",
"만든 사람": "Made by",
"만료": "Ends",
"만료 연도 분포": "Final years",
"머리글 예 — 작품명, 저작자, 유형(개인·단체명의·업무상·무명·사진·음반·방송), 사망연도, 공표연도, 판본·출처, 비고.": "Header example — title, author, type (personal, collective, work for hire, anonymous, photograph, recording, broadcast), death year, publication year, edition/source, note.",
"몇 년 1월 1일에 문이 열리는가": "On which 1 January the door opens",
"목록": "List",
"목록 넣기로 바로 가기": "Skip to the list input",
"무엇을 계산하고, 무엇은 계산하지 않는가": "What is computed, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(작품 수, 기준 연도, 적용한 기간 규칙)을 함께 적습니다. 이 보고서는 법률 검토를 대신하지 않고, 검토에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — number of works, base year, term rules applied. This report does not replace legal review; it leaves the evidence to bring to one.",
"미국 만료": "US ends",
"미국 보호": "US protected",
"미국은 1930년 이전 발행물이 공유이고, 1931~1977년 발행물은 95년(재등록 여부에 따라 다름), 1978년 이후는 사후 70년·발행 95년으로 계산합니다. 재등록·저작권 표시·외국인 요건을 따지지 않은 참고값이므로, 미국에서 유통하려면 별도 확인이 필요합니다.": "In the US, works published before 1930 are public, 1931–1977 publications are counted at 95 years (depending on renewal), and 1978 onward at 70 after death or 95 from publication. It ignores renewal, notice and foreign-author rules, so distribution in the US needs its own check.",
"미국은 간이 계산이다": "The US figure is simplified",
"미상": "unknown",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"보호": "protected",
"보호 중": "Protected",
"보호기간 판정": "Copyright term check",
"보호기간 판정 요약": "Copyright term check summary",
"보호기간은 만료 연도의 12월 31일에 끝나고, 다음 해 1월 1일부터 공유저작물이 됩니다. 보호 중인 작품을 그 해별로 묶어, 기다리면 열리는 것과 기다려도 열리지 않는 것을 나눠 보여 줍니다.": "Protection ends on 31 December of the final year, and the work is public from 1 January after it. Protected works are grouped by that year, so you can see what waiting will open and what it will not.",
"비우기": "Clear",
"사용 안내": "User guide",
"사후 70년": "70 after death",
"사후 70년, 다음 해 1월 1일부터": "70 years after death, from the next 1 January",
"산길과 강": "Mountain Path and River",
"산정 확정": "Certainty",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각도 필터": "Filter by severity",
"앞으로": "Ahead",
"오늘 날짜 대신 이 해를 기준으로 “이미 공유인가”를 판정합니다.": "“Already public?” is judged against this year instead of today.",
"유형": "Type",
"이 계산은 목록에 적힌 연도만 봅니다. 저작자 여부가 다투어지는 경우, 공동저작·2차적저작물·편집저작물의 별도 권리, 출판권·배타적발행권, 초상권·소장처 이용조건, 외국 법 적용은 세지 못합니다. 사진은 촬영자와 소장처의 권리가 따로 붙을 수 있고, 음반·방송·실연은 저작권과 별도의 저작인접권이 있습니다. 계산 결과가 공유라도 인용·출처 표기와 소장처 이용 조건은 지켜야 합니다.": "This check sees only the years in the list. It cannot count disputed authorship, separate rights in joint, derivative and collective works, publishing and exclusive-distribution rights, portrait rights, a holding institution's terms, or foreign law. A photograph may carry the photographer's and the holder's rights separately, and recordings, broadcasts and performances carry neighbouring rights apart from copyright. Even when a work is public, credit and the holder's terms still apply.",
"이 도구는 브라우저에서 보호기간을 계산합니다. JavaScript를 켜 주세요.": "This tool computes terms in your browser. Please turn on JavaScript.",
"이 목록으로 공개를 진행해도 되는가": "Can this list go forward to publication",
"이 작품, 언제": "When does this work",
"이미 공유": "Already public",
"인쇄 · PDF": "Print · PDF",
"작품": "Works",
"작품 CSV": "Works CSV",
"작품 목록": "List of works",
"작품 목록에서 저작자 사망연도·공표연도·유형으로 한국과 미국의 보호기간 만료 시점을 계산하고, 공개·게재 전에 확인할 권리 위험을 가려내는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that computes the copyright term end and public-domain date of a list of works from death years, publication years and types, Korea and the US side by side, and shows the rights to clear before publication. It neither stores nor sends the list.",
"작품 목록을 그대로 넣으면 저작자 사망연도와 공표연도로 보호기간이 끝나는 해를 계산합니다. 한국은 사후 70년(2013년 7월 이전에 50년이 끝난 작품은 50년), 미국은 발행 95년·사후 70년을 간이로 함께 보여 줍니다. 지금 공개할 수 있는 것, 권리자를 찾아야 하는 것, 몇 년 뒤에 열리는 것까지 한 화면에서 가립니다. 넣은 목록은 저장되지도 전송되지도 않습니다.": "Paste a list of works and Termcheck computes the year their protection ends from the author's death year and the publication year. Korea applies 70 years after death (50 years where the old term had already ended before July 2013); the US is shown as a simplified 95 years from publication or 70 after death. What you can publish now, what needs a rights holder found, and what opens in a few years all appear on one screen. The list is neither stored nor sent.",
"작품 목록을 머리글까지 그대로 넣으세요": "Paste the list of works with its header",
"작품 표": "Works table",
"작품마다 만료 연도와 판정": "Each work, its final year and verdict",
"작품명·저작자·유형·사망연도·공표연도·판본/출처 순으로 쓰면 그대로 읽습니다. 머리글 이름이 달라도 알아보고, 못 알아보면 왼쪽부터 차례로 맡깁니다. 연도에 “?”나 “경”을 붙이면 추정으로 남겨 두고, 비어 있으면 확정하지 않습니다.": "Write title, author, type, death year, publication year and edition/source in that order and it reads them as they are. Different header names are recognised; if none match, the columns are taken from the left. A year marked with “?” or “circa” is kept as an estimate, and an empty year is left unsettled.",
"작품별 계산": "Computed per work",
"저작자": "Author",
"전송": "sent",
"전체": "All",
"전환": "Transitions",
"점수는 네 축의 합입니다. 높은 점수는 “목록이 정리되었고 지금 공유로 둘 수 있다”는 뜻이며, 권리 침해가 없다는 보증이 아닙니다. 확정하지 못한 값은 점수에서 빼고, 무엇이 비었는지 함께 적습니다.": "The score is the sum of four axes. A high score means the list is in order and can stand as public now — not that no right is infringed. Values that could not be settled are left out of the score, and what is missing is written beside it.",
"점수를 가장 많이 잃은 축부터 정합니다. 권리는 “모르면 빼는” 것이 아니라 “모르는 것을 적어 두는” 일부터 시작합니다.": "They start from the axis that lost the most. Rights work begins not with removing what you do not know, but with writing it down.",
"주요 섹션": "Main sections",
"판정": "Verdict",
"판정 · 한결출판 기획 목록 14점": "Check · Han-gyeol Press, 14 planned works",
"판정 점수": "Verdict score",
"판정하기": "Check",
"표 파일 고르기": "Choose a table file",
"표본 — 공개해도 되는 목록": "Sample — a list that is clear to publish",
"표본 — 지금은 공개할 수 없는 목록": "Sample — a list you cannot publish yet",
"표본 작품": "sample works",
"한국 만료": "Korea ends",
"한국 원칙": "Korea, default",
"한국 판정이 기준입니다. 미국은 출판·유통을 할 때 함께 보는 참고값이며, 재등록·저작권 표시·외국인 요건에 따라 달라질 수 있습니다.": "The Korean verdict is the standard. The US figure is a reference for publication and distribution, and can change with renewal, notice and foreign-author rules.",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Termcheck — when does this work enter the public domain";
  var META_EN = {"og:locale": "en_US", "og:title": "When does this work enter the public domain", "og:description": "Compute the copyright term end and public-domain date of a list of works from death and publication years — Korea and the US side by side — and see what needs clearing before publication. The list never leaves the browser.", "twitter:title": "Termcheck — when does this work enter the public domain", "twitter:description": "70 years after death, 70 from publication, and the 50-year term that ended before 2013, on one screen.", "description": "Compute the copyright term and public-domain date of a list of works from author death years, publication years and types, with Korea and US terms side by side, and see which rights to clear before publishing. The list stays in the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
