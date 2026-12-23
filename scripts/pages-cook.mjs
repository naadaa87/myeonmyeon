// 페이지: 라면 레시피(/cook/), 레시피 한 개(/cook/{s}/), 라면 재료 사전(/cook/pantry/), 라면 도구(/cook/gear/)
// 원고는 content/cook.json(레시피)과 content/kitchen.json(재료·도구). 재료와 도구의 구매 버튼은 /go/p-키, /go/g-키로 가요.
import {
  esc, abs, SITE_NAME, BY, layout, icon, WAVE, crumbs, crumbLd, secHead, moreLink, readJSON, buyLink, DISCLOSURE, ramenImgSq, formText,
} from './lib.mjs';

const RAW = readJSON('content/cook.json');
const KIT = readJSON('content/kitchen.json');
export const CATS = RAW.cats;
export const RECIPES = RAW.recipes;
export const PANTRY = KIT.pantry;
export const GEAR = KIT.gear;
export const COOK_UPDATED = RAW.updated || '';
const CBY = Object.fromEntries(CATS.map((c) => [c.id, c]));
const RBY = Object.fromEntries(RECIPES.map((r) => [r.s, r]));
const PGROUP = Object.fromEntries(KIT.pantryGroups);
const GGROUP = Object.fromEntries(KIT.gearGroups);
const LV = { 1: '쉬움', 2: '보통', 3: '손이 가요' };

