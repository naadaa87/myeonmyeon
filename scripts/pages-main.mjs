// 페이지: 처음 화면, 라면 도감, 라면 한 개, 한 그릇 기록, 랭킹, 평가 기준, 신상 레이더, 라면몰
import {
  esc, cfg, SITE_NAME, abs, RAMEN, BY, SORTED, NEWEST, MAKERS, layout, icon, WAVE, img, pageBanner, crumbs, crumbLd, secHead, moreLink,
  ramenCard, ramenGrid, hotChip, statusChip, formText, styleText, yearText, releaseKey, buyLink, DISCLOSURE, josa, readJSON, cho, DOGAM_CHECKED, COUNTRIES, WORLD,
  ramenHero, picSrc, ramenImg, ramenImgSq, BOX_OK, today,
} from './lib.mjs';
import { STYLES, FORMS, STATUS, HOTS, GROUPS, AXES, RANK_RULE, TASTES, NOODLE_TYPES } from '../server/catalog-data.js';
import { storyHomeCards } from './pages-story.mjs';
import { MAKER_PAGES, TYPE_PAGES, TASTE_PAGES, STYLE_PAGES, NOODLE_PAGES, tasteHref } from './pages-lists.mjs';
import { TIP_CATS, TIP_COUNT, tipCatCards } from './pages-tips.mjs';
import { SITUATIONS, FILES } from './pages-info.mjs';
import { COOK, guideCards, guideLinks, guideByS } from './pages-guide.mjs';
import { SERIES, seriesOf, seriesHref, seriesLinks } from './pages-series.mjs';
import { faqLd } from './lab-text.mjs';
import { magHomeCards, POSTS as MAG_POSTS } from './pages-magazine.mjs';
import { recipesForRamen, recipeCards, RECIPES, itemCard, SHOP_PANTRY, SHOP_GEAR } from './pages-cook.mjs';
const makerHref = (m) => (MAKER_PAGES.includes(m) ? `/ramen/maker/${m}/` : `/ramen/?m=${m}`);

// 처음 화면 ‘라면 한 줄 상식’: 퀴즈 해설에서 가져와요
const FACTS = readJSON('content/quiz.json').questions.map((x) => [x.q, x.why, x.link]);

const NEWS = readJSON('content/news.json').news;
const SHOP = readJSON('content/shop.json');
const groupName = (id) => (GROUPS.find((g) => g.id === id) || {}).name || '';

// 카테고리 탭 (무드보드): 그릇 그림 + 이름
export const groupTiles = (cur = '') => `<nav class="gtiles" aria-label="라면 종류">
<a class="gtile" href="/ramen/"${cur === '' ? ' aria-current="page"' : ''}><span class="gtile-img gtile-all">${icon('i-grid')}</span><span>전체</span></a>
${GROUPS.map((g) => `<a class="gtile" href="/ramen/type/${g.id}/"${cur === g.id ? ' aria-current="page"' : ''} data-g="${g.id}"><span class="gtile-img">${img(g.img, '')}</span><span>${g.name}</span></a>`).join('\n')}
</nav>`;

const PROMISES = [
  ['순위는 팔지 않아요', '광고비나 쇼핑 수수료는 랭킹 계산에 한 푼도 들어가지 않아요. 운영자가 손으로 순위를 고치지도 않아요.'],
  ['먹어 본 사람만 세요', '한 사람이 라면 하나에 남긴 기록은 한 개만 세요. 다시 먹고 고치면 가장 새 기록으로 바뀌어요.'],
  ['같은 잣대로 재요', '맵기, 짠맛, 진하기, 면 탄력처럼 모든 라면을 똑같은 여덟 칸으로 기록해요.'],
  ['돈이 오가면 먼저 밝혀요', '구매 링크에는 쿠팡 파트너스 문구를 먼저 붙이고, 제공받은 제품으로 남긴 기록은 랭킹에서 빼요.'],
];
export const promisesHTML = () => `<div class="promises">${PROMISES.map(([t, d], i) => `<div class="promise"><span class="promise-n">${i + 1}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;

// ---------- 처음 화면 ----------
export function homePage() {
  const newest = NEWEST.slice(0, 8);
  const shelf = (SHOP.shelves.find((s) => s.items) || { items: [] });
  const body = `<section class="hero">
<picture class="hero-pic"><source media="(min-width: 760px)" srcset="/assets/img/home-wide.webp"><img src="/assets/img/home-mobile.webp" width="960" height="1200" alt="달걀과 대파를 올린 매운 국물 라면 한 그릇" fetchpriority="high"></picture>
<div class="wrap hero-in">
<div class="hero-text">
<p class="kicker">${WAVE}라면 도감 · 랭킹 · 커뮤니티</p>
<h1>오늘 끓인 라면,<br>한 그릇씩 남겨요</h1>
<p class="hero-lead">한국인의 일상 라면을 한곳에 모은 라면 도감이에요. 먹어 본 사람들의 기록이 모여 맛 지도와 랭킹이 돼요.</p>
<form class="hero-search" action="/ramen/" role="search">${icon('i-search')}<input type="search" name="q" placeholder="라면 찾기 (예: 신라면, ㅂㄷ)" aria-label="라면 찾기"><button class="btn btn-ink" type="submit">찾기</button></form>
<div class="hero-actions"><a class="btn btn-main btn-lg" href="/record/">${icon('i-plus')}한 그릇 기록</a><a class="btn btn-line btn-lg" href="/ramen/">라면 도감 보기</a></div>
</div>
</div>
</section>

<div class="wrap">
${groupTiles()}

<section class="sec" aria-labelledby="h-rank">
${secHead('이번 주 랭킹', moreLink('/rank/', '랭킹 전체'), 'h-rank')}
<p class="sec-lead" data-week-note>먹어 본 사람들의 별점을 같은 기준으로 모아 매일 다시 계산해요.</p>
<div data-home-rank class="home-rank"><p class="muted loading">랭킹을 불러오는 중이에요</p></div>
</section>

<section class="sec" aria-labelledby="h-often">
${secHead('많이 찾는 라면 정보', moreLink('/guide/', '라면 상식'), 'h-often')}
<div class="often">${[
    ['/lab/heat/', '라면 스코빌 지수 순위', `신라면 ${num(BY['shin-ramyun'].shu.v)}, 불닭볶음면 ${num(BY.buldak.shu.v)} SHU`],
    ['/guide/expiry/', '유통기한 지난 라면', guideByS('expiry').facts[0][0]],
    ['/guide/water-for-many/', '라면 2개·3개·4개 물 양', '2개 850~880ml, 3개 1,400ml'],
    ['/guide/best-selling/', '라면 판매 순위', '1위 신라면, 2위 짜파게티'],
    ['/ramen/names/', '라면 이름 모음', `라면 종류 ${RAMEN.length}가지`],
    ['/guide/combos/', '라면 꿀조합', '짜파구리부터 마크정식까지'],
    ['/guide/calories/', '라면 칼로리 비교', '신라면 500kcal, 짜파게티 610kcal'],
    ['/ramen/cvs/', '편의점 라면', 'GS25·CU·세븐일레븐·이마트24'],
  ].map(([h, t, d]) => `<a class="often-item" href="${h}"><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}</div>
<p class="sec-lead often-lead">이름이 같은 라면끼리 무엇이 다른지도 비교해 두었어요.</p>
${seriesLinks()}
</section>

<section class="sec" aria-labelledby="h-dogam">
${secHead('라면 도감', moreLink('/ramen/', `${RAMEN.length}가지 모두 보기`), 'h-dogam')}
<p class="sec-lead">최근에 나온 라면부터 보여 드려요. 마음에 드는 라면은 책갈피로 저장해 두세요.</p>
${ramenGrid(newest)}
</section>
</div>

<section class="band band-lab" aria-labelledby="h-lab">
<div class="wrap band-in">
<div class="band-text">
<p class="kicker">${WAVE}취향실험실</p>
<h2 id="h-lab">맵기 · 진하기 · 면 탄력,<br>내 입맛을 실험해 보세요</h2>
<p>모두의 기록으로 그린 맛 지도에서 라면 사이 거리를 보고, 두세 개를 나란히 비교하고, 라면 월드컵으로 최애를 가려요.</p>
<div class="band-links">
<a href="/lab/map/">${icon('i-map')}맛 지도</a><a href="/lab/compare/">${icon('i-swap')}라면 비교</a><a href="/lab/worldcup/">${icon('i-trophy')}라면 월드컵</a><a href="/lab/timer/">${icon('i-timer')}조리 타이머</a><a href="/lab/water/">${icon('i-drop')}물 양 계산기</a>
</div>
</div>
<a class="band-pic" href="/lab/">${img('lab-compare', '빨간 국물 라면과 맑은 국물 라면을 나란히 놓은 비교 사진')}</a>
</div>
</section>

