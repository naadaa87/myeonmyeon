// 페이지: 면면 매거진 — 매일 한 편씩 올라오는 라면 읽을거리
// 원고는 content/magazine/ 폴더에 글 하나당 JSON 파일 하나(YYYY-MM-DD-주소.json)예요.
// 쓰는 법과 주제 목록은 content/magazine-plan.json에 있어요.
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, esc, abs, SITE_NAME, BY, layout, buyLink, icon, WAVE, img, crumbs, crumbLd, secHead, moreLink, ramenGrid, readJSON, picSrc, today,
} from './lib.mjs';
import { GUIDES } from './pages-guide.mjs';
import { STORIES } from './pages-story.mjs';
import { RECIPES } from './pages-cook.mjs';

export const PLAN = readJSON('content/magazine-plan.json');
export const MAG_CATS = PLAN.cats;
const CBY = Object.fromEntries(MAG_CATS.map((c) => [c.id, c]));
const DIR = path.join(ROOT, 'content', 'magazine');
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort() : [];
// 발행 시각이 지나지 않은 글은 빌드에 넣지 않아요(미리 써 둔 글이 먼저 공개되지 않게)
const nowKst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const ALL = files.map((f) => ({ ...JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), file: f }));
// MAG_PREVIEW=1 npm run build 로 빌드하면 발행 시각 전의 글도 미리 볼 수 있어요(배포에는 쓰지 않아요)
export const POSTS = ALL.filter((p) => process.env.MAG_PREVIEW === '1' || `${p.date} ${p.time || '00:00'}` <= nowKst)
  .sort((a, b) => `${b.date} ${b.time || ''}`.localeCompare(`${a.date} ${a.time || ''}`));
const PBY = Object.fromEntries(ALL.map((p) => [p.s, p]));
const GS = new Set(GUIDES.map((g) => g.s)), SS = new Set(STORIES.map((s) => s.s)), RS = new Set(RECIPES.map((r) => r.s));

