// 페이지: 상황별 라면 추천(/ramen/for/), 라면 통계(/stats/), 내려받는 라면 자료(/files/)
import fs from 'node:fs';
import path from 'node:path';
import { esc, abs, SITE_NAME, RAMEN, BY, MAKERS, STATIC, layout, icon, WAVE, crumbs, crumbLd, secHead, moreLink, ramenImg, readJSON, yearText, countryName, infoTabs } from './lib.mjs';
import { STYLES, FORMS, HOTS, STATUS, NOODLE_TYPES } from '../server/catalog-data.js';
import { faqLd } from './lab-text.mjs';

const num = (n) => Number(n).toLocaleString('ko-KR');
const cnt = (fn) => RAMEN.filter(fn).length;

// ---------- 상황별 라면 추천 ----------
export const SITUATIONS = readJSON('content/situations.json').list;
for (const x of SITUATIONS) for (const [s] of x.pick) if (!BY[s]) { console.error(`[상황별 추천] ${x.id}: 도감에 없는 라면 ${s}`); process.exit(1); }

export function forPage() {
  const p = '/ramen/for/';
  const items = [['/', SITE_NAME], ['/ramen/', '라면 도감'], [p, '상황별 라면 추천']];
  const body = `<div class="wrap">
${infoTabs(p)}
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}상황별 라면 추천</p><h1>오늘 뭐 먹지? 상황별 라면 추천 ${SITUATIONS.length}가지</h1>
<p>매운 걸 못 먹는 사람과 먹을 때, 늦은 밤, 캠핑장, 속 풀고 싶은 아침까지. 도감에서 확인한 면과 국물, 맵기를 보고 편집부가 골랐어요. 광고비를 받고 넣은 라면은 없어요.</p></div>
</section>
<nav class="pill-links" aria-label="상황 고르기">${SITUATIONS.map((x) => `<a class="pill" href="#${x.id}">${esc(x.t)}</a>`).join('')}</nav>
${SITUATIONS.map((x) => `<section class="sec fors" id="${x.id}" aria-labelledby="h-${x.id}">
${secHead(x.t, moreLink(x.more[0], x.more[1]), `h-${x.id}`)}
<p class="for-why">${esc(x.why)}</p>
<ul class="forgrid">${x.pick.map(([s, why]) => { const r = BY[s]; return `<li><a href="/ramen/${s}/"><span class="for-img">${ramenImg(r, false, '88px')}</span><span class="for-t"><b>${esc(r.n)}</b><small>${esc(r.maker)}${r.f ? ` · ${FORMS[r.f]}` : ''}</small><span>${esc(why)}</span></span></a></li>`; }).join('')}</ul>
</section>`).join('\n')}
<section class="sec" aria-labelledby="h-m">
${secHead('그래도 못 고르겠다면', '', 'h-m')}
<nav class="pill-links"><a class="pill" href="/lab/match/">나에게 맞는 라면 찾기</a><a class="pill" href="/lab/pick/">골라 주기</a><a class="pill" href="/lab/worldcup/">라면 월드컵</a><a class="pill" href="/rank/">회원이 매긴 순위</a><a class="pill" href="/tips/">라면 꿀팁</a></nav>
<p class="note">${icon('i-flag')}맵기 분류는 편집부가 나눈 것이고, 스코빌 지수는 회사나 언론이 밝힌 값이에요. 제품이 바뀌거나 매장에 없을 수 있어요.</p>
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: '상황별 라면 추천', url: abs(p), inLanguage: 'ko', dateModified: '%%MOD%%',
    hasPart: SITUATIONS.map((x) => ({ '@type': 'ItemList', name: x.t, url: abs(`${p}#${x.id}`), itemListElement: x.pick.map(([s], i) => ({ '@type': 'ListItem', position: i + 1, name: BY[s].n, url: abs(`/ramen/${s}/`) })) })),
  }];
  return layout({ title: `상황별 라면 추천 - 해장, 야식, 캠핑, 안 매운 라면 | ${SITE_NAME}`, description: `안 매운 라면, 해장 라면, 야식 라면, 캠핑 라면, 매운 라면 입문, 비빔면, 비건 라면까지 상황 ${SITUATIONS.length}가지에 어울리는 라면을 고른 까닭과 함께 추천해요.`, path: p, body, jsonld });
}