<div class="wrap">
<section class="sec" aria-labelledby="h-club">
${secHead('커뮤니티', moreLink('/club/', '후루룩클럽 가기'), 'h-club')}
<div class="club-strip">
<a class="club-card" href="/recipes/">${img('club-recipe', '냄비에 끓인 라면에 치즈를 올리는 장면')}<span><b>레시피 자랑</b>사진으로 보는 남의 라면</span></a>
<a class="club-card" href="/club/events/">${img('club-tasting', '친구들이 둘러앉아 라면을 나눠 먹는 시식 모임')}<span><b>시식회·번개</b>같이 먹으면 더 맛있어요</span></a>
<a class="club-card" href="/club/board/?cat=poll">${img('club-vote', '라면 두 그릇 앞에 빨간 표와 노란 표가 놓인 취향 투표')}<span><b>취향 투표</b>꼬들면이냐 퍼진면이냐</span></a>
</div>
<div class="home-feed" data-home-feed><p class="muted loading">새 소식을 불러오는 중이에요</p></div>
</section>

<section class="sec" aria-labelledby="h-cook">
${secHead('라면 레시피', moreLink('/cook/', `${RECIPES.length}가지 모두 보기`), 'h-cook')}
<p class="sec-lead">계란 하나 더하는 법부터 크림 라면, 냉라면, 편의점 꿀조합까지. 재료와 도구도 함께 정리했어요.</p>
${recipeCards(['toomba-diy', 'kongnamul-ramen', 'buldak-corn-cheese', 'budae-ramen'].map((x) => RECIPES.find((r) => r.s === x)).filter(Boolean))}
<nav class="pill-links"><a class="pill" href="/cook/#c-soup">국물 라면</a><a class="pill" href="/cook/#c-cream">크림·치즈</a><a class="pill" href="/cook/#c-cold">차갑게</a><a class="pill" href="/cook/#c-cvs">편의점 꿀조합</a><a class="pill" href="/cook/pantry/">라면 재료 사전</a><a class="pill" href="/cook/gear/">라면 도구</a></nav>
</section>

<section class="sec" aria-labelledby="h-recipes">
${secHead('레시피 자랑', moreLink('/recipes/', '레시피 모두 보기'), 'h-recipes')}
<p class="sec-lead">회원들이 직접 끓여 올린 라면이에요. 따라 해 보고 후기를 남겨 주세요.</p>
<div class="rcp-grid rcp-grid-sm" data-recipe-strip data-q="sort=hot&amp;per=4" data-empty="아직 올라온 레시피가 없어요. 나만 아는 라면 조합이 있다면 사진으로 자랑해 주세요."><p class="muted loading">레시피를 불러오는 중이에요</p></div>
</section>

<section class="sec" aria-labelledby="h-new">
${secHead('신상 레이더', moreLink('/new/', '소식 모두 보기'), 'h-new')}
<ul class="news-list news-home">${NEWS.slice(0, 4).map(newsItem).join('')}</ul>
</section>

<section class="sec" aria-labelledby="h-world">
${secHead('세계 라면 지도', moreLink('/world/', '나라별로 보기'), 'h-world')}
<p class="sec-lead">일본 컵누들, 인도네시아 미고렝, 태국 똠얌, 싱가포르 락사까지. 해외 ${new Set(RAMEN.filter((r) => r.co !== 'kr').map((r) => r.co)).size}개 나라 라면 ${RAMEN.filter((r) => r.co !== 'kr').length}가지를 나라·맵기·맛으로 골라 보세요.</p>
<nav class="wjump" aria-label="나라별 라면">${WORLD.countries.filter((c) => c.code !== 'kr').map((c) => `<a class="pill" href="/world/${c.code}/">${esc(c.name)}</a>`).join('')}</nav>
${ramenGrid(['nissin-cup-noodle', 'indomie-mi-goreng', 'mama-tomyum-shrimp', 'prima-wholegrain-laksa'].map((x) => BY[x]).filter(Boolean), { from: '' })}
</section>

<section class="sec" aria-labelledby="h-mania">
${secHead('라면 매니아 코너', '', 'h-mania')}
<aside class="fact" data-fact hidden><p class="fact-k">${icon('i-help')}라면 한 줄 상식</p><p class="fact-q" data-fact-q></p><p class="fact-t" data-fact-t></p><p class="fact-foot"><a data-fact-a href="/lab/quiz/">더 알아보기</a><button type="button" class="link-btn" data-fact-next>다른 상식 보기</button></p></aside>
<script type="application/json" id="fact-data">${JSON.stringify(FACTS).replace(/</g, '\\u003c')}</script>
<div class="mania">${[
    ['/lab/heat/', 'i-flame', '맵기 사다리', '신라면의 몇 배일까? 스코빌 지수로 줄 세운 매운 라면'],
    ['/lab/pick/', 'i-dice', '오늘의 라면 뽑기', '고르기 어려운 날엔 조건만 정하고 뽑기에 맡겨요'],
    ['/lab/quiz/', 'i-help', '라면 퀴즈', '세계 첫 라면부터 나라별 라면 문화까지 10문제'],
    ['/story/words/', 'i-book', '라면 용어 사전', '유탕면, 조미유, 똠얌, 미 똠까지 낱말 풀이'],
    ['/story/places/', 'i-pin', '라면 성지 여행', '컵누들 뮤지엄과 구미라면축제 가는 길'],
    ['/me/#coll', 'i-map', '세계 라면 여권', '기록한 라면의 나라마다 도장을 모아요'],
    ['/lab/match/', 'i-heart', '나에게 맞는 라면 찾기', '질문 다섯 개로 입맛에 맞을 라면 세 가지'],
    ['/world/best/', 'i-trophy', '세계가 뽑은 라면 TOP 10', '라면 후기 5,000편 평론가의 역대 최고 라면'],
    ['/world/timeline/', 'i-clock', '세계 라면 연표', '1958년 치킨라멘부터 세계 곳곳의 첫 라면까지'],
    ['/lab/quest/', 'i-check', '라면 도전 과제', '세계 TOP 10 정복부터 라면 세계 일주까지 하나씩 채워요'],
    ['/lab/chosung/', 'i-search', '라면 초성 퀴즈', 'ㅅㄹㅁ은 신라면. 초성만 보고 이름 맞히기'],
    ['/story/eat/', 'i-bowl', '세계의 라면 먹는 법', '부숴 먹고, 비벼 먹고, 빵에 끼워 먹는 나라들'],
  ].map(([h, ic, t, d]) => `<a class="mania-tile" href="${h}"><span class="mania-ico">${icon(ic)}</span><b>${t}</b><span>${d}</span></a>`).join('')}</div>
</section>