// ---------- 원고 점검 ----------
const textOf = (p) => [p.answer, ...(p.sections || []).flatMap((x) => [...(x.p || []), ...(x.list || []), x.tip || ''])].join(' ');
const problems = [];
const seenTitle = new Map(), seenShort = new Map();
for (const p of ALL) {
  const at = `${p.file}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.s || '')) problems.push(`${at}: 주소(s)는 영문 소문자·숫자·하이픈만 써요.`);
  if (!p.file.endsWith(`-${p.s}.json`) || !p.file.startsWith(p.date || 'x')) problems.push(`${at}: 파일 이름은 '날짜-주소.json'이어야 해요.`);
  if (ALL.filter((x) => x.s === p.s).length > 1) problems.push(`${at}: 주소 ${p.s}가 겹쳐요.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) problems.push(`${at}: date는 YYYY-MM-DD예요.`);
  if (p.time && !/^\d{2}:\d{2}$/.test(p.time)) problems.push(`${at}: time은 HH:MM이에요.`);
  if (!CBY[p.cat]) problems.push(`${at}: 분류(cat) ${p.cat}가 magazine-plan.json에 없어요.`);
  for (const k of ['title', 'short', 'answer']) if (!p[k]) problems.push(`${at}: ${k}를 적어 주세요.`);
  if (p.short && (p.short.length < 60 || p.short.length > 170)) problems.push(`${at}: short(검색 설명)는 60~170자로 써 주세요(지금 ${p.short.length}자).`);
  if (p.title && p.title.length > 60) problems.push(`${at}: title은 60자 안으로 써 주세요.`);
  if (!p.sections || p.sections.length < 3) problems.push(`${at}: 본문 단락(sections)은 셋 이상이에요.`);
  if (!p.sources || p.sources.length < 2) problems.push(`${at}: 참고 자료(sources)는 둘 이상 적어 주세요.`);
  for (const x of p.sources || []) if (!/^https?:\/\//.test(x.u || '') || !x.t) problems.push(`${at}: 참고 자료에 제목(t)과 주소(u)가 모두 있어야 해요.`);
  for (const r of p.ramen || []) if (!BY[r]) problems.push(`${at}: ramen 목록의 ${r}가 도감에 없어요.`);
  for (const [q, a] of p.faq || []) if (!q || !a) problems.push(`${at}: faq는 [질문, 답] 짝이에요.`);
  for (const m of textOf(p).matchAll(/\[\[(ramen|guide|story|cook|mag|page):([^|\]]+)\|/g)) {
    const [, kind, slug] = m;
    if (kind === 'ramen' && !BY[slug]) problems.push(`${at}: 라면 주소 ${slug}가 도감에 없어요.`);
    if (kind === 'guide' && !GS.has(slug)) problems.push(`${at}: 라면 상식 주소 ${slug}가 없어요.`);
    if (kind === 'story' && !SS.has(slug)) problems.push(`${at}: 라면 이야기 주소 ${slug}가 없어요.`);
    if (kind === 'cook' && !RS.has(slug)) problems.push(`${at}: 레시피 주소 ${slug}가 없어요.`);
    if (kind === 'mag' && !PBY[slug]) problems.push(`${at}: 매거진 글 주소 ${slug}가 없어요.`);
    if (kind === 'page' && !/^\/[a-z0-9\-/]*\/$/.test(slug)) problems.push(`${at}: 페이지 주소 ${slug} 모양이 이상해요.`);
  }
  if (/\[\[(?![a-z]+:[^|\]]+\|[^\]]+\]\])/.test(textOf(p))) problems.push(`${at}: 링크 표기 [[종류:주소|글자]] 모양이 깨졌어요.`);
  if (seenTitle.has(p.title)) problems.push(`${at}: 제목이 ${seenTitle.get(p.title)}와 같아요.`);
  if (seenShort.has(p.short)) problems.push(`${at}: 검색 설명이 ${seenShort.get(p.short)}와 같아요.`);
  seenTitle.set(p.title, p.file); seenShort.set(p.short, p.file);
}
if (problems.length) {
  console.error('\n[면면 매거진 원고 점검]\n' + problems.map((x) => ' - ' + x).join('\n') + '\n');
  process.exit(1);
}

// ---------- 도우미 ----------
const dateText = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일` : ''; };
const dot = (d) => d.replace(/-/g, '.');
export const magPlain = (t) => String(t || '').replace(/\[\[[a-z]+:[^|\]]+\|([^\]]+)\]\]/g, '$1');
const readMin = (p) => Math.max(2, Math.round(magPlain(textOf(p)).length / 500));
const iso = (p) => `${p.date}T${p.time || '16:00'}:00+09:00`;
const HREF = { ramen: (s) => `/ramen/${s}/`, guide: (s) => `/guide/${s}/`, story: (s) => `/story/${s}/`, cook: (s) => `/cook/${s}/`, mag: (s) => `/magazine/${s}/`, page: (s) => s };
function rich(t) {
  return esc(t).replace(/\[\[(ramen|guide|story|cook|mag|page):([^|\]]+)\|([^\]]+)\]\]/g, (_, kind, slug, label) => `<a class="${kind === 'ramen' ? 'ilink-ramen' : 'ilink-story'}" href="${HREF[kind](slug)}">${label}</a>`);
}
const leadRamen = (p) => (p.ramen || []).map((s) => BY[s]).find((r) => r && r.pic) || null;
// 대표 그림: 글에 고른 그림(img) > 첫 라면의 AI 조리 예시 > 분류 기본 그림
function cover(p) {
  if (p.img) return { src: `/assets/img/${p.img}.webp`, w: 1200, h: 800, html: (eager) => img(p.img, '', '', eager), ai: false };
  const r = leadRamen(p);
  if (r) return { src: picSrc(r, 'thumb'), w: 1000, h: 800, html: (eager) => `<img src="${picSrc(r, 'thumb')}" width="1000" height="800" alt="${esc(`${r.n} AI 조리 예시 그림`)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`, ai: true, r };
  const name = CBY[p.cat].img;
  return { src: `/assets/img/${name}.webp`, w: 1200, h: 800, html: (eager) => img(name, '', '', eager), ai: false };
}