// ---------- 라면 통계 ----------
const STATS = readJSON('content/stats.json');
const bars = (rows, unit, max = 0) => {
  const top = max || Math.max(...rows.map((r) => r[1]));
  return `<ul class="sbars">${rows.map(([k, v, label]) => `<li><span class="sbar-k">${esc(k)}</span><span class="sbar-t"><i style="width:${Math.max(1, (v / top) * 100).toFixed(1)}%"></i></span><span class="sbar-v">${esc(label || `${num(v)}${unit}`)}</span></li>`).join('')}</ul>`;
};
const tally = (list, key) => Object.entries(list.reduce((a, r) => { const k = key(r); if (k) a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);

export function statsPage() {
  const p = '/stats/';
  const items = [['/', SITE_NAME], [p, '라면 통계']];
  const kr = RAMEN.filter((r) => r.co === 'kr');
  const makers = tally(kr, (r) => r.maker).slice(0, 8);
  const forms = tally(kr, (r) => FORMS[r.f]);
  const styles = tally(kr, (r) => STYLES[r.c]);
  const hots = Object.keys(HOTS).map((h) => [HOTS[h], kr.filter((r) => String(r.hot) === h).length]);
  const decade = tally(kr, (r) => { const m = /^(\d{4})/.exec(r.y || ''); return m ? `${Math.floor(m[1] / 10) * 10}년대` : ''; }).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const cos = tally(RAMEN, (r) => countryName(r.co)).slice(0, 8);
  const shu = RAMEN.filter((r) => r.shu);
  const known = kr.filter((r) => r.y).length;
  const src = (ids) => `<p class="stat-src">자료: ${ids.map((i) => `<a href="${esc(STATS.sources[i].u)}" target="_blank" rel="noopener">${esc(STATS.sources[i].t)}</a>`).join(', ')}</p>`;
  const body = `<div class="wrap">
${infoTabs(p)}
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}라면 통계</p><h1>숫자로 보는 라면: 소비량, 1인당 개수, 수출</h1>
<p>${esc(STATS.lead)}</p></div>
</section>
<dl class="story-facts stat-top">${STATS.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
<nav class="pill-links" aria-label="차례">${[...STATS.blocks.map((b) => [b.id, b.h]), ['dogam', '면면 도감 통계'], ['faq', '자주 묻는 질문']].map(([id, h]) => `<a class="pill" href="#${id}">${esc(h)}</a>`).join('')}</nav>
${STATS.blocks.map((b) => `<section class="sec statb" id="${b.id}" aria-labelledby="h-${b.id}">
${secHead(b.h, '', `h-${b.id}`)}
<p>${esc(b.p)}</p>
${bars(b.rows, b.unit)}
${b.note ? `<p class="small muted">${esc(b.note)}</p>` : ''}
${src(b.src)}
</section>`).join('\n')}
<section class="sec statb" id="dogam" aria-labelledby="h-dogam">
${secHead('면면 도감 통계', moreLink('/files/', '도감 목록 내려받기'), 'h-dogam')}
<p>면면 도감에 실린 라면 ${num(RAMEN.length)}가지(한국 ${num(kr.length)}가지)를 세어 본 숫자예요. 제품 가짓수라 판매량이나 점유율과는 달라요.</p>
<div class="sbar-grid">
<div><h3>회사별 한국 라면</h3>${bars(makers, '가지')}</div>
<div><h3>국물, 볶음, 비빔</h3>${bars(styles, '가지')}</div>
<div><h3>봉지와 컵</h3>${bars(forms, '가지')}</div>
<div><h3>맵기(편집부 분류)</h3>${bars(hots, '가지')}</div>
<div><h3>처음 나온 때</h3>${bars(decade, '가지')}<p class="small muted">출시 시기를 확인한 ${num(known)}가지만 셌어요.</p></div>
<div><h3>나라별 도감 라면</h3>${bars(cos, '가지')}</div>
</div>
<p class="small muted">스코빌 지수가 알려진 라면은 ${shu.length}가지예요. 순서는 <a href="/lab/heat/">라면 스코빌 지수 순위</a>에서 볼 수 있어요.</p>
</section>
<section class="sec" aria-labelledby="faq">
${secHead('자주 묻는 질문', '', 'faq')}
<div class="faq">${STATS.faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div>
</section>
<section class="sec" aria-labelledby="h-more">
${secHead('숫자 뒤의 이야기', '', 'h-more')}
<nav class="pill-links"><a class="pill" href="/guide/best-selling/">라면 판매 순위</a><a class="pill" href="/story/world/">세계는 얼마나 라면을 먹을까</a><a class="pill" href="/story/ramen-war/">1위가 바뀐 순간들</a><a class="pill" href="/world/">세계 라면 지도</a><a class="pill" href="/story/timeline/">한국 라면 연표</a></nav>
<p class="note">${icon('i-flag')}기사나 과제에 쓸 때는 각 항목의 원래 자료를 함께 밝혀 주세요. 도감 통계는 '면면 라면 도감'으로 적으면 돼요.</p>
</section>
</div>`;
  const org = { '@type': 'Organization', name: SITE_NAME, url: abs('/') };
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'Dataset', name: '면면 라면 도감 자료', description: `한국과 세계 라면 ${RAMEN.length}가지의 이름, 회사, 나라, 형태, 조리 방식, 출시 연도, 맵기 분류, 스코빌 지수를 정리한 자료예요.`, url: abs(p), inLanguage: 'ko', dateModified: '%%MOD%%', creator: org, publisher: org, isAccessibleForFree: true, keywords: ['라면', '라면 종류', '스코빌 지수', '라면 출시 연도'],
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: abs('/files/myeonmyeon-ramen-list.csv') }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: abs('/data/ramen.json') }],
  }, faqLd(STATS.faq)];
  return layout({ title: `라면 통계 - 소비량, 1인당 라면 개수, 수출액 | ${SITE_NAME}`, description: '세계 라면 소비량 1,242억 개, 한국 1인당 79개, 라면 수출 15억 달러. 나라별 소비량 순위와 연도별 한국 소비량, 수출액을 출처와 함께 정리했어요.', path: p, body, jsonld });
}