${MAG_POSTS.length ? `<section class="sec" aria-labelledby="h-mag">
${secHead('오늘의 라면 읽을거리', moreLink('/magazine/', '매거진 모두 보기'), 'h-mag')}
<div class="sgrid sgrid-home">${magHomeCards(3)}</div>
</section>` : ''}
<section class="sec" aria-labelledby="h-tips">
${secHead('라면 꿀팁', moreLink('/tips/', `${TIP_COUNT}가지 모두 보기`), 'h-tips')}
${tipCatCards(['topping', 'cup', 'left'].map((id) => TIP_CATS.find((c) => c.id === id)))}
<div class="often often-3">${[
    ['/ramen/for/', '상황별 라면 추천', `해장, 야식, 캠핑 등 ${SITUATIONS.length}가지`],
    ['/stats/', '라면 통계', '한국 1인당 1년에 79개'],
    ['/files/', '라면 자료실', `물 양 표, 대진표 등 ${FILES.length}가지`],
  ].map(([h, t, d]) => `<a class="often-item" href="${h}"><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}</div>
</section>
<section class="sec" aria-labelledby="h-guide">
${secHead('라면 상식', moreLink('/guide/', '질문 모두 보기'), 'h-guide')}
<div class="sgrid sgrid-home">${guideCards(3)}</div>
${guideLinks()}
</section>
<section class="sec" aria-labelledby="h-story">
${secHead('라면 이야기', moreLink('/story/', '읽을거리 모두 보기'), 'h-story')}
<div class="sgrid sgrid-home">${storyHomeCards(3)}</div>
</section>

<section class="sec" aria-labelledby="h-shop">
${secHead('라면몰', moreLink('/shop/', '라면몰 가기'), 'h-shop')}
<p class="disclosure">${esc(DISCLOSURE)}</p>
<div class="shop-row">${shelf.items.slice(0, 5).map((s) => productCard(BY[s], 'home')).join('')}</div>
</section>

<section class="sec" aria-labelledby="h-promise">
${secHead(`${SITE_NAME}의 약속`, moreLink('/rank/rules/', '평가 기준 자세히'), 'h-promise')}
${promisesHTML()}
</section>
</div>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: ['면면 라면 도감', 'Myeonmyeon'], url: abs('/'), inLanguage: 'ko', description: `한국과 세계 라면 ${RAMEN.length}가지를 모은 라면 도감이자 라면 정보 사이트`, potentialAction: { '@type': 'SearchAction', target: abs('/ramen/?q={q}'), 'query-input': 'required name=q' } },
    { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, alternateName: 'Myeonmyeon', url: abs('/'), logo: abs('/assets/img/icon-512.png'), description: '라면 도감과 라면 상식, 회원 기록으로 매긴 라면 순위를 싣는 라면 정보 사이트', knowsAbout: ['라면', '컵라면', '인스턴트 라면', '라면 레시피', '스코빌 지수'] },
  ];
  return layout({ title: `${SITE_NAME} - 라면 순위와 라면 도감, 한국·세계 라면 ${RAMEN.length}가지`, description: `신라면, 불닭볶음면부터 편의점 라면, 해외 라면까지 ${RAMEN.length}가지를 모은 라면 도감. 먹어 본 사람들의 기록으로 매긴 라면 순위, 매운 라면 스코빌 순위, 라면 레시피를 한곳에서 봐요.`, path: '/', body, scripts: ['home.js'], jsonld, bodyClass: 'page-home' });
}

export const newsItem = (n) => `<li class="news-item"><p class="news-date">${esc(n.date.replace(/-/g, '.'))}</p><div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><p class="news-meta">${n.ramen.filter((s) => BY[s]).map((s) => `<a class="pill" href="/ramen/${s}/">${esc(BY[s].n)}</a>`).join('')}${n.url ? `<a class="news-src" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.src || '출처')} ${icon('i-ext')}</a>` : ''}</p></div></li>`;

// ---------- 라면몰 상품 카드 ----------
export function productCard(r, from, buyId = '') {
  if (!r) return '';
  const box = buyId && buyId.startsWith('box-');
  return `<article class="pcard" data-s="${r.s}">
<a class="pcard-img" href="/ramen/${r.s}/">${ramenImgSq(r)}${statusChip(r)}</a>
<div class="pcard-body">
<p class="rcard-maker">${esc(r.maker)}${r.f ? ` · ${formText(r)}` : ''}</p>
<h3><a href="/ramen/${r.s}/">${esc(r.n)}</a></h3>
<p class="rcard-stat" data-stat>기록 모으는 중</p>
${buyLink(buyId || r.s, from, box ? '묶음 상품 보기' : '쿠팡에서 보기', 'btn btn-buy btn-sm')}
</div>
</article>`;
}

// ---------- 라면 도감 ----------
const RETAILERS = ['gs25', 'cu', 'seven', 'emart24', 'emart', 'homeplus', 'lottemart'];
// 필터 칩: 값마다 버튼 하나 (숫자는 화면에서 채워요)
const fchip = (k, v, label) => `<button type="button" class="fchip" data-k="${k}" data-v="${esc(v)}" data-label="${esc(label)}" aria-pressed="false">${esc(label)}<span class="fchip-n"></span></button>`;
const fgroup = (id, title, chips) => `<div class="fgroup" role="group" aria-labelledby="fg-${id}"><p class="fgroup-h" id="fg-${id}">${title}</p><div class="fchips">${chips}</div></div>`;

export function dogamPage() {
  const cnt = (fn) => RAMEN.filter(fn).length;
  const KR = cnt((r) => r.co === 'kr');
  const ABROAD = RAMEN.length - KR;
  const nations = Object.values(COUNTRIES).filter((c) => c.code !== 'kr' && RAMEN.some((r) => r.co === c.code))
    .sort((a, b) => cnt((r) => r.co === b.code) - cnt((r) => r.co === a.code));
  const makerCos = (k) => [...new Set(RAMEN.filter((x) => x.m === k).map((x) => x.co))];
  const makerCo = (k) => makerCos(k)[0] || 'kr';
  const makers = Object.entries(MAKERS).filter(([k]) => RAMEN.some((r) => r.m === k));
  const opt = ([k, v]) => `<option value="${k}">${esc(v)}</option>`;
  const krMakers = makers.filter(([k]) => makerCo(k) === 'kr' && !RETAILERS.includes(k));
  const shopMakers = makers.filter(([k]) => RETAILERS.includes(k));
  const abroadMakers = makers.filter(([k]) => makerCo(k) !== 'kr').sort((a, b) => a[1].localeCompare(b[1], 'ko'));
  const body = `${pageBanner('banner-atlas', '라면 도감', `한국 라면 ${KR}가지와 해외 ${nations.length}개 나라 라면 ${ABROAD}가지를 모았어요. 나라·맵기·맛으로 골라 보고, 초성으로도 찾을 수 있어요.`, '달걀과 대파를 올린 매운 국물 라면', '면면도감')}
<div class="wrap" data-dogam>
<nav class="sub-tabs" aria-label="도감 둘러보기"><a href="/ramen/" aria-current="page">라면 도감</a><a href="/world/">세계 라면 지도</a><a href="/new/">신상 레이더</a></nav>
<p class="ai-note">라면 그림은 AI로 만든 조리 예시예요. 실제 제품과 다를 수 있어요.</p>
${groupTiles()}
<nav class="pill-links" aria-label="라면 모아 보기"><span class="pill-links-h">모아 보기</span><a class="pill" href="/ramen/for/">상황별 추천</a><a class="pill" href="/ramen/names/">라면 이름 모음</a>${Object.entries(TYPE_PAGES).map(([k, t]) => `<a class="pill" href="/ramen/type/${k}/">${esc(t.h)}</a>`).join('')}<a class="pill" href="/ramen/spicy/">매운 라면</a><a class="pill" href="/ramen/mild/">안 매운 라면</a><a class="pill" href="/ramen/cvs/">편의점 라면</a>${Object.entries(STYLE_PAGES).map(([c, t]) => `<a class="pill" href="/ramen/style/${c}/">${esc(t.h)}</a>`).join('')}${Object.entries(TASTE_PAGES).map(([id, t]) => `<a class="pill" href="/ramen/taste/${id}/">${esc(t.h)}</a>`).join('')}${Object.entries(NOODLE_PAGES).map(([k, t]) => `<a class="pill" href="/ramen/noodle/${k}/">${esc(t.h)}</a>`).join('')}${MAKER_PAGES.filter((m) => !RETAILERS.includes(m)).map((m) => `<a class="pill" href="/ramen/maker/${m}/">${esc(MAKERS[m].replace(/\(.*\)$/, ''))}</a>`).join('')}</nav>
<details class="dseries"><summary>시리즈별로 비교하기 <small>신라면·불닭·진라면 등 ${SERIES.length}개</small></summary>${seriesLinks()}</details>
<form class="filter-bar dfilter" data-filter role="search" onsubmit="return false">
<label class="search-box">${icon('i-search')}<input type="search" name="q" placeholder="라면 이름, 회사, 나라, 초성 (예: ㅈㅍㄱㅌ)" aria-label="라면 찾기" autocomplete="off"></label>
<div class="dfilter-top">
<button type="button" class="btn btn-line dfilter-toggle" data-ftoggle aria-expanded="false" aria-controls="fpanel">${icon('i-filter')}필터<b class="fbadge" data-fcount hidden></b></button>
<label class="sel"><span class="sr">정렬</span><select name="sort"><option value="name">가나다순</option><option value="new">최근 출시순</option><option value="n">기록 많은 순</option><option value="a">별점 높은 순</option><option value="saved">내가 저장한 라면</option></select></label>
</div>
<div class="factive" data-factive hidden></div>
<div class="fpanel" id="fpanel" data-fpanel>
${fgroup('co', '나라', fchip('co', 'kr', '한국') + fchip('co', 'xx', '해외 전체') + nations.map((c) => fchip('co', c.code, c.name)).join(''))}
${fgroup('hot', '맵기', Object.entries(HOTS).map(([k, v]) => fchip('hot', k, v)).join('') + fchip('hot', 'u', '미분류'))}
${fgroup('ta', '맛', TASTES.map((t) => fchip('ta', t.id, t.name)).join(''))}
${fgroup('c', '조리 방식', Object.entries(STYLES).map(([k, v]) => fchip('c', k, v)).join(''))}
${fgroup('f', '형태', Object.entries(FORMS).map(([k, v]) => fchip('f', k, v)).join(''))}
${fgroup('nd', '면', Object.entries(NOODLE_TYPES).filter(([k]) => k === 'oil' || RAMEN.some((r) => r.noodle === k)).map(([k, v]) => fchip('nd', k, v)).join(''))}
<div class="fgroup"><p class="fgroup-h">회사·판매</p><div class="fsel-row">
<label class="sel"><span class="sr">회사</span><select name="m"><option value="">회사 전체</option><optgroup label="한국 라면 회사">${krMakers.map(opt).join('')}</optgroup><optgroup label="편의점·마트 자체 라면">${shopMakers.map(opt).join('')}</optgroup><optgroup label="해외 라면 회사">${abroadMakers.map(([k, v]) => `<option value="${k}">${esc(v)} (${makerCos(k).map((c) => esc(COUNTRIES[c].name)).join('·')})</option>`).join('')}</optgroup></select></label>
<label class="sel"><span class="sr">판매</span><select name="st"><option value="">판매 상태 전체</option>${Object.entries(STATUS).filter(([k]) => RAMEN.some((r) => r.st === k)).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
</div></div>
</div>
</form>
<p class="filter-count" data-count aria-live="polite">${RAMEN.length}가지</p>
<div class="rgrid" data-list>${SORTED.map((r, i) => ramenCard(r, { eager: i < 4 })).join('')}</div>
<p class="more-wrap"><button type="button" class="btn btn-line" data-more hidden>더 보기</button></p>
<div class="empty" data-empty hidden><p>조건에 맞는 라면이 없어요.</p><p><button type="button" class="btn btn-sub" data-reset>조건 지우기</button> <button type="button" class="btn btn-line" data-report="">새 라면 제보하기</button></p></div>
<p class="note">맵기 표시(${icon('i-flame')})와 맛 분류는 이름과 제조사 설명을 보고 편집부가 나눈 거예요. 실제로 먹어 본 사람들이 느낀 맛은 라면 페이지의 맛 지도에서 볼 수 있어요.</p>
<p class="note">수록 기준: 한국 라면은 농심·오뚜기·삼양식품·팔도·하림·풀무원의 공식 홈페이지와 공식 쇼핑몰 제품 목록을 따랐어요. 편의점(GS25·CU·세븐일레븐·이마트24)과 대형마트(이마트·홈플러스·롯데마트)의 자체 라면과 단독 라면은 각 회사 상품 안내와 발표, 기사로 확인한 것만 실었어요. 해외 라면은 나라마다 시장을 이끄는 회사의 대표 제품과 오래 팔린 제품, 세계 라면 평가에서 이름난 제품을 골라 실었고, 나라 이야기는 <a href="/world/">세계 라면 지도</a>에 정리했어요(${esc(DOGAM_CHECKED)} 확인). 해외 라면은 국내 판매 여부와 값이 수입 사정에 따라 달라요. 같은 맛이라도 봉지·컵·큰컵은 맛과 양이 달라 따로 실었어요. 빠진 라면이 있으면 <button type="button" class="link-btn" data-report="">제보</button>해 주세요. <a href="/ramen/cvs/">편의점·마트 라면만 모아 보기</a></p>
</div>`;
  const jsonld = [crumbLd([['/', SITE_NAME], ['/ramen/', '라면 도감']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: `${SITE_NAME} 라면 도감`, numberOfItems: RAMEN.length, itemListElement: SORTED.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/ramen/${r.s}/`), name: r.n })) }];
  return layout({ title: `라면 도감 - 한국과 세계 라면 ${RAMEN.length}가지 | ${SITE_NAME}`, description: `신라면, 불닭볶음면, 짜파게티부터 닛신 컵누들, 인도미 미고렝, 마마 똠얌꿍까지 ${RAMEN.length}가지. 나라·맵기·맛·조리 방식으로 골라 보고 초성으로 찾아요.`, path: '/ramen/', body, scripts: ['dogam.js'], jsonld });
}