export function magCard(p, eager = false) {
  return `<article class="scard mcard">
<a class="scard-link" href="/magazine/${p.s}/">
<div class="scard-img">${cover(p).html(eager)}</div>
<div class="scard-body">
<p class="scard-cat">${esc(CBY[p.cat].label)}</p>
<h3>${esc(p.title)}</h3>
<p class="scard-short">${esc(p.short)}</p>
<p class="scard-meta">${icon('i-book')}<time datetime="${p.date}">${dot(p.date)}</time> · 읽는 데 ${readMin(p)}분</p>
</div>
</a>
</article>`;
}
export const magHomeCards = (n = 3) => POSTS.slice(0, n).map((p) => magCard(p)).join('');
const catPills = (current = '') => `<nav class="pill-links mag-cats" aria-label="매거진 분류"><a class="pill"${current ? '' : ' aria-current="page"'} href="/magazine/">전체</a>${MAG_CATS.filter((c) => POSTS.some((p) => p.cat === c.id)).map((c) => `<a class="pill"${current === c.id ? ' aria-current="page"' : ''} href="/magazine/cat/${c.id}/">${esc(c.label)} <small>${POSTS.filter((p) => p.cat === c.id).length}</small></a>`).join('')}</nav>`;
const empty = '<p class="note">첫 글을 준비하고 있어요. 매일 저녁 7시에서 8시 사이에 새 글이 올라와요.</p>';

// ---------- 매거진 첫 화면 ----------
export function magHubPage() {
  const path = '/magazine/';
  const items = [['/', SITE_NAME], [path, '면면 매거진']];
  const [top, ...rest] = POSTS;
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}매일 저녁 한 편</p><h1>면면 매거진: 오늘 읽는 라면 이야기</h1>
<p>신상과 한정판 소식, 라면끼리 비교, 한 봉지 깊이 읽기, 꿀조합과 세계 라면까지. 매일 저녁 7시에서 8시 사이에 라면 글 한 편이 올라와요. 제조사 발표와 언론 보도, 포장 표기로 확인한 내용만 쓰고 글마다 자료를 밝혀 둬요.</p></div>
</section>
${catPills()}
${top ? `<section class="sec mag-top" aria-labelledby="h-mtop">
<h2 class="sr" id="h-mtop">가장 최근 글</h2>
<a class="mag-hero" href="/magazine/${top.s}/">
<div class="mag-hero-img">${cover(top).html(true)}</div>
<div class="mag-hero-body"><p class="scard-cat">${esc(CBY[top.cat].label)} · ${dot(top.date)}</p><h3>${esc(top.title)}</h3><p>${esc(top.answer)}</p><span class="more-link">읽어 보기${icon('i-chev')}</span></div>
</a>
</section>` : empty}
${rest.length ? `<section class="sec" aria-labelledby="h-mall">
${secHead('최근 글', POSTS.length > 25 ? moreLink('/magazine/all/', '전체 글 목록') : '', 'h-mall')}
<div class="sgrid">${rest.slice(0, 24).map((p, i) => magCard(p, i < 2)).join('')}</div>
</section>` : ''}
<section class="sec" aria-labelledby="h-mmore">
${secHead('더 읽을 곳', '', 'h-mmore')}
<nav class="pill-links"><a class="pill" href="/magazine/all/">전체 글 목록</a><a class="pill" href="/story/">라면 이야기</a><a class="pill" href="/guide/">라면 상식 Q&amp;A</a><a class="pill" href="/cook/">라면 레시피</a><a class="pill" href="/new/">신상 레이더</a><a class="pill" href="/world/">세계 라면 지도</a></nav>
<p class="note">${icon('i-flag')}틀린 내용이나 바뀐 소식이 보이면 <button type="button" class="link-btn" data-report="">알려 주세요</button>. 확인한 뒤 글을 고치고 고친 날을 적어 둬요.</p>
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'Blog', name: `면면 매거진 | ${SITE_NAME}`, url: abs(path), inLanguage: 'ko',
    publisher: { '@type': 'Organization', name: SITE_NAME, url: abs('/') },
    blogPost: POSTS.slice(0, 30).map((p) => ({ '@type': 'BlogPosting', headline: p.h1 || p.title, url: abs(`/magazine/${p.s}/`), datePublished: iso(p) })),
  }];
  return layout({ title: `면면 매거진 - 매일 올라오는 라면 이야기, 비교, 신상 소식 | ${SITE_NAME}`, description: '라면 비교, 신상·한정판 소식, 한 봉지 깊이 읽기, 꿀조합과 세계 라면 이야기를 매일 한 편씩 올려요. 제조사 발표와 언론 보도로 확인한 내용만 자료와 함께 정리했어요.', path, body, jsonld });
}