// 원고 점검: 라면·재료·도구·글 주소가 살아 있는지
const problems = [];
const GUIDE_S = new Set(readJSON('content/guide.json').guides.map((g) => g.s));
const linkCheck = (where, text) => {
  for (const m of String(text || '').matchAll(/\[\[(ramen|guide|cook|page):([^|\]]+)\|/g)) {
    if (m[1] === 'ramen' && !BY[m[2]]) problems.push(`${where}: 라면 주소 ${m[2]}가 도감에 없어요.`);
    if (m[1] === 'guide' && !GUIDE_S.has(m[2])) problems.push(`${where}: 상식 글 ${m[2]}가 없어요.`);
    if (m[1] === 'cook' && !RBY[m[2]]) problems.push(`${where}: 레시피 ${m[2]}가 없어요.`);
  }
};
const seen = new Set();
for (const r of RECIPES) {
  if (!/^[a-z0-9-]+$/.test(r.s) || seen.has(r.s)) problems.push(`레시피 주소 ${r.s}가 이상하거나 겹쳐요.`);
  seen.add(r.s);
  if (!CBY[r.cat]) problems.push(`${r.s}: 분류 ${r.cat}가 없어요.`);
  for (const s of [...(r.ramen || []), ...(r.alt || [])]) if (!BY[s]) problems.push(`${r.s}: 라면 ${s}가 도감에 없어요.`);
  for (const [ref] of r.ing) {
    if (ref.startsWith('r:') && !BY[ref.slice(2)]) problems.push(`${r.s}: 재료 칸의 라면 ${ref}가 없어요.`);
    if (ref.startsWith('p:') && !PANTRY[ref.slice(2)]) problems.push(`${r.s}: 재료 ${ref}가 kitchen.json에 없어요.`);
  }
  for (const g of r.gear || []) if (!GEAR[g]) problems.push(`${r.s}: 도구 ${g}가 kitchen.json에 없어요.`);
  if (!r.ans || !r.steps || !r.steps.length) problems.push(`${r.s}: 짧은 답(ans)과 순서(steps)를 적어 주세요.`);
  [r.ans, r.safe, ...(r.tips || []), ...(r.vary || []), ...(r.story || []), ...r.steps.map((x) => x[1])].forEach((t) => linkCheck(r.s, t));
}
for (const [id, x] of Object.entries(PANTRY)) if (!PGROUP[x.g] || !x.q) problems.push(`재료 ${id}: 묶음(g)이나 검색어(q)가 없어요.`);
for (const [id, x] of Object.entries(GEAR)) {
  if (!GGROUP[x.g] || !x.q) problems.push(`도구 ${id}: 묶음(g)이나 검색어(q)가 없어요.`);
  for (const k of x.src || []) if (!KIT.sources[k]) problems.push(`도구 ${id}: 자료 번호 ${k}가 없어요.`);
}
if (problems.length) {
  console.error('\n[라면 레시피 원고 점검]\n' + problems.map((p) => ' - ' + p).join('\n') + '\n');
  process.exit(1);
}

// 재료·도구가 쓰인 레시피 (재료 사전·도구 페이지에서 거꾸로 이어 줘요)
const USED_P = {}; const USED_G = {};
for (const r of RECIPES) {
  for (const [ref] of r.ing) if (ref.startsWith('p:')) (USED_P[ref.slice(2)] ||= []).push(r.s);
  for (const g of r.gear || []) (USED_G[g] ||= []).push(r.s);
}
// 라면 페이지에서 쓰는: 이 라면이 들어가는 레시피
const BY_RAMEN = {};
for (const r of RECIPES) for (const s of new Set([...(r.ramen || []), ...(r.alt || []), ...r.ing.filter(([x]) => x.startsWith('r:')).map(([x]) => x.slice(2))])) (BY_RAMEN[s] ||= []).push(r.s);
export const recipesForRamen = (s) => (BY_RAMEN[s] || []).map((x) => RBY[x]);

// 라면몰 상품 목록에 넣을 재료·도구 (build.mjs가 data/shop.json에 합쳐요)
export const KITCHEN_ITEMS = {
  ...Object.fromEntries(Object.entries(PANTRY).map(([id, x]) => [`p-${id}`, { n: x.n, q: x.q, u: '' }])),
  ...Object.fromEntries(Object.entries(GEAR).map(([id, x]) => [`g-${id}`, { n: x.n, q: x.q, u: '' }])),
};

const dateText = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일` : ''; };
const plain = (p) => String(p || '').replace(/\[\[[a-z]+:[^|\]]+\|([^\]]+)\]\]/g, '$1');
const rich = (p) => esc(p).replace(/\[\[(ramen|guide|cook|page):([^|\]]+)\|([^\]]+)\]\]/g, (_, kind, slug, label) => {
  const href = kind === 'ramen' ? `/ramen/${slug}/` : kind === 'guide' ? `/guide/${slug}/` : kind === 'cook' ? `/cook/${slug}/` : slug;
  return `<a class="${kind === 'ramen' ? 'ilink-ramen' : 'ilink-story'}" href="${href}">${label}</a>`;
});
const CAT_ICON = { soup: 'i-bowl', dry: 'i-noodle', cream: 'i-drop', cold: 'i-drop', world: 'i-map', cvs: 'i-store', light: 'i-check', more: 'i-pen', camp: 'i-people' };
const ingName = ([ref, label]) => (ref.startsWith('r:') ? (BY[ref.slice(2)] ? BY[ref.slice(2)].n : label) : label);
const mainRamen = (r) => (r.ramen && r.ramen[0] ? BY[r.ramen[0]] : null);

function recipeCard(r) {
  const m = mainRamen(r);
  return `<article class="ccard ccat-${r.cat}">
<a class="ccard-link" href="/cook/${r.s}/">
<p class="ccard-cat">${icon(CAT_ICON[r.cat] || 'i-bowl')}${esc(CBY[r.cat].name)}</p>
<h3>${esc(r.t)}</h3>
<p class="ccard-short">${esc(r.short)}</p>
<p class="ccard-meta"><span>${icon('i-clock')}${r.min}분</span><span>${icon('i-people')}${r.serve}인분</span><span>${LV[r.lv] || ''}</span></p>
${m ? `<p class="ccard-ramen">${icon('i-noodle')}${esc(m.n)}</p>` : ''}
</a>
</article>`;
}
export const recipeCards = (list) => `<div class="cgrid">${list.map(recipeCard).join('')}</div>`;

// 재료·도구 카드 (재료 사전, 도구, 라면몰에서 같이 써요)
export function itemCard(kind, id, from, compact = false) {
  const x = kind === 'p' ? PANTRY[id] : GEAR[id];
  if (!x) return '';
  const g = kind === 'p' ? PGROUP[x.g] : GGROUP[x.g];
  const used = (kind === 'p' ? USED_P[id] : USED_G[id]) || [];
  const href = `/cook/${kind === 'p' ? 'pantry' : 'gear'}/#${id}`;
  return `<article class="icard icard-k${kind}${compact ? ' icard-sm' : ''}"${compact ? '' : ` id="${id}"`}>
<div class="icard-ic" aria-hidden="true">${icon(kind === 'p' ? (x.g === 'egg' ? 'i-egg' : x.g === 'sauce' || x.g === 'top' ? 'i-drop' : 'i-bowl') : (x.g === 'camp' ? 'i-map' : x.g === 'measure' ? 'i-timer' : 'i-gear'))}</div>
<div class="icard-body">
<p class="icard-g">${esc(g)}</p>
<h3>${compact ? `<a href="${href}">${esc(x.n)}</a>` : esc(x.n)}</h3>
<p class="icard-d">${esc(kind === 'p' ? x.role : x.what)}</p>
${compact ? '' : `${kind === 'p' ? `<p class="icard-how"><b>넣는 법</b> ${esc(x.how)}</p>` : `<p class="icard-how"><b>고르는 법</b> ${esc(x.pick)}</p>`}
${(kind === 'p' ? x.keep : x.safe) ? `<p class="icard-safe">${icon('i-flag')}${esc(kind === 'p' ? x.keep : x.safe)}${kind === 'g' && x.src && x.src.length ? ` <span class="muted">(자료 ${x.src.map((k) => k + 1).join(', ')})</span>` : ''}</p>` : ''}
${used.length ? `<p class="icard-used"><span>쓰는 레시피</span>${used.slice(0, 6).map((s) => `<a class="pill" href="/cook/${s}/">${esc(RBY[s].t)}</a>`).join('')}${used.length > 6 ? `<span class="muted">외 ${used.length - 6}가지</span>` : ''}</p>` : ''}`}
${buyLink(`${kind}-${id}`, from, '쿠팡에서 보기', 'btn btn-buy btn-sm')}
</div>
</article>`;
}