// ---------- 라면 한 개 ----------
function similar(r) {
  const same = RAMEN.filter((x) => x.s !== r.s && x.groups.some((g) => r.groups.includes(g)));
  same.sort((a, b) => (b.co === r.co) - (a.co === r.co) || (b.c === r.c) - (a.c === r.c) || (b.m === r.m) - (a.m === r.m) || Math.abs((a.hot ?? 1) - (r.hot ?? 1)) - Math.abs((b.hot ?? 1) - (r.hot ?? 1)) || collatorCmp(a, b));
  return same.slice(0, 4);
}
const collatorCmp = (a, b) => a.n.localeCompare(b.n, 'ko');
const NOODLES = { dry: '건면 (기름에 튀기지 않고 말린 면)', fresh: '생면', cooked: '숙면 (익혀서 살균 포장한 면)', rice: '쌀국수 면', glass: '당면' };

// ---------- 라면 페이지의 '한눈에 보기'와 '자주 묻는 질문' (검색·AI 답변용, 원고에 있는 사실로만 만들어요) ----------
const SHOPS = ['gs25', 'cu', 'seven', 'emart24', 'emart', 'homeplus', 'lottemart'];
const HOT_WORD = { 0: '순한 편', 1: '매콤한 편', 2: '아주 매운 편' };
const kindWord = (r) => [r.f ? FORMS[r.f] : '', r.c === 'etc' ? '' : `${STYLES[r.c]}`].filter(Boolean).join(' ');
const num = (n) => n.toLocaleString('ko-KR');
function ramenSummary(r) {
  const kind = kindWord(r);
  const lines = [];
  lines.push(r.y
    ? `${josa(r.n, '은', '는')} ${josa(r.maker, '이', '가')} ${yearText(r.y)}에 내놓은 ${kind ? `${kind} ` : ''}라면이에요.`
    : `${josa(r.n, '은', '는')} ${r.maker}의 ${kind ? `${kind} ` : ''}라면이에요.`);
  if (r.co !== 'kr') lines.push(`${r.coName} 라면이에요${r.on ? `(현지 이름 ${r.on})` : ''}.`);
  const taste = r.t.length ? `맛은 ${r.t.join('·')} 계열로 나눠 두었고` : '';
  const heat = r.hot != null ? `맵기는 편집부 분류로 ${HOT_WORD[r.hot]}이에요.` : '';
  if (taste && heat) lines.push(`${taste}, ${heat}`); else if (taste) lines.push(`${taste.replace(/고$/, '어요')}.`); else if (heat) lines.push(heat);
  if (r.shu) lines.push(`알려진 스코빌 지수는 ${num(r.shu.v)} SHU예요.`);
  if (r.noodle === 'dry') lines.push('면은 기름에 튀기지 않고 말린 건면이에요.');
  if (r.st === 'exclusive' && r.ch) lines.push(`${r.ch}에서만 파는 단독 상품이에요.`);
  if (r.st === 'limited') lines.push('한정판으로 나온 제품이에요.');
  if (r.st === 'off') lines.push('지금은 단종된 제품이에요.');
  return lines;
}
function cookAnswer(r) {
  if (COOK[r.s]) return COOK[r.s].how;
  if (!r.f || r.c === 'etc') return '';
  const cup = r.f === 'cup' || r.f === 'bigcup';
  if (cup && (r.c === 'fried' || r.c === 'jjajang')) return '끓는 물을 용기 안쪽 표시선까지 부어 면을 익힌 뒤 물을 따라 버리고 소스를 넣어 비벼요. 기다리는 시간은 용기에 적힌 조리법을 확인해 주세요.';
  if (cup) return '스프를 넣고 끓는 물을 용기 안쪽 표시선까지 부은 뒤 뚜껑을 덮어 기다려요. 기다리는 시간은 용기에 적힌 조리법을 확인해 주세요.';
  if (r.c === 'fried' || r.c === 'jjajang') return '물을 끓여 면을 삶은 뒤 물을 조금만 남기고 버리고, 소스를 넣어 비비거나 볶아요. 물 양과 남길 양은 봉지에 적힌 조리법을 따라 주세요.';
  if (r.c === 'bibim') return '면을 삶아 찬물에 여러 번 헹군 뒤 물기를 빼고 비빔장을 넣어 비벼요. 삶는 시간은 봉지에 적힌 조리법을 따라 주세요.';
  if (r.c === 'cold') return '면을 삶아 찬물에 여러 번 헹군 뒤 물기를 빼고, 제품에 따라 육수를 붓거나 비빔장을 넣어요. 삶는 시간은 봉지에 적힌 조리법을 따라 주세요.';
  return '물을 먼저 끓인 뒤 면과 스프를 넣고 봉지에 적힌 시간만큼 끓여요. 물 양과 시간은 제품마다 달라 봉지 뒷면 조리법을 확인해 주세요.';
}
const shinTimes = (r) => { const x = r.shu.v / BY['shin-ramyun'].shu.v; return x < 0.1 ? '' : Math.abs(x - 1) < 0.05 ? '신라면과 비슷해요. ' : `신라면(${num(BY['shin-ramyun'].shu.v)} SHU)의 ${x.toFixed(1)}배예요. `; };
function ramenFaq(r, sim) {
  const q = [];
  const shop = SHOPS.includes(r.m);
  q.push([`${josa(r.n, '은', '는')} 어느 회사 라면인가요?`, shop ? `${josa(r.maker, '이', '가')} 파는 자체 라면이에요.` : `${r.maker}${r.co !== 'kr' ? `(${r.coName})` : ''}에서 만든 라면이에요${r.on ? `(현지 이름 ${r.on})` : ''}.`]);
  if (r.y) q.push([`${josa(r.n, '은', '는')} 언제 나왔나요?`, `${yearText(r.y)}에 나왔어요.`]);
  if (!r.shu && r.co === 'kr' && r.hot != null) q.push([`${r.n} 맵기와 스코빌 지수는 어느 정도인가요?`, `${r.shuNote ? r.shuNote : '회사가 공개한 스코빌 지수를 찾지 못했어요.'} 편집부 분류로는 ${HOT_WORD[r.hot]}이에요. 숫자가 공개된 라면은 면면 맵기 사다리에서 비교할 수 있어요.`]);
  else if (r.shu || r.hot != null) q.push([r.shu ? `${r.n} 스코빌 지수는 얼마인가요?` : `${josa(r.n, '은', '는')} 얼마나 매운가요?`, `${r.shu ? `알려진 스코빌 지수는 ${num(r.shu.v)} SHU예요. ${r.s === 'shin-ramyun' ? '' : shinTimes(r)}` : ''}${r.hot != null ? `편집부 분류로는 ${HOT_WORD[r.hot]}이에요.` : ''} ${r.shu ? `자료: ${r.shu.src}. ` : ''}다른 라면과의 비교는 면면 맵기 사다리에서 볼 수 있어요.`.replace(/\s+/g, ' ').trim()]);
  const ca = cookAnswer(r);
  if (COOK[r.s]) q.push([`${r.n} 물 양과 끓이는 시간은 얼마인가요?`, `${/^끓는 물/.test(COOK[r.s].water) ? COOK[r.s].water.replace('끓는 물 ', '끓는 물은 ') : `물은 ${COOK[r.s].water}`}${COOK[r.s].time ? `, 시간은 ${COOK[r.s].time}` : ''}이에요. ${COOK[r.s].how}`.replace(/(초|ml|지)이에요/, '$1예요')]);
  else if (ca) q.push([`${r.n} 어떻게 끓이나요?`, ca]);
  const se = seriesOf(r.s);
  if (se) q.push([`${se.n} 종류는 몇 가지인가요?`, `면면 도감에는 ${r.n}${josa(r.n, '을', '를').slice(r.n.length)} 포함해 ${se.list.length}가지가 실려 있어요. ${se.list.filter((x) => x.s !== r.s).slice(0, 4).map((x) => x.n).join(', ')}${se.list.length > 5 ? ' 등' : ''}이 같은 식구예요.`]);
  if (r.st === 'exclusive' && r.ch) q.push([`${r.n} 어디서 살 수 있나요?`, `${r.ch}에서만 파는 단독 상품이에요. 한정판이나 행사 상품은 매장에 따라 없을 수 있어요.`]);
  else if (r.co !== 'kr') q.push([`${r.n} 한국에서도 살 수 있나요?`, `수입 사정에 따라 달라요. 수입 식품점이나 온라인몰에서 ${r.on ? `원래 이름(${r.on})이나 ` : ''}제품 이름으로 찾아보세요.`]);
  if (sim.length) q.push([`${josa(r.n, '과', '와')} 비슷한 라면은 뭐가 있나요?`, `${sim.slice(0, 3).map((x) => x.n).join(', ')} 같은 라면이 조리 방식과 맛 계열이 비슷해요.`]);
  return q;
}