// ---------- 분류별 목록 ----------
export function magCatPages() {
  return MAG_CATS.filter((c) => POSTS.some((p) => p.cat === c.id)).map((c) => {
    const path = `/magazine/cat/${c.id}/`;
    const items = [['/', SITE_NAME], ['/magazine/', '면면 매거진'], [path, c.label]];
    const list = POSTS.filter((p) => p.cat === c.id);
    const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head"><div><p class="kicker">${WAVE}면면 매거진</p><h1>${esc(c.h1 || c.label)}</h1><p>${esc(c.lead)}</p></div></section>
${catPills(c.id)}
<section class="sec" aria-labelledby="h-mc"><h2 class="sr" id="h-mc">${esc(c.label)} 글 목록</h2>
<div class="sgrid">${list.map((p, i) => magCard(p, i < 2)).join('')}</div></section>
</div>`;
    const jsonld = [crumbLd(items), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.label} | 면면 매거진`, url: abs(path), inLanguage: 'ko', hasPart: list.map((p) => ({ '@type': 'BlogPosting', headline: p.h1 || p.title, url: abs(`/magazine/${p.s}/`), datePublished: iso(p) })) }];
    return [`magazine/cat/${c.id}`, layout({ title: `${c.label} - 면면 매거진 | ${SITE_NAME}`, description: `${c.lead} 면면 매거진의 ${c.label} 글 ${list.length}편을 모았어요.`.slice(0, 160), path, body, jsonld })];
  });
}
export const MAG_CAT_URLS = () => MAG_CATS.filter((c) => POSTS.some((p) => p.cat === c.id)).map((c) => `/magazine/cat/${c.id}/`);