const ramenBuy = (r, from) => `<article class="pcard pcard-row">
<a class="pcard-img" href="/ramen/${r.s}/">${ramenImgSq(r)}</a>
<div class="pcard-body">
<p class="rcard-maker">${esc(r.maker)}${r.f ? ` · ${formText(r)}` : ''}</p>
<h3><a href="/ramen/${r.s}/">${esc(r.n)}</a></h3>
${buyLink(r.s, from, '쿠팡에서 보기', 'btn btn-buy btn-sm')}
</div>
</article>`;

const kitchenNav = () => `<nav class="cook-tabs" aria-label="라면 레시피 메뉴">
<a href="/cook/">${icon('i-list')}레시피 ${RECIPES.length}가지</a>
<a href="/cook/pantry/">${icon('i-egg')}라면 재료 사전</a>
<a href="/cook/gear/">${icon('i-gear')}라면 도구</a>
<a href="/recipes/">${icon('i-pen')}회원 레시피 자랑</a>
</nav>`;

export function cookHubPage() {
  const path = '/cook/';
  const items = [['/', SITE_NAME], [path, '라면 레시피']];
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head cook-head">
<div><p class="kicker">${WAVE}면면 라면 레시피</p><h1>라면 레시피: 집에서 바로 따라 하는 ${RECIPES.length}가지</h1>
<p>계란 하나 더하는 법부터 크림 라면, 냉라면, 세계 라면 스타일, 편의점 꿀조합까지 모았어요. 재료는 집에 있을 법한 것 위주로 골랐고, 제조사 조리법과 기사로 확인한 내용에는 자료를 밝혔어요.</p></div>
</section>
${kitchenNav()}
<nav class="pill-links cook-jump" aria-label="레시피 분류">${CATS.map((c) => `<a class="pill" href="#c-${c.id}">${esc(c.name)} <span class="muted">${RECIPES.filter((r) => r.cat === c.id).length}</span></a>`).join('')}</nav>
${CATS.map((c) => {
    const list = RECIPES.filter((r) => r.cat === c.id);
    if (!list.length) return '';
    return `<section class="sec" id="c-${c.id}" aria-labelledby="h-c-${c.id}">
${secHead(c.name, '', `h-c-${c.id}`)}
<p class="sec-lead">${esc(c.lead)}</p>
${recipeCards(list)}
</section>`;
  }).join('\n')}
<section class="sec cook-more" aria-labelledby="h-ck">
${secHead('재료와 도구', '', 'h-ck')}
<div class="cook-feature">
<a class="cfeat" href="/cook/pantry/"><span class="cfeat-ic">${icon('i-egg')}</span><b>라면 재료 사전</b><span>${Object.keys(PANTRY).length}가지 재료를 언제, 얼마나 넣는지 정리했어요.</span></a>
<a class="cfeat" href="/cook/gear/"><span class="cfeat-ic">${icon('i-gear')}</span><b>라면 도구</b><span>냄비, 그릇, 수저, 캠핑 도구 ${Object.keys(GEAR).length}가지와 안전하게 쓰는 법이에요.</span></a>
<a class="cfeat" href="/guide/"><span class="cfeat-ic">${icon('i-book')}</span><b>라면 상식</b><span>끓이는 법, 물 양, 짜파구리 비율, 소비기한을 물어보세요.</span></a>
<a class="cfeat" href="/tips/"><span class="cfeat-ic">${icon('i-check')}</span><b>라면 꿀팁</b><span>계란 넣는 때, 냄새 빼기, 남은 국물까지 짧은 요령을 모았어요.</span></a>
</div>
<p class="note">${icon('i-pen')}내가 끓인 라면은 <a href="/recipes/write/">레시피 자랑</a>에 사진과 함께 올려 주세요. 많이 따라 한 레시피는 면면 레시피로 소개할게요.</p>
<p class="disclosure">${esc(DISCLOSURE)}</p>
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `라면 레시피 | ${SITE_NAME}`, url: abs(path), inLanguage: 'ko', dateModified: COOK_UPDATED,
    hasPart: RECIPES.map((r) => ({ '@type': 'Recipe', name: r.t, url: abs(`/cook/${r.s}/`) })),
  }];
  return layout({ title: `라면 레시피 ${RECIPES.length}가지 - 라면 맛있게 먹는 법, 꿀조합 | ${SITE_NAME}`, description: '계란 라면, 파기름 라면, 신라면 투움바, 불닭 콘치즈, 냉라면, 부대찌개 라면, 마크정식까지. 라면 레시피와 넣는 재료, 쓰는 도구를 한곳에 정리했어요.', path, body, jsonld, ogType: 'website' });
}