export function ramenPage(r) {
  const g = r.groups[0];
  const path = `/ramen/${r.s}/`;
  const items = [['/', SITE_NAME], ['/ramen/', '라면 도감'], ...(g ? [[`/ramen/type/${g}/`, groupName(g)]] : []), [path, r.n]];
  const news = NEWS.filter((n) => n.ramen.includes(r.s));
  const facts = [
    r.co !== 'kr' ? ['나라', `<a href="/world/${r.co}/">${esc(r.coName)}</a>`] : null,
    r.on ? ['원래 이름', `<span lang="${r.co === 'jp' ? 'ja' : r.co === 'cn' || r.co === 'tw' || r.co === 'hk' ? 'zh' : 'en'}">${esc(r.on)}</span>`] : null,
    ['회사', `<a href="${makerHref(r.m)}">${esc(r.maker)}</a>`],
    ['형태', r.f ? FORMS[r.f] : '<span class="muted">확인 중</span>'],
    ['조리 방식', STYLES[r.c]],
    r.noodle && r.noodle !== 'unk' ? ['면', NOODLES[r.noodle] || ''] : null,
    ['맵기 분류', r.hot == null ? '<span class="muted">미분류</span>' : `${HOTS[r.hot]} <small class="muted">(편집부)</small>`],
    r.y ? ['출시', yearText(r.y)] : null,
    ['판매', `${STATUS[r.st]}${r.ch ? ` · ${esc(r.ch)}` : ''}`],
    r.shu ? ['스코빌 지수', `${r.shu.v.toLocaleString('ko-KR')} SHU <small class="muted">(${esc(r.shu.src)})</small>`] : null,
    COOK[r.s] ? ['물 양', `${esc(COOK[r.s].water)}${COOK[r.s].time ? ` · ${esc(COOK[r.s].time)}` : ''}`] : null,
    ['정보 고친 날', '<time datetime="%%MOD%%">%%MODKO%%</time>'],
  ].filter(Boolean);
  const sim = similar(r);
  const summary = ramenSummary(r);
  const cook = COOK[r.s];
  const serie = seriesOf(r.s);
  const faq = ramenFaq(r, sim);
  const body = `<div class="wrap">
${crumbs(items)}
<article class="rhead" data-ramen="${r.s}" data-name="${esc(r.n)}">
<div class="rhead-pic">${ramenHero(r)}</div>
<div class="rhead-text">
<p class="rhead-maker">${r.co !== 'kr' ? `<a class="rcard-co" href="/world/${r.co}/">${esc(r.coName)}</a>` : ''}<a href="${makerHref(r.m)}">${esc(r.maker)}</a>${r.f ? ` · ${formText(r)}` : ''} · ${styleText(r)}</p>
<h1>${esc(r.n)}</h1>
<p class="rcard-tags">${r.hot != null ? `<a class="chip-link" href="${r.hot === 0 ? '/ramen/mild/' : '/ramen/spicy/'}" aria-label="${r.hot === 0 ? '안 매운 라면 모아 보기' : '매운 라면 모아 보기'}">${hotChip(r)}</a>` : ''}${r.t.map((t) => (tasteHref(t) ? `<a class="pill pill-sm" href="${tasteHref(t)}">${esc(t)}</a>` : `<span class="pill pill-sm">${esc(t)}</span>`)).join('')}${NOODLE_PAGES[r.noodle] ? `<a class="pill pill-sm" href="/ramen/noodle/${r.noodle}/">${esc(NOODLE_PAGES[r.noodle].h.replace(' 라면', ''))}</a>` : ''}</p>
<p class="rhead-desc">${esc(r.d)}</p>
<div class="rhead-score" data-score><p class="muted">기록을 불러오는 중이에요</p></div>
<div class="rhead-actions">
<a class="btn btn-main btn-lg" rel="nofollow" href="/record/?r=${r.s}" data-rec-btn>${icon('i-plus')}한 그릇 기록</a>
<button type="button" class="btn btn-line" data-mark="tried" aria-pressed="false">${icon('i-check')}먹어 봤어요 <span data-mc="tried"></span></button>
<button type="button" class="btn btn-line" data-mark="want" aria-pressed="false">${icon('i-heart')}먹고 싶어요 <span data-mc="want"></span></button>
<button type="button" class="icon-btn icon-btn-line" data-save="${r.s}" aria-pressed="false" aria-label="저장">${icon('i-bookmark')}</button>
<button type="button" class="icon-btn icon-btn-line" data-share aria-label="공유">${icon('i-share')}</button>
</div>
<p class="rhead-buy">${buyLink(r.s, 'ramen-top', `쿠팡에서 ${r.n} 보기`, 'btn btn-buy')}${BOX_OK(r) ? buyLink(`box-${r.s}`, 'ramen-box', r.f === 'bag' ? '멀티팩 보기' : '박스로 보기', 'btn btn-line btn-box') : ''}<span class="small muted">쿠팡 파트너스 링크예요. 여기서 사면 ${SITE_NAME}이 수수료를 받아요.</span></p>
</div>
</article>

<div class="rbody">
<div class="rmain">
<section class="sec rsum" aria-labelledby="h-sum">
${secHead(`${r.n} 한눈에 보기`, '', 'h-sum')}
<p class="rsum-text">${esc(summary.join(' '))}</p>
${r.shuNote ? `<p class="rsum-text">${esc(r.shuNote)}</p>` : ''}
<nav class="pill-links" aria-label="더 알아보기">${serie ? `<a class="pill" href="${seriesHref(serie)}">${esc(serie.short)} 종류 ${serie.list.length}가지 비교</a>` : ''}${r.co === 'kr' && r.hot != null ? '<a class="pill" href="/lab/heat/">라면 스코빌 지수 순위</a>' : ''}${r.f === 'bag' && (r.c === 'soup' || r.c === 'udon' || r.c === 'jjamppong') ? '<a class="pill" href="/guide/water-for-many/">2개·3개 끓일 때 물 양</a>' : ''}${r.f === 'cup' || r.f === 'bigcup' ? '<a class="pill" href="/guide/cup-microwave/">컵라면 전자레인지</a>' : ''}${r.f === 'bag' && r.c === 'soup' ? '<a class="pill" href="/guide/egg-timing/">계란 넣는 시간</a>' : ''}${['bibim', 'fried', 'jjajang', 'cold'].includes(r.c) ? '<a class="pill" href="/tips/dry/">비빔·볶음·짜장 꿀팁</a>' : ''}${r.f === 'cup' || r.f === 'bigcup' ? '<a class="pill" href="/tips/cup/">컵라면 꿀팁</a>' : ''}${r.hot === 2 ? '<a class="pill" href="/guide/spicy-relief/">매운맛 없애는 법</a>' : ''}<a class="pill" href="/guide/expiry/">유통기한 지난 라면</a></nav>
</section>
${cook ? `<section class="sec" aria-labelledby="h-cook">
${secHead(`${r.n} 끓이는 법`, moreLink('/guide/water-time/', '라면 물 양 총정리'), 'h-cook')}
<div class="cook-box">
<dl class="cook-facts"><div><dt>물</dt><dd>${esc(cook.water)}</dd></div>${cook.time ? `<div><dt>시간</dt><dd>${esc(cook.time)}</dd></div>` : ''}</dl>
<p>${esc(cook.how)}</p>
<p class="small muted">제조사 조리법 기준(<a href="${esc(cook.src.u)}" target="_blank" rel="noopener">${esc(cook.src.t)}</a>). 손에 든 포장의 조리법이 다르면 포장을 따라 주세요. <a href="/guide/how-to-cook/">라면 맛있게 끓이는 법</a></p>
</div>
</section>` : ''}
<section class="sec" aria-labelledby="h-taste">
${secHead('맛 지도', `<a class="more-link" rel="nofollow" href="/lab/compare/?r=${r.s}">다른 라면과 비교${icon('i-chev')}</a>`, 'h-taste')}
<p class="sec-lead">먹어 본 사람들이 여덟 칸에 남긴 점수의 평균이에요. 칸마다 적은 사람 수가 달라요.</p>
<div class="taste" data-taste><p class="muted">불러오는 중이에요</p></div>
</section>

<section class="sec" aria-labelledby="h-how">
${secHead('이렇게 먹었어요', '', 'h-how')}
<div class="how" data-how><p class="muted">불러오는 중이에요</p></div>
</section>

${recipesForRamen(r.s).length ? `<section class="sec" id="cook" aria-labelledby="h-cookr">
${secHead(`${josa(r.n, '으로', '로')} 만드는 면면 레시피`, moreLink('/cook/', '라면 레시피 모두'), 'h-cookr')}
${recipeCards(recipesForRamen(r.s).slice(0, 3))}
</section>` : ''}

<section class="sec" id="recipes" aria-labelledby="h-recipes">
${secHead('이 라면으로 만든 레시피', `<a class="more-link" rel="nofollow" href="/recipes/?ramen=${r.s}">모두 보기${icon('i-chev')}</a>`, 'h-recipes')}
<div class="rcp-grid rcp-grid-sm rcp-grid-2" data-recipe-strip data-q="ramen=${r.s}&amp;sort=hot&amp;per=4" data-ramen="${r.s}" data-empty="이 라면으로 만든 레시피가 아직 없어요. 나만의 방법이 있다면 처음으로 올려 주세요."><p class="muted">불러오는 중이에요</p></div>
</section>

<section class="sec" id="bowls" aria-labelledby="h-bowls">
${secHead('한 그릇 기록', '', 'h-bowls')}
<div data-bowls><p class="muted">불러오는 중이에요</p></div>
</section>

<section class="sec" aria-labelledby="h-posts" data-posts-sec hidden>
${secHead('후루룩클럽 이야기', `<a class="more-link" rel="nofollow" href="/club/write/?ramen=${r.s}">이 라면으로 글쓰기${icon('i-chev')}</a>`, 'h-posts')}
<ul class="post-list" data-posts></ul>
</section>

<section class="sec faq" aria-labelledby="h-faq">
${secHead(`${r.n} 자주 묻는 질문`, '', 'h-faq')}
${faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a).replace('면면 맵기 사다리', '<a href="/lab/heat/">면면 맵기 사다리</a>')}</p></div>`).join('')}
<p class="small muted">${cook ? '' : '끓이는 법은 조리 방식에 따른 일반적인 방법이에요. '}정보는 제조사 발표와 포장·판매처 표기로 확인한 것만 적었어요. 더 궁금한 건 <a href="/guide/">라면 상식</a>에서 찾아보세요.</p>
</section>
</div>