// ---------- 전체 글 목록(달별) ----------
export function magAllPage() {
  const path = '/magazine/all/';
  const items = [['/', SITE_NAME], ['/magazine/', '면면 매거진'], [path, '전체 글 목록']];
  const months = [...new Set(POSTS.map((p) => p.date.slice(0, 7)))];
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head"><div><p class="kicker">${WAVE}면면 매거진</p><h1>면면 매거진 전체 글 목록</h1><p>지금까지 올라온 글 ${POSTS.length}편을 달별로 모았어요.</p></div></section>
${months.length ? months.map((m) => `<section class="sec mag-month" aria-labelledby="h-m${m}"><h2 id="h-m${m}">${m.slice(0, 4)}년 ${Number(m.slice(5))}월</h2><ul class="mag-list">${POSTS.filter((p) => p.date.startsWith(m)).map((p) => `<li><time datetime="${p.date}">${Number(p.date.slice(8))}일</time><a href="/magazine/${p.s}/">${esc(p.title)}</a><span>${esc(CBY[p.cat].label)}</span></li>`).join('')}</ul></section>`).join('') : empty}
</div>`;
  return layout({ title: `면면 매거진 전체 글 목록 | ${SITE_NAME}`, description: `면면 매거진에 올라온 라면 글 ${POSTS.length}편을 달별로 모은 목록이에요. 라면 비교, 신상 소식, 꿀조합, 세계 라면 이야기를 날짜순으로 찾아보세요.`, path, body, jsonld: [crumbLd(items)] });
}

// ---------- 글 한 편 ----------
export function magPostPage(p) {
  const path = `/magazine/${p.s}/`;
  const c = CBY[p.cat];
  const items = [['/', SITE_NAME], ['/magazine/', '면면 매거진'], [`/magazine/cat/${c.id}/`, c.label], [path, p.title]];
  const ramen = (p.ramen || []).map((s) => BY[s]).filter(Boolean);
  const cv = cover(p);
  const i = POSTS.indexOf(p);
  const newer = POSTS[i - 1], older = POSTS[i + 1];
  const related = [...POSTS.filter((x) => x !== p && x.cat === p.cat), ...POSTS.filter((x) => x !== p && x.cat !== p.cat)].slice(0, 3);
  const table = p.table ? `<div class="table-wrap"><table class="stable"><caption>${esc(p.table.caption)}</caption><thead><tr>${p.table.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map((r) => `<tr>${r.map((x, j) => (j === 0 ? `<th scope="row">${rich(x)}</th>` : `<td>${rich(x)}</td>`)).join('')}</tr>`).join('')}</tbody></table>${p.table.note ? `<p class="small muted">${esc(p.table.note)}</p>` : ''}</div>` : '';
  const toc = [...p.sections.map((x, k) => [`s${k + 1}`, x.h]), p.faq && p.faq.length ? ['faq', '자주 묻는 질문'] : null].filter(Boolean);
  const section = (x, k) => `<section aria-labelledby="s${k + 1}"><h2 id="s${k + 1}">${esc(x.h)}</h2>
${(x.p || []).map((t) => `<p>${rich(t)}</p>`).join('\n')}
${x.list ? `<ul class="mag-ul">${x.list.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>` : ''}
${x.tip ? `<p class="mag-tip"><b>${icon('i-flag')}알아 두면 좋아요</b>${rich(x.tip)}</p>` : ''}
${p.table && p.table.after === k ? table : ''}
</section>`;
  const body = `<div class="wrap">
${crumbs(items)}
<article class="story mag-post">
<header class="story-head">
<p class="kicker">${WAVE}면면 매거진 · <a href="/magazine/cat/${c.id}/">${esc(c.label)}</a></p>
<h1>${esc(p.h1 || p.title)}</h1>
<div class="answer-box"><p class="answer-label">한눈에 보면</p><p class="answer-text">${esc(magPlain(p.answer))}</p></div>
<p class="story-meta"><span><time datetime="${iso(p)}">${esc(dateText(p.date))}</time> 발행</span>${p.updated ? `<span>${esc(dateText(p.updated))} 고침</span>` : ''}<span>읽는 데 ${readMin(p)}분</span><span>참고 자료 ${p.sources.length}개</span></p>
</header>
<figure class="mag-cover">${cv.html(true)}${cv.ai ? '<figcaption>AI로 새로 만든 조리 예시 그림이에요. 실제 제품의 양, 건더기, 색과 다를 수 있어요.</figcaption>' : ''}</figure>
${p.facts ? `<dl class="story-facts">${p.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
<div class="story-grid">
<nav class="story-toc" aria-label="이 글의 차례"><p>차례</p><ol>${toc.map(([id, h]) => `<li><a href="#${id}">${esc(h)}</a></li>`).join('')}</ol></nav>
<div class="story-body">
${p.intro ? `<p class="mag-intro">${rich(p.intro)}</p>` : ''}
${p.sections.map(section).join('\n')}
${p.table && p.table.after == null ? table : ''}
${p.faq && p.faq.length ? `<section class="faq" aria-labelledby="faq"><h2 id="faq">자주 묻는 질문</h2>${p.faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${rich(a)}</p></div>`).join('')}</section>` : ''}
${p.tags && p.tags.length ? `<p class="mag-tags">${p.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}</p>` : ''}
<section class="story-src" aria-labelledby="h-src">
<h2 id="h-src">참고한 자료</h2>
<ol>${p.sources.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ol>
<p class="small muted">${esc(dateText(p.updated || p.date))} 기준으로 확인한 내용이에요. 제품 구성과 가격, 판매처는 바뀔 수 있어요. 고칠 곳이 보이면 <button type="button" class="link-btn" data-report="">알려 주세요</button>.</p>
</section>
<nav class="mag-nav" aria-label="이전 글과 다음 글">${older ? `<a href="/magazine/${older.s}/"><small>이전 글</small>${esc(older.title)}</a>` : '<span></span>'}${newer ? `<a class="next" href="/magazine/${newer.s}/"><small>다음 글</small>${esc(newer.title)}</a>` : ''}</nav>
</div>
</div>
</article>
${ramen.length ? `<section class="sec" aria-labelledby="h-mr">${secHead('이 글에 나온 라면', moreLink('/ramen/', '라면 도감'), 'h-mr')}${ramenGrid(ramen.slice(0, 8), { from: '' })}
<div class="mag-buy"><p class="mag-buy-h">이 글에 나온 라면, 쿠팡에서 보기</p><ul>${ramen.slice(0, 8).map((r) => `<li><a href="/ramen/${r.s}/">${esc(r.n)}</a><span class="muted small">${esc(r.maker)}</span>${buyLink(r.s, `mag-${p.s}`.slice(0, 40), '쿠팡', 'btn btn-buy btn-xs')}</li>`).join('')}</ul></div></section>` : ''}
${related.length ? `<section class="sec" aria-labelledby="h-mo">${secHead('함께 읽기 좋은 글', moreLink('/magazine/', '매거진 모두 보기'), 'h-mo')}<div class="sgrid">${related.map((x) => magCard(x)).join('')}</div></section>` : ''}
</div>`;
  const text = magPlain(textOf(p));
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.h1 || p.title, name: p.title, description: p.short, abstract: magPlain(p.answer),
    articleSection: c.label, keywords: (p.tags || []).join(', '), inLanguage: 'ko', datePublished: iso(p), dateModified: p.updated ? `${p.updated}T12:00:00+09:00` : iso(p),
    image: abs(cv.src), mainEntityOfPage: abs(path), wordCount: text.length,
    author: { '@type': 'Organization', name: `${SITE_NAME} 편집부`, url: abs('/about/') },
    publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: abs('/assets/img/icon-512.png') } },
    isPartOf: { '@type': 'Blog', name: '면면 매거진', url: abs('/magazine/') },
    citation: p.sources.map((x) => x.u),
    about: ramen.slice(0, 8).map((r) => ({ '@type': 'Product', name: r.n, brand: { '@type': 'Brand', name: r.maker }, url: abs(`/ramen/${r.s}/`) })),
  }];
  if (p.faq && p.faq.length) jsonld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: magPlain(a) } })) });
  return layout({ title: `${p.title} | 면면 매거진`, description: p.short, path, body, jsonld, ogType: 'article', ogImage: cv.src, ogSize: [cv.w, cv.h] });
}

export const MAG_URLS = () => (POSTS.length ? ['/magazine/', '/magazine/all/', ...MAG_CAT_URLS(), ...POSTS.map((p) => `/magazine/${p.s}/`)] : ['/magazine/']);
export const magIso = iso;
export const magCatLabel = (id) => (CBY[id] ? CBY[id].label : id);
void today;