// 이 레시피 장보기: 사야 할 라면·재료·도구를 한곳에 모아요 (집에 있는 것은 눌러서 지워요)
function shopList(r, from) {
  const rows = [];
  for (const [ref, label] of r.ing) {
    const id = ref.slice(2);
    if (ref.startsWith('r:') && BY[id]) rows.push([id, BY[id].n, '라면']);
    else if (ref.startsWith('p:') && PANTRY[id]) rows.push([`p-${id}`, label, '재료']);
  }
  for (const g of r.gear || []) if (GEAR[g]) rows.push([`g-${g}`, GEAR[g].n, '도구']);
  const seen = new Set();
  const list = rows.filter(([id]) => (seen.has(id) ? false : seen.add(id)));
  if (list.length < 2) return '';
  const n = (k) => list.filter((x) => x[2] === k).length;
  return `<details class="shoplist" data-shoplist="${r.s}"><summary>${icon('i-check')}<b>장보기 목록</b><span class="muted small">${[['라면', n('라면')], ['재료', n('재료')], ['도구', n('도구')]].filter(([, c]) => c).map(([k, c]) => `${k} ${c}`).join(' · ')}</span></summary>
<p class="small muted">집에 있는 것은 눌러서 지워 두세요. 이 브라우저에만 기억해요.</p>
<ul>${list.map(([id, name, kind]) => `<li data-id="${id}"><button type="button" class="shoplist-have" aria-pressed="false" aria-label="${esc(name)} 집에 있어요">${icon('i-check')}</button><span class="shoplist-n">${esc(name)}<small class="muted">${kind}</small></span>${buyLink(id, from, '쿠팡', 'btn btn-buy btn-xs')}</li>`).join('')}</ul>
</details>`;
}