<aside class="rside">
<section class="side-box" aria-labelledby="h-facts">
<h2 id="h-facts" class="side-title">기본 정보</h2>
<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<button type="button" class="link-btn small" data-report="${r.s}">${icon('i-flag')}정보가 틀렸나요?</button>
</section>
<section class="side-box buy-box" aria-labelledby="h-buy">
<h2 id="h-buy" class="side-title">사러 가기</h2>
<p class="disclosure">${esc(DISCLOSURE)}</p>
${buyLink(r.s, 'ramen', `쿠팡에서 ${r.n} 보기`, 'btn btn-buy btn-block')}
<p class="small muted">가격과 구성은 쿠팡에서 확인해 주세요. ${SITE_NAME}는 가격을 적지 않아요.</p>
</section>
${news.length ? `<section class="side-box"><h2 class="side-title">관련 소식</h2><ul class="news-mini">${news.map((n) => `<li><span>${esc(n.date.replace(/-/g, '.'))}</span><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a></li>`).join('')}</ul></section>` : ''}
</aside>
</div>

<section class="sec" aria-labelledby="h-sim">
${secHead(g ? `${josa(groupName(g), '과', '와')} 비슷한 라면` : '비슷한 라면', (g ? moreLink(`/ramen/type/${g}/`, `${groupName(g)} 모두`) : moreLink('/ramen/', '라면 도감')), 'h-sim')}
${ramenGrid(sim)}
</section>
</div>`;
  // 값·후기 없는 Product 표시는 구글이 '오류'로 잡아서, 라면을 설명하는 페이지(WebPage)로 표시해요
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'WebPage', name: `${r.n} - ${r.maker}`, url: abs(path), description: r.d, inLanguage: 'ko',
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('/') },
    primaryImageOfPage: { '@type': 'ImageObject', url: abs(r.pic && r.pic.detail ? picSrc(r, 'square') : r.pic ? picSrc(r) : `/assets/img/${r.img}.webp`), caption: r.pic && r.pic.kind === 'ai' ? `${r.n} AI 조리 예시 그림` : `${r.n} 그림` },
    about: { '@type': 'Thing', name: r.n, alternateName: r.k.filter((k) => k !== r.n).slice(0, 4), description: `${r.maker}의 ${STYLES[r.c]} 라면${r.y ? ` (${yearText(r.y)} 출시)` : ''}` },
    abstract: summary.join(' '), dateModified: '%%MOD%%',
    publisher: { '@type': 'Organization', name: SITE_NAME, url: abs('/') },
  }, {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }];
  const kw = r.c === 'etc' ? '라면' : `${STYLES[r.c].split('·')[0]}라면`;
  const descTail = sim.length ? `${sim.slice(0, 2).map((x) => x.n).join(', ')} 등 비슷한 라면과 끓이는 법도 함께 봐요.` : '끓이는 법과 비슷한 라면도 함께 봐요.';
  const descFacts = [r.f ? `${FORMS[r.f]}라면` : '', r.hot != null ? `맵기는 ${HOTS[r.hot]}${r.shu ? `(${num(r.shu.v)} SHU)` : ''}` : '', cook ? `물 ${cook.water.replace('끓는 물 ', '')}${cook.time ? ` ${cook.time}` : ''}` : ''].filter(Boolean).join(', ');
  const descHead = `${r.maker} ${r.n}${r.y && !r.d.includes(String(r.y).slice(0, 4)) ? `(${yearText(r.y)} 출시)` : ''}: ${r.d}${descFacts ? ` ${descFacts}.` : ''}`.replace(/\s+/g, ' ');
  const desc = descHead.length + descTail.length < 158 ? `${descHead} ${descTail}` : descHead.length + 14 < 158 ? `${descHead} 끓이는 법도 함께 봐요.` : descHead.slice(0, 157);
  const title = [...(r.shu ? [`${r.n} 스코빌 지수 ${num(r.shu.v)}, 맵기와 끓이는 법`, `${r.n} - 스코빌 ${num(r.shu.v)}, 맵기`] : cook && /ml/.test(cook.water) ? [`${r.n} 물 양과 끓이는 법, 맵기`] : []), `${r.n} - ${r.maker} ${kw} 정보와 맵기, 끓이는 법`, `${r.n} - ${kw} 맵기와 끓이는 법`, `${r.n} - ${r.maker} ${kw}`, r.n]
    .find((t) => t.length <= 38) || r.n;
  return layout({ title: `${title} | ${SITE_NAME}`, description: desc, path, body, scripts: ['ramen.js'], jsonld, ogType: 'product', ogImage: r.pic && r.pic.detail ? picSrc(r, 'square') : '', ogSize: r.pic && r.pic.detail ? [1200, 1200] : null });
}

// ---------- 한 그릇 기록 ----------
export function recordPage() {
  const body = `<div class="wrap wrap-narrow">
