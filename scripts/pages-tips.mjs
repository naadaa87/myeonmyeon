// 페이지: 라면 꿀팁 — 짧은 요령을 상황별로 모아 보기 (/tips/, /tips/{분류}/)
// 원고는 content/tips.json
import { esc, abs, SITE_NAME, BY, layout, icon, WAVE, img, crumbs, crumbLd, secHead, moreLink, ramenGrid, readJSON, infoTabs } from './lib.mjs';
import { richGuide, guideByS } from './pages-guide.mjs';

const RAW = readJSON('content/tips.json');
export const TIP_CATS = RAW.cats;
export const TIP_COUNT = TIP_CATS.reduce((a, c) => a + c.tips.length, 0);
export const tipPlain = (p) => String(p || '').replace(/\[\[[a-z]+:[^|\]]+\|([^\]]+)\]\]/g, '$1');

const bad = [];
for (const c of TIP_CATS) {
  for (const t of c.tips) for (const m of t.p.matchAll(/\[\[(ramen|guide|page):([^|\]]+)\|/g)) {
    if (m[1] === 'ramen' && !BY[m[2]]) bad.push(`${c.id}: 라면 ${m[2]}`);
    if (m[1] === 'guide' && !guideByS(m[2])) bad.push(`${c.id}: 상식 글 ${m[2]}`);
  }
  for (const [k, s] of c.links) if (k === 'guide' && !guideByS(s)) bad.push(`${c.id}: 상식 글 ${s}`);
  for (const r of c.ramen) if (!BY[r]) bad.push(`${c.id}: 라면 ${r}`);
}
if (bad.length) { console.error('\n[라면 꿀팁 원고 점검] 없는 주소가 있어요\n - ' + bad.join('\n - ') + '\n'); process.exit(1); }

const linkPill = ([k, s, label]) => (k === 'guide' ? `<a class="pill" href="/guide/${s}/">${esc(guideByS(s).title)}</a>` : `<a class="pill" href="${s}">${esc(label)}</a>`);

export function tipCatCards(list = TIP_CATS) {
  return `<div class="tipcats">${list.map((c) => `<a class="tipcat" href="/tips/${c.id}/"><span class="tipcat-top"><b>${esc(c.name)}</b><i>${c.tips.length}가지</i></span><ul>${c.tips.slice(0, 3).map((t) => `<li>${esc(t.t)}</li>`).join('')}</ul></a>`).join('')}</div>`;
}

export function tipsHubPage() {
  const path = '/tips/';
  const items = [['/', SITE_NAME], [path, '라면 꿀팁']];
  // 분류마다 하나씩 골라 맨 위에 보여 줘요
  const pick = ['cook', 'topping', 'cup', 'dry', 'spicy', 'light'].map((id) => TIP_CATS.find((c) => c.id === id)).map((c) => ({ c, t: c.tips[0] }));
  const body = `<div class="wrap">
${infoTabs('/tips/')}
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}면면 라면 꿀팁</p><h1>라면 꿀팁 ${TIP_COUNT}가지</h1>
<p>끓이기, 계란 넣기, 컵라면, 남은 국물, 설거지, 캠핑까지. 오늘 바로 써먹을 수 있는 짧은 요령만 골라 상황별로 나눴어요.</p></div>
</section>
<section class="sec" aria-labelledby="h-cats">
${secHead('어떤 요령이 필요하세요?', '', 'h-cats')}
${tipCatCards()}
</section>
<section class="sec" aria-labelledby="h-pick">
${secHead('이것부터 해 보세요', '', 'h-pick')}
<ol class="tiplist">${pick.map(({ c, t }, i) => `<li><span class="tip-n">${i + 1}</span><div><h3>${esc(t.t)}</h3><p>${richGuide(t.p)}</p><a class="tip-more" href="/tips/${c.id}/">${esc(c.name)} 꿀팁 더 보기${icon('i-chev')}</a></div></li>`).join('')}</ol>
</section>
<section class="sec" aria-labelledby="h-next">
${secHead('더 자세히 알고 싶다면', '', 'h-next')}
<nav class="pill-links"><a class="pill" href="/guide/">라면 상식</a><a class="pill" href="/cook/">라면 레시피</a><a class="pill" href="/ramen/for/">상황별 라면 추천</a><a class="pill" href="/files/">내려받는 라면 자료</a><a class="pill" href="/stats/">라면 통계</a><a class="pill" href="/recipes/">회원들의 레시피 자랑</a></nav>
<p class="note">${icon('i-flag')}나만의 요령이 있다면 <a href="/recipes/">레시피 자랑</a>에 올려 주세요. 좋은 요령은 이 페이지에도 소개할게요.</p>
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `라면 꿀팁 ${TIP_COUNT}가지`, url: abs(path), inLanguage: 'ko', dateModified: '%%MOD%%',
    hasPart: TIP_CATS.map((c) => ({ '@type': 'WebPage', name: c.h1, url: abs(`/tips/${c.id}/`) })),
  }];
  return layout({ title: `라면 꿀팁 ${TIP_COUNT}가지 - 끓이기, 계란, 컵라면, 남은 국물 | ${SITE_NAME}`, description: `라면 맛있게 끓이는 법부터 계란 넣는 때, 컵라면, 비빔면, 남은 국물과 스프 활용, 냄새와 설거지, 캠핑 라면까지 짧은 요령 ${TIP_COUNT}가지를 상황별로 모았어요.`, path, body, jsonld });
}

export function tipsCatPage(c) {
  const path = `/tips/${c.id}/`;
  const items = [['/', SITE_NAME], ['/tips/', '라면 꿀팁'], [path, c.name]];
  const at = TIP_CATS.indexOf(c);
  const others = [...TIP_CATS.slice(at + 1), ...TIP_CATS.slice(0, at)].slice(0, 3);
  const body = `<div class="wrap">
${infoTabs('/tips/')}
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}라면 꿀팁 · ${esc(c.name)}</p><h1>${esc(c.h1)} ${c.tips.length}가지</h1><p>${esc(c.lead)}</p></div>
</section>
<ol class="tiplist">${c.tips.map((t, i) => `<li id="t${i + 1}"><span class="tip-n">${i + 1}</span><div><h2>${esc(t.t)}</h2><p>${richGuide(t.p)}</p></div></li>`).join('')}</ol>
<section class="sec" aria-labelledby="h-rel">
${secHead('같이 보면 좋아요', '', 'h-rel')}
<nav class="pill-links">${c.links.map(linkPill).join('')}</nav>
</section>
<section class="sec" aria-labelledby="h-r">
${secHead('이 요령이 잘 맞는 라면', moreLink('/ramen/', '라면 도감'), 'h-r')}
${ramenGrid(c.ramen.map((r) => BY[r]), { from: '' })}
</section>
<section class="sec" aria-labelledby="h-o">
${secHead('다른 꿀팁', moreLink('/tips/', '모두 보기'), 'h-o')}
${tipCatCards(others)}
</section>
</div>`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'Article', headline: `${c.h1} ${c.tips.length}가지`, description: c.lead, inLanguage: 'ko', dateModified: '%%MOD%%', mainEntityOfPage: abs(path), image: abs(`/assets/img/${c.img}.webp`),
    author: { '@type': 'Organization', name: SITE_NAME, url: abs('/') }, publisher: { '@type': 'Organization', name: SITE_NAME, logo: { '@type': 'ImageObject', url: abs('/assets/img/icon-512.png') } },
  }, {
    '@context': 'https://schema.org', '@type': 'ItemList', name: c.h1, numberOfItems: c.tips.length,
    itemListElement: c.tips.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.t, description: tipPlain(t.p), url: abs(`${path}#t${i + 1}`) })),
  }];
  const names = c.tips.slice(0, 3).map((t) => t.t).join(', ');
  return layout({ title: `${c.h1} ${c.tips.length}가지 | ${SITE_NAME}`, description: `${c.lead} ${names} 등 ${c.tips.length}가지를 정리했어요.`, path, body, jsonld, ogType: 'article', ogImage: `/assets/img/${c.img}.webp` });
}
void img;
export const TIP_URLS = () => ['/tips/', ...TIP_CATS.map((c) => `/tips/${c.id}/`)];