export function cookPage(r) {
  const path = `/cook/${r.s}/`;
  const cat = CBY[r.cat];
  const items = [['/', SITE_NAME], ['/cook/', '라면 레시피'], [path, r.t]];
  const ramen = [...new Set([...(r.ramen || []), ...(r.alt || [])])].map((s) => BY[s]).filter(Boolean);
  const from = `cook-${r.s}`.slice(0, 40);
  const ingRows = r.ing.map(([ref, label, amt]) => {
    const isP = ref.startsWith('p:'); const isR = ref.startsWith('r:');
    const id = ref.slice(2);
    const name = isR ? `<a href="/ramen/${id}/">${esc(label)}</a>` : isP ? `<a href="/cook/pantry/#${id}">${esc(label)}</a>` : esc(label);
    const buy = isP ? buyLink(`p-${id}`, from, '쿠팡', 'btn btn-buy btn-xs') : isR ? buyLink(id, from, '쿠팡', 'btn btn-buy btn-xs') : '';
    return `<li><span class="ing-n">${name}</span><span class="ing-a">${esc(amt)}</span>${buy ? `<span class="ing-b">${buy}</span>` : '<span class="ing-b"></span>'}</li>`;
  }).join('');
  const gearRow = (r.gear || []).map((g) => `<li><a href="/cook/gear/#${g}">${esc(GEAR[g].n)}</a>${buyLink(`g-${g}`, from, '쿠팡', 'btn btn-buy btn-xs')}</li>`).join('');
  const same = RECIPES.filter((x) => x.cat === r.cat && x.s !== r.s);
  const others = [...same, ...RECIPES.filter((x) => x.cat !== r.cat && (x.tags || []).some((t) => (r.tags || []).includes(t)))].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
  const toc = [['ing', '재료'], r.gear && r.gear.length ? ['gear', '도구'] : null, ['steps', '만드는 순서'], r.tips && r.tips.length ? ['tips', '맛있게 만드는 요령'] : null, r.story && r.story.length ? ['story', '이 레시피 이야기'] : null, r.faq && r.faq.length ? ['faq', '자주 묻는 질문'] : null].filter(Boolean);
  const body = `<div class="wrap">
${crumbs(items)}
<article class="story guide recipe">
<header class="story-head">
<p class="kicker">${WAVE}라면 레시피 · ${esc(cat.name)}</p>
<h1>${esc(r.t)}${r.t.length < 14 ? ' 만드는 법' : ''}</h1>
<p class="recipe-short">${esc(r.short)}</p>
<div class="answer-box"><p class="answer-label">짧게 답하면</p><p class="answer-text">${esc(r.ans)}</p></div>
<dl class="recipe-facts"><div><dt>${icon('i-clock')}시간</dt><dd>${r.min}분</dd></div><div><dt>${icon('i-people')}양</dt><dd>${r.serve}인분</dd></div><div><dt>${icon('i-star')}난이도</dt><dd>${LV[r.lv] || ''}</dd></div>${mainRamen(r) ? `<div><dt>${icon('i-noodle')}쓰는 라면</dt><dd><a href="/ramen/${mainRamen(r).s}/">${esc(mainRamen(r).n)}</a></dd></div>` : ''}</dl>
${shopList(r, from)}
</header>
<div class="story-grid">
<nav class="story-toc" aria-label="이 레시피의 차례"><p>차례</p><ol>${toc.map(([id, h]) => `<li><a href="#${id}">${esc(h)}</a></li>`).join('')}</ol></nav>
<div class="story-body">
<section aria-labelledby="ing"><h2 id="ing">재료 <span class="muted small">${r.serve}인분</span></h2>
<ul class="ing-list">${ingRows}</ul>
<p class="small muted">재료 이름을 누르면 <a href="/cook/pantry/">라면 재료 사전</a>에서 넣는 법을 볼 수 있어요.</p></section>
${gearRow ? `<section aria-labelledby="gear"><h2 id="gear">도구</h2><ul class="gear-list">${gearRow}</ul></section>` : ''}
<section aria-labelledby="steps"><h2 id="steps">만드는 순서</h2><ol class="gsteps">${r.steps.map(([t, d], k) => `<li><span class="gstep-n">${k + 1}</span><div><h3>${esc(t)}</h3><p>${rich(d)}</p></div></li>`).join('')}</ol></section>
${r.safe ? `<aside class="recipe-safe" aria-label="안전하게 먹으려면">${icon('i-flag')}<p>${rich(r.safe)}</p></aside>` : ''}
${r.tips && r.tips.length ? `<section aria-labelledby="tips"><h2 id="tips">맛있게 만드는 요령</h2><ul class="recipe-tips">${r.tips.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>${r.vary && r.vary.length ? `<h3 class="recipe-sub">이렇게 바꿔도 좋아요</h3><ul class="recipe-tips">${r.vary.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>` : ''}</section>` : ''}
${r.story && r.story.length ? `<section aria-labelledby="story"><h2 id="story">이 레시피 이야기</h2>${r.story.map((p) => `<p>${rich(p)}</p>`).join('')}</section>` : ''}
${r.faq && r.faq.length ? `<section class="faq" aria-labelledby="faq"><h2 id="faq">자주 묻는 질문</h2>${r.faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</section>` : ''}
<section class="story-src" aria-labelledby="h-src">
<h2 id="h-src">참고한 자료</h2>
${r.src && r.src.length ? `<ol>${r.src.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ol>` : ''}
<p class="small muted">재료 양과 시간은 ${esc(SITE_NAME)} 편집부가 정한 기준이에요. 라면 물 양과 시간은 손에 든 포장의 조리법을 먼저 따라 주세요. ${esc(dateText(COOK_UPDATED))} 확인. 고칠 곳이 보이면 <button type="button" class="link-btn" data-report="">알려 주세요</button>.</p>
</section>
</div>
</div>
</article>
${ramen.length ? `<section class="sec" aria-labelledby="h-rr">${secHead('이 레시피에 어울리는 라면', moreLink('/ramen/', '라면 도감'), 'h-rr')}<div class="shop-row">${ramen.map((x) => ramenBuy(x, from)).join('')}</div></section>` : ''}
${others.length ? `<section class="sec" aria-labelledby="h-or">${secHead('비슷한 레시피', moreLink('/cook/', '레시피 모두 보기'), 'h-or')}${recipeCards(others)}</section>` : ''}
</div>`;
  const ingText = r.ing.map((x) => `${ingName(x)} ${x[2]}`.trim());
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.t, description: r.short, abstract: plain(r.ans), inLanguage: 'ko',
    image: [abs(`/assets/img/${cat.img}.webp`)], author: { '@type': 'Organization', name: SITE_NAME, url: abs('/') }, publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: abs('/assets/img/icon-512.png') } },
    dateModified: COOK_UPDATED, recipeCategory: cat.name, recipeCuisine: r.cat === 'world' ? '세계 요리' : '한국 요리', recipeYield: `${r.serve}인분`, totalTime: `PT${r.min}M`,
    keywords: [r.t, ...(r.tags || []), ...(mainRamen(r) ? [mainRamen(r).n] : [])].join(', '),
    recipeIngredient: ingText,
    recipeInstructions: r.steps.map(([t, d], k) => ({ '@type': 'HowToStep', position: k + 1, name: t, text: plain(d), url: abs(`${path}#steps`) })),
    tool: (r.gear || []).map((g) => ({ '@type': 'HowToTool', name: GEAR[g].n })),
    citation: (r.src || []).map((x) => x.u),
    mainEntityOfPage: abs(path),
  }];
  if (r.faq && r.faq.length) jsonld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: r.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const title = `${r.t}${r.t.length < 14 ? ' 만드는 법' : ''} - ${cat.name} 레시피 | ${SITE_NAME}`;
  return layout({ title: title.length > 46 ? `${r.t} 레시피 | ${SITE_NAME}` : title, description: `${r.short} ${plain(r.ans)}`.slice(0, 155), path, body, jsonld, ogType: 'article', ogImage: `/assets/img/${cat.img}.webp` });
}