<section class="rec-head">
${img('record-notebook', '라면 한 그릇 옆에 펼쳐 둔 수첩', 'rec-pic', true)}
<div><p class="kicker">${WAVE}한 그릇 기록</p><h1>오늘 먹은 라면을 남겨요</h1><p>별점과 ‘또 먹을래요’만 고르면 30초면 끝나요. 맛 지도와 조리법은 아는 만큼만 채워 주세요.</p></div>
</section>
<div data-record><p class="muted">불러오는 중이에요</p></div>
</div>`;
  return layout({ title: `한 그릇 기록 | ${SITE_NAME}`, description: '먹은 라면의 별점, 맛 지도, 끓인 방법을 기록해 내 라면 도감을 채워요.', path: '/record/', body, scripts: ['record.js'], noindex: true });
}

// ---------- 랭킹 ----------
export const RANK_TABS = [
  ['total', '종합'], ['group', '종류별'], ['rising', '급상승'], ['new', '신상'], ['axis', '맛 기준'], ['mania', '매니아 픽'], ['again', '또 먹을래요'],
];
const RANK_FAQ = [
  ['맛있는 라면 순위는 어떻게 정하나요?', `면면은 먹어 본 회원이 남긴 별점을 기록 수에 맞춰 보정해 계산해요. 기록이 ${RANK_RULE.minN}개 넘게 모인 라면부터 순위에 올라요. 광고비와 쇼핑 수수료는 계산에 들어가지 않아요.`],
  ['한국에서 가장 많이 팔리는 라면은 무엇인가요?', '신라면이에요. 2025년 소매 매출 점유율이 16.4%로 1위이고 짜파게티 8.9%, 진라면 7.8%, 불닭볶음면 7.4%가 뒤를 이어요(농식품부·aT 조사).'],
  ['짜장라면이나 짬뽕라면 순위도 있나요?', '종류별 탭에서 국물면, 비빔면, 짜장면, 볶음면, 컵라면, 봉지라면 순위를 따로 볼 수 있어요. 짬뽕 라면은 국물면에 들어 있어요.'],
  ['순위는 얼마나 자주 바뀌나요?', '새 기록이 들어오면 다시 계산하고, 주가 시작될 때의 순위와 견줘 오르내림을 보여 드려요.'],
];
export function rankPage() {
  const body = `<div class="wrap">