// ---------- 내려받는 자료 ----------
export const FILES = readJSON('content/files.json').files;
const sizeOf = (f) => { try { return `${Math.max(1, Math.round(fs.statSync(path.join(STATIC, 'files', f)).size / 1024))}KB`; } catch { return ''; } };
export function filesPage() {
  const p = '/files/';
  const items = [['/', SITE_NAME], [p, '라면 자료실']];
  for (const f of FILES) if (f.kind === 'PDF' && !sizeOf(f.f)) { console.error(`[라면 자료실] src/static/files/${f.f} 파일이 없어요. node scripts/make-files.mjs 로 만들어 주세요.`); process.exit(1); }
  const body = `<div class="wrap">
${infoTabs(p)}
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}라면 자료실</p><h1>내려받아 쓰는 라면 자료 ${FILES.length}가지</h1>
<p>냉장고에 붙여 두는 물 양 표부터 시식 평가지, 라면 월드컵 대진표, 캠핑 준비물표까지. 가입하지 않아도 바로 받을 수 있고, A4 한 장에 맞춰 뽑을 수 있어요.</p></div>
</section>
<ul class="filelist">${FILES.map((f) => `<li id="${f.id}"><div class="file-pic">${f.kind === 'PDF' ? `<img src="/assets/img/files/${f.id}.webp" alt="${esc(f.t)} 미리 보기" width="360" height="509" loading="lazy" decoding="async">` : `<span class="file-csv">${icon('i-book')}<b>CSV</b></span>`}</div><div class="file-body"><h2>${esc(f.t)}</h2><p>${esc(f.d)}</p><p class="small muted">${f.kind}${f.kind === 'PDF' ? ` · A4 1쪽 · ${sizeOf(f.f)}` : ' · 엑셀, 구글 시트에서 열려요'}</p><p class="file-act"><a class="btn btn-main" href="/files/${f.f}" download>내려받기</a>${f.kind === 'PDF' ? `<a class="btn btn-line" href="/files/${f.f}" target="_blank" rel="noopener">열어서 보기</a>` : ''}</p><p class="small"><a href="${f.link[0]}">${esc(f.link[1])}${icon('i-chev')}</a></p></div></li>`).join('')}</ul>
<section class="sec" aria-labelledby="h-use">
${secHead('이렇게 써 주세요', '', 'h-use')}
<ul class="list"><li>집, 학교, 동아리, 가게에서 자유롭게 뽑아 쓰고 나눠 주셔도 돼요.</li><li>블로그나 수업 자료에 실을 때는 '면면 myeonmyeon.com'이라고 출처를 적어 주세요.</li><li>파일을 고쳐서 돈을 받고 파는 것은 안 돼요.</li><li>필요한 자료가 더 있다면 <a href="/contact/">문의하기</a>로 알려 주세요. 많이 찾는 것부터 만들게요.</li></ul>
<nav class="pill-links"><a class="pill" href="/tips/">라면 꿀팁</a><a class="pill" href="/guide/">라면 상식</a><a class="pill" href="/stats/">라면 통계</a><a class="pill" href="/lab/">취향실험실</a></nav>
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: '라면 자료실', url: abs(p), inLanguage: 'ko', dateModified: '%%MOD%%',
    hasPart: FILES.map((f) => ({ '@type': 'DigitalDocument', name: f.t, description: f.d, encodingFormat: f.kind === 'PDF' ? 'application/pdf' : 'text/csv', url: abs(`/files/${f.f}`), isAccessibleForFree: true })),
  }];
  return layout({ title: `라면 자료실 - 물 양 표, 시식 평가지, 월드컵 대진표 | ${SITE_NAME}`, description: `라면 물 양과 시간표, 재고·소비기한표, 시식 평가지, 라면 월드컵 대진표, 캠핑 준비물표, 스코빌 순위표를 무료로 내려받아 인쇄해 쓰세요. 라면 ${RAMEN.length}가지 목록 CSV도 있어요.`, path: p, body, jsonld });
}

// 도감 목록 CSV (엑셀에서 한글이 깨지지 않게 BOM을 붙여요)
export function ramenCsv() {
  const q = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const head = ['이름', '회사', '나라', '형태', '조리 방식', '면 종류', '출시', '맵기(편집부 분류)', '스코빌 지수', '스코빌 출처', '판매 상태', '판매처', '주소'];
  const rows = RAMEN.map((r) => [r.n, r.maker, countryName(r.co), r.f ? FORMS[r.f] : '', STYLES[r.c], r.noodle === 'unk' ? '확인 중' : NOODLE_TYPES[r.noodle || 'oil'] || '', r.y ? yearText(r.y) : '', r.hot != null ? HOTS[r.hot] : '', r.shu ? r.shu.v : '', r.shu ? r.shu.src : '', STATUS[r.st], r.ch || '', abs(`/ramen/${r.s}/`)]);
  return '\uFEFF' + [head, ...rows].map((x) => x.map(q).join(',')).join('\r\n') + '\r\n';
}
void MAKERS;
export const INFO_URLS = () => [['/ramen/for/', '0.8'], ['/stats/', '0.8'], ['/files/', '0.7']];
export const STATS_DATA = STATS;