function kitchenPage(kind) {
  const isP = kind === 'p';
  const path = isP ? '/cook/pantry/' : '/cook/gear/';
  const name = isP ? '라면 재료 사전' : '라면 도구';
  const groups = isP ? KIT.pantryGroups : KIT.gearGroups;
  const data = isP ? PANTRY : GEAR;
  const items = [['/', SITE_NAME], ['/cook/', '라면 레시피'], [path, name]];
  const starter = ['pot18', 'measuring-cup', 'cook-chopsticks', 'ramen-bowl', 'timer'];
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head cook-head">
<div><p class="kicker">${WAVE}면면 라면 레시피</p><h1>${isP ? `라면 재료 사전: 라면에 넣는 재료 ${Object.keys(data).length}가지` : `라면 도구: 냄비부터 캠핑 버너까지 ${Object.keys(data).length}가지`}</h1>
<p>${isP ? '라면에 무엇을 넣으면 어떤 맛이 나는지, 언제 얼마나 넣는지 재료마다 정리했어요. 재료마다 그 재료가 들어가는 면면 레시피를 이어 두었어요.' : '라면을 끓이고 담고 먹는 데 쓰는 도구를 모았어요. 고르는 법과 함께, 양은냄비·코팅 팬·휴대용 버너처럼 조심해서 써야 하는 도구는 식약처와 가스안전 안내를 정리했어요.'}</p></div>
</section>
${kitchenNav()}
<nav class="pill-links cook-jump" aria-label="${name} 묶음">${groups.map(([g, n]) => `<a class="pill" href="#g-${g}">${esc(n)} <span class="muted">${Object.values(data).filter((x) => x.g === g).length}</span></a>`).join('')}</nav>
<p class="disclosure">${esc(DISCLOSURE)}</p>
${isP ? '' : `<section class="sec" aria-labelledby="h-start">${secHead('라면 하나 끓이는 기본 도구', '', 'h-start')}<p class="sec-lead">처음 갖춘다면 이것부터 보세요. 1~2인분 라면을 끓이고 담는 데 필요한 것들이에요.</p><div class="icard-row">${starter.map((g) => itemCard('g', g, 'gear-start', true)).join('')}</div></section>`}
${groups.map(([g, n]) => {
    const list = Object.entries(data).filter(([, x]) => x.g === g);
    if (!list.length) return '';
    return `<section class="sec" id="g-${g}" aria-labelledby="h-g-${g}">${secHead(n, '', `h-g-${g}`)}<div class="icard-grid">${list.map(([id]) => itemCard(kind, id, isP ? 'pantry' : 'gear')).join('')}</div></section>`;
  }).join('\n')}
${isP ? '' : `<section class="story-src sec" aria-labelledby="h-ksrc"><h2 id="h-ksrc">참고한 자료</h2><ol>${KIT.sources.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a></li>`).join('')}</ol></section>`}
<p class="note">${icon('i-flag')}상품 정보와 가격, 사용법은 쿠팡 상품 페이지와 제품 설명서를 확인해 주세요. ${esc(SITE_NAME)}는 특정 상품을 추천하지 않고, 버튼을 누르면 쿠팡 검색 결과로 이동해요. ${esc(dateText(KIT.updated))} 정리.</p>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'ItemList', name, url: abs(path), numberOfItems: Object.keys(data).length,
    itemListElement: Object.entries(data).map(([id, x], i) => ({ '@type': 'ListItem', position: i + 1, name: x.n, url: abs(`${path}#${id}`) })),
  }];
  return layout({
    title: isP ? `라면에 넣으면 맛있는 재료 ${Object.keys(data).length}가지 - 라면 재료 사전 | ${SITE_NAME}` : `라면 냄비·그릇·도구 고르는 법 - 라면 도구 | ${SITE_NAME}`,
    description: isP ? '계란, 대파, 콩나물, 치즈, 우유, 떡, 만두, 햄, 해물, 소스까지. 라면에 넣는 재료마다 언제, 얼마나 넣는지와 어울리는 레시피를 정리했어요.' : '양은냄비, 편수냄비 18cm, 라면 그릇, 렌게 숟가락, 계량컵, 휴대용 가스버너까지. 라면 도구 고르는 법과 식약처·가스안전 안내를 정리했어요.',
    path, body, jsonld,
  });
}
export const pantryPage = () => kitchenPage('p');
export const gearPage = () => kitchenPage('g');

// 라면몰과 처음 화면에서 쓰는 묶음
export const SHOP_PANTRY = ['egg', 'daepa', 'slice-cheese', 'kongnamul', 'tteokguk', 'mandu', 'spam', 'sausage', 'seafood-mix', 'milk', 'mozzarella', 'baked-beans', 'sari-myeon', 'dongchimi', 'gim'];
export const SHOP_GEAR = ['yangeun', 'pot18', 'pot-induction', 'ramen-bowl', 'renge', 'cook-chopsticks', 'measuring-cup', 'burner', 'coffel', 'ramen-box'];
export const COOK_URLS = () => ['/cook/', '/cook/pantry/', '/cook/gear/', ...RECIPES.map((r) => `/cook/${r.s}/`)];
export const recipeByS = (s) => RBY[s];
export const cookRich = rich;
export const cookPlain = plain;