<section class="page-head">
<p class="kicker">${WAVE}라면 랭킹</p>
<h1>먹어 본 사람들이 매긴 라면 순위</h1>
<p>별점을 그대로 평균 내지 않고, 기록이 적은 라면이 우연히 위로 뛰지 않게 보정해서 매일 다시 계산해요. <a href="/rank/rules/">평가 기준 보기</a></p>
</section>
<div class="rank" data-rank>
<div class="tabs" role="tablist" aria-label="랭킹 종류">${RANK_TABS.map(([k, l], i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-type="${k}">${l}</button>`).join('')}<a class="tab-link" href="/club/people/">회원 랭킹</a></div>
<div class="chips" data-sub hidden></div>
<p class="rank-desc" data-desc></p>
<div data-list><p class="muted">불러오는 중이에요</p></div>
</div>
<section class="sec" aria-labelledby="h-rk1">
${secHead('라면 순위, 무엇을 보고 싶으세요?', '', 'h-rk1')}
<p>라면 순위는 재는 방법에 따라 답이 달라요. 이 페이지는 <b>먹어 본 사람의 평가</b>로 매긴 순위이고, 가게에서 많이 팔린 순위나 매운 순위는 따로 정리해 두었어요.</p>
<ul class="list">
<li><b>많이 팔린 라면</b> <a href="/guide/best-selling/">라면 판매 순위</a>. 2025년 소매 매출 1위는 신라면, 그다음은 짜파게티, 진라면, 불닭볶음면이에요.</li>
<li><b>매운 라면</b> <a href="/lab/heat/">라면 스코빌 지수 순위</a>. 회사가 밝힌 숫자로 줄을 세웠어요.</li>
<li><b>해외 평론가가 고른 라면</b> <a href="/world/best/">세계가 뽑은 라면 TOP 10</a>. 해마다 바뀌는 목록을 모았어요.</li>
<li><b>종류별로 고르기</b> <a href="/ramen/type/soup/">국물 라면</a>, <a href="/ramen/type/jjajang/">짜장라면</a>, <a href="/ramen/style/jjamppong/">짬뽕 라면</a>, <a href="/ramen/type/cup/">컵라면</a>, <a href="/ramen/noodle/dry/">건면 라면</a>, <a href="/ramen/cvs/">편의점 라면</a>, <a href="/ramen/mild/">안 매운 라면</a></li>
</ul>
</section>
<section class="sec faq" aria-labelledby="h-rkq">
${secHead('라면 순위 자주 묻는 질문', moreLink('/rank/rules/', '계산 기준'), 'h-rkq')}
${RANK_FAQ.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
</section>
</div>`;
  return layout({ title: `라면 순위 - 먹어 본 사람들이 매긴 라면 랭킹 | ${SITE_NAME}`, description: '먹어 본 사람들의 한 그릇 기록으로 매긴 라면 랭킹. 종합, 국물면·비빔면·짜장면·볶음면·컵라면 종류별, 급상승, 신상, 맵기 기준, 매니아 픽 순위.', path: '/rank/', body, scripts: ['rank.js'], jsonld: [crumbLd([['/', SITE_NAME], ['/rank/', '라면 순위']]), faqLd(RANK_FAQ)] });
}

export function rankRulesPage() {
  const R = RANK_RULE;
  const body = `<div class="wrap wrap-narrow prose">
${crumbs([['/', SITE_NAME], ['/rank/', '랭킹'], ['/rank/rules/', '평가 기준']])}
<h1>${SITE_NAME} 랭킹은 이렇게 계산해요</h1>
<p class="lead">순위를 정하는 식을 모두 공개해요. 운영자가 손으로 순위를 올리거나 내리지 않고, 광고비와 쇼핑 수수료는 계산에 들어가지 않아요.</p>

<h2>1. 누구의 기록을 세나요</h2>
<ul class="list">
<li>회원이 남긴 ‘한 그릇 기록’만 세요. 별점만 누르는 건 따로 없고, 기록을 남겨야 순위에 들어가요.</li>
<li>한 사람이 라면 하나에 남길 수 있는 기록은 하나예요. 다시 먹고 고치면 가장 새 기록으로 바뀌어요.</li>
<li>제조사나 판매처에서 제품을 받아 남긴 기록은 랭킹에서 빼요. 기록할 때 ‘제품을 받았어요’를 고르면 기록에 표시가 붙어요.</li>
<li>신고가 쌓여 가려진 기록은 빼요.</li>
</ul>

<h2>2. 기록마다 무게가 달라요</h2>
<p>짧은 시간에 만든 계정으로 순위를 흔들지 못하게, 기록 하나하나에 무게를 곱해요.</p>
<table class="tbl">
<thead><tr><th>조건</th><th>무게</th></tr></thead>
<tbody>
<tr><td>가입하고 7일 안에 남긴 기록</td><td>× 0.5</td></tr>
<tr><td>사진이나 바코드로 먹은 걸 확인한 기록 (준비 중)</td><td>× 1.1 / × 1.2</td></tr>
<tr><td>마지막으로 고친 지 12개월이 지난 기록</td><td>× 0.7</td></tr>
<tr><td>그 밖의 기록</td><td>× 1</td></tr>
</tbody>
</table>

<h2>3. 종합 점수</h2>
<p>기록이 두세 개뿐인 라면이 별 다섯 개로 1등이 되는 일을 막으려고 ‘베이지안 평균’을 써요. 기록이 적을수록 전체 평균 쪽으로 당겨지고, 기록이 쌓일수록 그 라면 자체의 평균에 가까워져요.</p>
<p class="formula">점수 = <i>n</i> ÷ (<i>n</i> + ${R.m}) × <i>R</i> + ${R.m} ÷ (<i>n</i> + ${R.m}) × <i>C</i></p>
<ul class="list">
<li><i>R</i>: 그 라면의 무게를 곱한 평균 별점</li>
<li><i>n</i>: 그 라면 기록들의 무게 합</li>
<li><i>C</i>: 모든 라면 기록의 무게를 곱한 평균 별점</li>
<li>${R.m}: 기준 기록 수. 처음에는 이 값으로 시작하고, 기록이 많이 쌓이면 다시 정해 이 페이지에 알려요.</li>
</ul>
<p>기록이 <b>${R.minN}개</b> 이상 모인 라면부터 순위에 올라요. 그 전에는 ‘기록 모으는 중’ 목록에 보여 드려요.</p>

<h2>4. 랭킹 종류</h2>
<table class="tbl">
<thead><tr><th>랭킹</th><th>기준</th></tr></thead>
<tbody>
<tr><td>종합</td><td>위 점수 순서. 기록 ${R.minN}개 이상. 주가 시작될 때의 순위와 비교해 오르내림을 표시해요.</td></tr>
<tr><td>종류별</td><td>국물면, 비빔면, 짜장면, 볶음면, 컵라면, 봉지라면 안에서 같은 점수 순서</td></tr>
<tr><td>급상승</td><td>최근 ${R.risingDays}일 기록 수 ÷ 그 전 ${R.risingDays}일 기록 수(적어도 ${R.risingFloor}개로 계산). 최근 기록 ${R.risingMinRecent}개 이상</td></tr>
<tr><td>신상</td><td>출시한 지 ${R.newMonths}개월 안의 라면. 기록 ${R.newMinN}개 이상</td></tr>
<tr><td>맛 기준</td><td>맵기, 진하기처럼 한 칸의 평균. 그 칸을 적은 기록 ${R.axisMinN}개 이상</td></tr>
<tr><td>매니아 픽</td><td>기록을 ${R.maniaBowls}개 넘게 남긴 회원들의 기록만 모은 점수 (기준 기록 수 ${R.maniaM}, 기록 ${R.maniaMinN}개 이상)</td></tr>
<tr><td>또 먹을래요</td><td>‘또 먹을래요’를 고른 비율. 이 칸에 답한 기록 ${R.againMinN}개 이상</td></tr>
</tbody>
</table>

<h2>5. 맛 지도 여덟 칸</h2>
<p>모든 라면을 같은 여덟 칸으로 기록해요. 칸마다 1점부터 5점까지 고르고, 모르는 칸은 비워 둬요.</p>
<table class="tbl">
<thead><tr><th>칸</th><th>1점</th><th>5점</th></tr></thead>
<tbody>${AXES.map((a) => `<tr><td>${a.name}</td><td>${a.lo}</td><td>${a.hi}</td></tr>`).join('')}</tbody>
</table>
<p>라면 카드의 맵기 표시(순한 편, 매콤, 아주 매운 편)는 이름과 제조사 설명을 보고 편집부가 나눈 거예요. 실제로 먹은 사람들의 맵기는 맛 지도에서 따로 보여 드려요. 스코빌 지수는 제조사나 판매처가 밝힌 값만 적어요.</p>

<h2>6. 기록과 저장</h2>
<p>순위는 1분마다 새로 계산하고, 주가 시작될 때와 달마다 마지막 순위를 따로 저장해 둬요. 라면몰의 ‘이달의 랭킹’ 진열대는 지난달 마지막 순위를 그대로 써요.</p>

<h2>7. 이상한 기록을 발견했다면</h2>
<p>같은 사람이 여러 계정으로 기록하는 것 같거나, 광고성 기록이 보이면 기록 옆의 ‘신고’를 눌러 주세요. 서로 다른 회원 다섯 명이 신고하면 일단 가리고 운영자가 확인해요.</p>
<p><a class="btn btn-main" href="/rank/">랭킹 보러 가기</a></p>
</div>`;
  return layout({ title: `평가 기준 - 라면 랭킹 계산법 | ${SITE_NAME}`, description: `${SITE_NAME} 라면 랭킹의 계산식과 기준을 모두 공개해요. 베이지안 평균, 기록 무게, 랭킹 종류, 맛 지도 여덟 칸까지, 순위가 어떻게 나오는지 그대로 볼 수 있어요.`, path: '/rank/rules/', body, jsonld: crumbLd([['/', SITE_NAME], ['/rank/', '랭킹'], ['/rank/rules/', '평가 기준']]) });
}

// ---------- 신상 레이더 ----------
export function newPage() {
  const recent = NEWEST.filter((r) => releaseKey(r) >= 202501).slice(0, 12);
  const body = `<div class="wrap">
<section class="page-head">
<p class="kicker">${WAVE}신상 레이더</p>
<h1>새로 나온 라면 소식</h1>
<p>제조사 발표와 기사로 확인한 신제품, 한정판, 편의점 단독 라면 소식을 모아요. 소식마다 출처를 함께 적어요.</p>
</section>
<div class="two-col">
<section aria-labelledby="h-news">
<h2 id="h-news" class="h2">소식</h2>
<ul class="news-list">${NEWS.map(newsItem).join('')}</ul>
</section>
<aside class="side-box tip-box">
<h2 class="side-title">새 라면을 봤나요?</h2>
<p>편의점이나 마트에서 처음 보는 라면을 만났다면 알려 주세요. 확인한 뒤 도감에 넣고, 제보가 반영되면 점수 10점을 드려요.</p>
<button type="button" class="btn btn-main btn-block" data-report="" data-kind="newramen">${icon('i-new')}새 라면 제보하기</button>
<p class="small muted">후루룩클럽 자유 게시판의 ‘신상 제보’ 말머리로 사진과 함께 올려도 돼요.</p>
</aside>
</div>
<section class="sec" aria-labelledby="h-recent">
${secHead('2025년 이후 나온 라면', moreLink('/rank/?type=new', '신상 랭킹'), 'h-recent')}
${ramenGrid(recent)}
</section>
</div>`;
  return layout({ title: `신상 라면 레이더 - 새로 나온 라면 소식 | ${SITE_NAME}`, description: `${recent.slice(0, 4).map((r) => r.n).join(', ')} 등 새로 나온 라면과 한정판, 편의점 단독 라면 소식을 날짜와 출처를 적어 모았어요. 신제품이 나올 때마다 더해요.`, path: '/new/', body, jsonld: [crumbLd([['/', SITE_NAME], ['/new/', '신상 라면']]), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '신상 라면 레이더', url: abs('/new/'), inLanguage: 'ko', dateModified: '%%MOD%%', mainEntity: { '@type': 'ItemList', itemListElement: recent.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/ramen/${r.s}/`), name: r.n })) } }] });
}

// ---------- 라면몰 ----------
export function shopPage() {
  const shelf = (s) => {
    if (s.until && s.until < today) return '';
    let list = [];
    if (s.items) list = s.items.map((x) => BY[x]).filter(Boolean);
    else if (s.auto === 'hot') list = RAMEN.filter((r) => r.hot === 2);
    const card = (r) => (s.buy === 'box' && BOX_OK(r) ? productCard(r, `shop-${s.id}`, `box-${r.s}`) : productCard(r, `shop-${s.id}`));
    return `<section class="sec shelf" aria-labelledby="sh-${s.id}" ${s.auto === 'rank' ? 'data-shelf-rank' : ''}>
${secHead(s.title, '', `sh-${s.id}`)}
<p class="sec-lead">${esc(s.desc)}</p>
<div class="shop-row" ${s.auto === 'rank' ? 'data-shelf-list' : ''}>${s.auto === 'rank' ? '<p class="muted">랭킹을 불러오는 중이에요</p>' : list.map(card).join('')}</div>
${(s.gear || []).length ? `<div class="icard-row shelf-gear">${s.gear.map((id) => itemCard('g', id, `shop-${s.id}`, true)).join('')}</div>` : ''}
</section>`;
  };
  const body = `<div class="wrap">
<section class="page-head shop-head">
<p class="kicker">${WAVE}라면몰</p>
<h1><span class="ad-h1">[광고]</span> 먹어 보고 고른 라면, 바로 담아 가세요</h1>
<p>진열 순서는 ${SITE_NAME} 랭킹과 편집부 분류를 따라요. 돈을 받고 앞에 놓는 자리는 없어요.</p>
<p class="ai-note">상품 그림은 AI로 만든 조리 예시예요.</p>
</section>
${SHOP.shelves.map(shelf).join('\n')}
<section class="sec shelf" aria-labelledby="sh-pantry">
${secHead('라면에 넣는 재료', moreLink('/cook/pantry/', '재료 사전'), 'sh-pantry')}
<p class="sec-lead">면면 레시피에 자주 쓰는 재료예요. 버튼을 누르면 쿠팡 검색 결과로 가요.</p>
<div class="icard-row">${SHOP_PANTRY.map((id) => itemCard('p', id, 'shop-pantry', true)).join('')}</div>
</section>
<section class="sec shelf" aria-labelledby="sh-gear">
${secHead('라면 도구', moreLink('/cook/gear/', '도구 고르는 법'), 'sh-gear')}
<p class="sec-lead">라면을 끓이고 담는 데 쓰는 냄비, 그릇, 수저, 캠핑 도구예요.</p>
<div class="icard-row">${SHOP_GEAR.map((id) => itemCard('g', id, 'shop-gear', true)).join('')}</div>
</section>
<section class="sec" aria-labelledby="h-allshop">
${secHead('종류별로 모두 보기', '', 'h-allshop')}
${GROUPS.map((g) => `<details class="shop-group"><summary>${img(g.img, '')}<b>${g.name}</b><span class="muted">${RAMEN.filter((r) => r.groups.includes(g.id)).length}가지</span></summary><div class="shop-row">${RAMEN.filter((r) => r.groups.includes(g.id)).map((r) => productCard(r, `shop-${g.id}`)).join('')}</div></details>`).join('')}
</section>
<p class="note">상품 그림은 조리 방식을 보여 주는 예시예요. 실제 상품 사진과 가격, 구성은 쿠팡 상품 페이지에서 확인해 주세요. 재료와 도구 버튼은 특정 상품이 아니라 쿠팡 검색 결과로 이동해요.</p>
</div>`;
  return layout({ title: `[광고] 라면몰 - 랭킹으로 고른 라면 | ${SITE_NAME}`, description: '면면 랭킹과 편집부 분류로 진열한 라면몰. 이달의 랭킹, 맵기 도전, 비빔면, 짜장라면, 컵라면, 라면에 넣는 재료와 라면 도구.', path: '/shop/', body, scripts: ['shop.js'] });
}

export { groupName };
