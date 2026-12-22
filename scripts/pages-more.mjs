// 페이지: 취향실험실, 후루룩클럽, 내 도감, 소개·약관·문의, 운영 관리, 404
import { esc, cfg, SITE_NAME, OPERATOR, RAMEN, layout, icon, WAVE, img, pageBanner, crumbs, crumbLd, secHead, moreLink, today, readJSON, COUNTRIES, hotChip, abs } from './lib.mjs';
import { HOTS, STYLES } from '../server/catalog-data.js';
import { labText, faqLd, heatAnswer, heatFaq } from './lab-text.mjs';
import { promisesHTML } from './pages-main.mjs';
import { LEVELS, RULES, BADGES, levelOf, glyph, emblemSVG, badgeSVG } from '../server/growth-data.js';
import { POST_CATS } from '../server/util.js';

// ---------- 취향실험실 ----------
const LAB = [
  ['map', '맛 지도', '맵기와 진하기처럼 두 칸을 골라 라면들이 어디쯤 있는지 지도로 봐요.', 'lab-heat', '맵기가 다른 국물 세 숟가락', 'i-map'],
  ['compare', '라면 비교', '두세 개를 나란히 놓고 맛 지도와 기본 정보를 비교해요.', 'lab-compare', '빨간 국물과 맑은 국물 라면 비교', 'i-swap'],
  ['worldcup', '라면 월드컵', '둘 중 하나를 고르다 보면 나의 최애 라면이 남아요.', 'club-vote', '라면 두 그릇 앞의 빨간 표와 노란 표', 'i-trophy'],
  ['timer', '조리 타이머', '면 익힘을 초 단위로. 계란 넣을 때도 알려 줘요.', 'lab-texture', '젓가락으로 들어 올린 가는 면과 굵은 면', 'i-timer'],
  ['water', '물 양 계산기', '두 봉지, 세 봉지 끓일 때 물을 얼마나 넣을지 계산해요.', 'club-recipe', '냄비에서 끓고 있는 라면', 'i-drop'],
  ['heat', '맵기 사다리', '라면 회사가 밝힌 스코빌 지수로 매운 순서를 줄 세웠어요. 신라면의 몇 배인지도 함께 봐요.', 'broth-spicy', '빨간 국물 라면 한 그릇', 'i-flame'],
  ['pick', '오늘의 라면 뽑기', '나라, 맵기, 종류를 고르고 뽑기를 누르면 오늘 먹을 라면 하나를 골라 드려요.', 'mixed-bibim', '비빔면 한 그릇', 'i-dice'],
  ['match', '나에게 맞는 라면 찾기', '다섯 가지 질문에 답하면 도감 속 라면 가운데 입맛에 맞을 세 가지를 골라 드려요.', 'club-recipe', '냄비에서 끓고 있는 라면', 'i-heart'],
  ['quiz', '라면 퀴즈', '세계 라면 상식 10문제. 문제마다 답과 짧은 이야기가 따라 나와요.', 'archive-card', '라면 사진 카드를 꽂아 둔 나무 서랍', 'i-help'],
  ['quest', '라면 도전 과제', '세계 TOP 10 정복, 맵기 사다리 완주, 세계 일주까지. 먹어 본 라면에 표시하며 하나씩 채워 가요.', 'record-notebook', '라면 기록을 적은 공책', 'i-trophy'],
  ['chosung', '라면 초성 퀴즈', 'ㅅㄹㅁ은 신라면. 초성만 보고 라면 이름을 맞혀 보세요.', 'cup', '컵라면 한 개', 'i-search'],
];
const labTabs = (cur) => `<nav class="sub-tabs" aria-label="취향실험실 메뉴"><a href="/lab/"${cur === '' ? ' aria-current="page"' : ''}>실험실 홈</a>${LAB.map(([k, t]) => `<a href="/lab/${k}/"${cur === k ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;

export function labHubPage() {
  const body = `${pageBanner('banner-lab', '취향실험실', '맵기 · 진하기 · 면 탄력 비교. 기록이 모일수록 실험이 정확해져요.', '빨간 국물 라면과 맑은 국물 라면', '면면 실험실')}
<div class="wrap">
${labTabs('')}
<div class="lab-cards">${LAB.map(([k, t, d, im, alt, ic]) => `<a class="lab-card" href="/lab/${k}/">${img(im, alt)}<div><h2>${icon(ic)}${t}</h2><p>${d}</p></div></a>`).join('')}</div>
<p class="note">맛 지도와 비교는 회원들이 남긴 한 그릇 기록으로 그려요. 기록이 세 개 넘게 모인 라면부터 지도에 나타나요.</p>
</div>`;
  return layout({ title: `취향실험실 - 맛 지도, 라면 비교, 맵기 사다리, 라면 퀴즈 | ${SITE_NAME}`, description: '라면 맛 지도, 라면 비교, 라면 월드컵, 맵기 사다리, 오늘의 라면 뽑기, 라면 퀴즈, 조리 타이머, 물 양 계산기. 내 입맛에 맞는 라면을 찾아요.', path: '/lab/', body });
}

function labPage(key, title, lead, inner, desc, script = 'lab.js') {
  const t = LAB.find((x) => x[0] === key);
  const more = key === 'heat' ? { html: '', faq: heatFaq() } : labText(key);
  const h1 = key === 'heat' ? '라면 스코빌 지수 순위' : title;
  const body = `<div class="wrap">
${crumbs([['/', SITE_NAME], ['/lab/', '취향실험실'], [`/lab/${key}/`, title]])}
${labTabs(key)}
<section class="page-head page-head-pic">
<div><p class="kicker">${WAVE}취향실험실</p><h1>${esc(h1)}</h1><p>${lead}</p></div>
${img(t[3], t[4], 'page-head-img', true)}
</section>
<div class="lab" data-lab="${key}">${inner}</div>
${more.html}
</div>`;
  const seoTitle = {
    heat: `라면 스코빌 지수 순위 ${today.slice(0, 4)} - 매운 라면 순위표`, timer: '라면 타이머 - 라면 끓이는 시간 맞추기', water: '라면 물 양 계산기 - 여러 봉지 끓일 때 물 양',
    match: '라면 추천 - 나에게 맞는 라면 찾기', worldcup: '라면 월드컵 - 최애 라면 고르기', pick: '오늘의 라면 뽑기 - 라면 랜덤 추천', quiz: '라면 퀴즈 - 라면 상식 10문제',
    compare: '라면 비교 - 라면 맛 나란히 보기', map: '라면 맛 지도 - 맵기와 진하기로 본 라면', quest: '라면 도전 과제 - 먹어 보며 채우는 라면 목록', chosung: '라면 초성 퀴즈 - 라면 이름 초성 문제와 답',
  }[key];
  return layout({ title: `${seoTitle || title} | ${SITE_NAME}`, description: desc, path: `/lab/${key}/`, body, scripts: script ? [script] : [], jsonld: [crumbLd([['/', SITE_NAME], ['/lab/', '취향실험실'], [`/lab/${key}/`, title]]), ...(key === 'heat' ? heatLd() : [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: title, url: abs(`/lab/${key}/`), description: desc, applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', inLanguage: 'ko', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } }]), ...(more.faq.length ? [faqLd(more.faq)] : [])] });
}

export const labPages = () => [
  ['lab/map', labPage('map', '맛 지도', '두 칸을 골라 라면들이 어디쯤 있는지 봐요. 점을 누르면 그 라면으로 가요.', '<p class="muted">지도를 그리는 중이에요</p>', '회원들의 한 그릇 기록으로 그린 라면 맛 지도. 맵기, 진하기, 면 탄력 등 두 칸을 고르면 비슷한 맛의 라면이 어디 있는지 한눈에 보여요.')],
  ['lab/compare', labPage('compare', '라면 비교', '라면을 두세 개 골라 나란히 놓아 보세요. 맛 지도는 기록이 모인 라면만 그려요.', '<p class="muted">불러오는 중이에요</p>', '신라면과 진라면, 짜파게티와 짜슐랭, 너구리와 오동통면처럼 헷갈리는 라면 두세 개를 골라 맵기와 스코빌 지수, 맛 지도, 별점을 나란히 비교해요.')],
  ['lab/worldcup', labPage('worldcup', '라면 월드컵', '두 그릇 가운데 더 끌리는 쪽을 고르세요. 끝까지 고르면 모두의 결과와 비교해 드려요.', '<p class="muted">준비하는 중이에요</p>', '8강, 16강, 32강 라면 월드컵으로 나의 최애 라면을 찾아요. 국물 라면이나 컵라면만 골라서 할 수도 있고, 끝나면 모두가 고른 우승 라면과 비교해 드려요.')],
  ['lab/timer', labPage('timer', '조리 타이머', '봉지에 적힌 시간을 맞추고 시작을 누르세요. 화면을 켜 둔 채로 쓰면 가장 정확해요.', timerHTML(), '신라면 4분 30초, 너구리 5분, 틈새라면 3분 30초. 라면 끓이는 시간을 맞추면 계란 넣을 때와 불 끌 때를 소리로 알려 주는 라면 타이머예요.')],
  ['lab/water', labPage('water', '물 양 계산기', '봉지 뒷면에 적힌 한 봉지 물 양을 넣으면 여러 봉지를 끓일 때 필요한 물을 계산해요.', waterHTML(), '라면 2개, 3개, 4개, 5개를 끓일 때 필요한 물 양을 ml와 종이컵, 계량컵으로 계산해요. 한 봉지 물 양과 국물 진하기만 정하면 바로 나와요.')],
  ['lab/heat', labPage('heat', '맵기 사다리', '라면 회사가 밝혀 기사에 실린 스코빌 지수(SHU)로 매운 순서를 줄 세운 맵기 사다리예요. 막대 오른쪽 숫자는 신라면(3,400 SHU)의 몇 배인지예요.', heatHTML(), `신라면 3,400, 불닭볶음면 4,404, 틈새라면 9,416, 킹뚜껑 12,000 SHU. 라면 ${RAMEN.filter((r) => r.shu).length}가지의 스코빌 지수를 매운 순서로 정리하고 진라면·열라면·불닭의 맵기를 비교했어요.`, '')],
  ['lab/pick', labPage('pick', '오늘의 라면 뽑기', '고르기 어려운 날엔 뽑기에 맡겨 보세요. 조건을 정하면 그 안에서 하나를 골라 드려요.', pickHTML(), '오늘 무슨 라면 먹을지 못 정했다면 뽑기에 맡겨 보세요. 나라, 맵기, 종류를 고르면 면면 도감에 실린 라면 가운데 하나를 골라 드려요.', 'fun.js')],
  ['lab/match', labPage('match', '나에게 맞는 라면 찾기', '맵기, 국물, 맛, 나라, 면까지 다섯 가지만 답해 주세요. 도감에 실린 라면 가운데 잘 맞을 세 가지를 골라 드려요.', matchHTML(), '맵기, 국물, 맛, 나라, 면 다섯 가지 취향만 고르면 도감에 실린 한국·해외 라면 가운데 내 입맛에 잘 맞을 라면 세 가지를 추천해 드려요.', 'fun.js')],
  ['lab/quest', labPage('quest', '라면 도전 과제', '주제마다 모아 둔 라면을 하나씩 먹어 보며 채워 가는 목록이에요. 다 채우면 완주 표시가 붙어요.', questHTML(), '세계 TOP 10 정복, 맵기 사다리 완주, 라면 세계 일주, 과자 라면 모으기. 먹어 본 라면에 표시하며 채워 가는 라면 도전 과제.', 'fun.js')],
  ['lab/chosung', labPage('chosung', '라면 초성 퀴즈', '초성만 보고 라면 이름을 맞혀 보세요. 한 판에 열 문제, 막히면 힌트를 쓸 수 있어요.', chosungHTML(), 'ㅅㄹㅁ은 신라면, ㅉㅍㄱㅌ는 짜파게티. 초성만 보고 라면 이름을 맞히는 퀴즈예요. 모임이나 수업에서 쓰기 좋은 라면 초성 문제와 답 스무 개도 모았어요.', 'fun.js')],
  ['lab/quiz', labPage('quiz', '라면 퀴즈', '문제는 매번 섞여서 나와요. 다 풀면 점수와 함께 더 읽을거리를 보여 드려요.', quizHTML(), '세계 첫 라면은 언제 나왔을까요? 라면 역사와 스코빌 지수, 나라별 라면 문화까지 라면 상식 퀴즈 10문제를 풀고 답과 짧은 이야기를 함께 읽어요.', 'fun.js')],
];

// 맵기 사다리: 회사가 밝힌 스코빌 지수만 줄 세워요
const SHIN = 3400;
function heatLd() {
  const L = RAMEN.filter((r) => r.shu).sort((a, b) => b.shu.v - a.shu.v);
  return [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: '라면 스코빌 지수 순위', url: abs('/lab/heat/'), inLanguage: 'ko', abstract: heatAnswer(), dateModified: '%%MOD%%',
    mainEntity: { '@type': 'ItemList', name: '라면 스코빌 지수 순위', itemListOrder: 'https://schema.org/ItemListOrderDescending', numberOfItems: L.length, itemListElement: L.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: `${r.n} ${r.shu.v.toLocaleString('ko-KR')} SHU`, url: abs(`/ramen/${r.s}/`) })) },
  }, {
    '@context': 'https://schema.org', '@type': 'Dataset', name: '라면 스코빌 지수(SHU) 표', description: `한국 라면 ${L.length}가지의 스코빌 지수를 회사 발표와 언론 보도에서 모은 표예요. 제품마다 출처를 적었어요.`, url: abs('/lab/heat/'), inLanguage: 'ko', isAccessibleForFree: true, dateModified: '%%MOD%%',
    creator: { '@type': 'Organization', name: SITE_NAME, url: abs('/') }, variableMeasured: { '@type': 'PropertyValue', name: '스코빌 지수', unitText: 'SHU' },
    distribution: { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: abs('/data/ramen.json') },
  }];
}
function heatHTML() {
  const list = RAMEN.filter((r) => r.shu).sort((a, b) => b.shu.v - a.shu.v || a.n.localeCompare(b.n, 'ko'));
  const max = list[0].shu.v;
  const rows = list.map((r, i) => {
    const x = r.shu.v / SHIN;
    return `<li class="hrow${r.s === 'shin-ramyun' ? ' hrow-base' : ''}">
<span class="hrow-n">${i + 1}</span>
<span class="hrow-name"><a href="/ramen/${r.s}/">${esc(r.n)}</a><small>${esc(r.maker)}</small></span>
<span class="hrow-bar"><i style="width:${Math.max(3, r.shu.v / max * 100).toFixed(1)}%"></i></span>
<span class="hrow-v"><b>${r.shu.v.toLocaleString('ko-KR')}</b> SHU<small>${r.s === 'shin-ramyun' ? '기준' : x < 0.1 ? '신라면의 10분의 1 아래' : `신라면 × ${x >= 10 ? Math.round(x) : x.toFixed(1)}`}</small></span>
</li>`;
  }).join('');
  const SRC = [
    ['아시아경제(다음), 핵불닭보다 킹뚜껑…K-라면 매운맛 지도 (2024.7.28)', 'https://v.daum.net/v/20240728083011850'],
    ['뉴스톱, 신라면은 예전보다 매워졌나 팩트체크', 'https://www.newstopkorea.com/news/articleView.html?idxno=29816'],
    ['SBS, 라면 스코빌 지수와 진라면 매운맛 변화 (2025)', 'https://news.sbs.co.kr/news/endPage.do?news_id=N1008091829'],
    ['뉴스스페이스, 매운 라면 TOP 10', 'https://www.newsspace.kr/news/article.html?no=7953'],
    ['아이뉴스24, 킹뚜껑은 왕뚜껑의 약 3배', 'https://www.inews24.com/view/1440609'],
    ['한국경제, 장인라면 담백한맛 200 SHU (2023.4)', 'https://www.hankyung.com/article/2023041237321'],
    ['데일리팝, 대파열라면 5,000 SHU', 'https://www.dailypop.kr/news/articleView.html?idxno=72252'],
    ['비즈워치, 신라면=순한 맛 (2023.8.17)', 'https://news.bizwatch.co.kr/article/consumer/2023/08/17/0026'],
    ['디에디트, 어디까지 매워지는 거예요? 매운 라면 리뷰 4 (2023.9.7)', 'https://the-edit.co.kr/55927'],
    ['일간스포츠, 오뚜기 더핫 열라면 7500SHU (2025.8)', 'https://isplus.com/article/view/isp202508200001'],
  ];
  const table = `<div class="table-wrap"><table class="stable"><caption>라면 스코빌 지수와 출처</caption><thead><tr><th scope="col">라면</th><th scope="col">스코빌 지수</th><th scope="col">출처</th></tr></thead><tbody>${list.map((r) => `<tr><th scope="row"><a href="/ramen/${r.s}/">${esc(r.n)}</a></th><td class="nw">${r.shu.v.toLocaleString('ko-KR')} SHU</td><td>${esc(r.shu.src)}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="answer-box"><p class="answer-label">짧게 답하면</p><p class="answer-text">${esc(heatAnswer())}</p></div>
<ol class="heat-list">${rows}</ol>
<p class="small muted">값은 라면 회사가 밝혀 기사에 실린 것만 적었어요. 같은 제품도 기사마다 숫자가 조금씩 달라, 여러 제품이 함께 실린 한 기사(아시아경제, 2024.7)를 기준으로 맞추고 그 뒤에 나온 제품만 따로 적었어요. 회사가 값을 밝히지 않은 라면은 빠져 있어요. 용사라면은 가장 매운 단계를 골랐을 때 값이에요. 다른 순위 기사에는 염라대왕라면(21,000 SHU)과 불마왕라면(14,444 SHU)도 나오는데, 아직 도감에 없어 표에는 넣지 않았어요.</p>
<section class="sec faq" aria-labelledby="h-heat-faq">
${secHead('어느 라면이 더 매울까', moreLink('/ramen/spicy/', '매운 라면 모두'), 'h-heat-faq')}
${heatFaq().map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
</section>
<section class="sec" aria-labelledby="h-heat-table">
${secHead('숫자와 출처', '', 'h-heat-table')}
${table}
</section>
<section class="sec heat-story" aria-labelledby="h-heat-story">
${secHead('매운맛 이야기', '', 'h-heat-story')}
<div class="heat-cards">
<div class="heat-card"><h3>신라면도 점점 매워졌어요</h3><p>신라면의 스코빌 지수는 2017년에 한 번 올라 지금 3,400 SHU예요. 그 전에는 2,900이었다는 확인 기사가 있고, 1,300에서 시작해 두 번 올랐다고 적은 기사도 있어 예전 숫자는 자료마다 달라요. 진라면 매운맛도 2,000에서 3,000 SHU로 올랐다고 오뚜기가 설명했어요. 2023년에는 그 두 배가 넘는 <a href="/ramen/shin-ramyun-the-red/">신라면 더 레드</a>(7,500 SHU)가 나왔어요.</p></div>
<div class="heat-card"><h3>숫자가 전부는 아니에요</h3><p>스코빌 지수는 매운 성분을 설탕물에 몇 배 희석해야 매운맛이 사라지는지로 재요. 그래서 국물에 풀리는 라면과 소스가 면에 바로 묻는 볶음면은 숫자가 같아도 느끼는 맵기가 달라요. 신라면 더 레드는 불닭볶음면보다 숫자가 높지만 국물에 희석돼 체감은 비슷하다는 후기도 있어요.</p></div>
<div class="heat-card"><h3>맵기 표시는 아직 제각각</h3><p>농림축산식품부는 2018년부터 라면 매운맛을 네 단계로 표시하도록 권했지만, 실제로 표시한 제품은 드물어요. 삼양식품은 불닭에 자체 단계(BFL)를, 맵탱에는 매운맛을 다섯 갈래로 나눈 ‘스파이시 펜타곤’을 붙여요.</p></div>
<div class="heat-card"><h3>덴마크 리콜 소동</h3><p>2024년 덴마크 정부가 핵불닭볶음면 등을 너무 맵다며 리콜했다가, 스코빌 지수를 잰 방식에 오류가 있었다는 한국 정부와 삼양식품의 지적을 받아들여 리콜을 풀었어요.</p></div>
</div>
</section>
<p class="row-btns"><a class="btn btn-line" href="/ramen/?hot=2">${icon('i-flame')}아주 매운 라면 모두 보기</a> <a class="btn btn-line" href="/lab/map/">맛 지도에서 체감 맵기 보기</a></p>
<section class="story-src" aria-labelledby="h-heat-src"><h2 id="h-heat-src">참고한 자료</h2><ol>${SRC.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></section>`;
}

// 오늘의 라면 뽑기: 조건은 화면에서 골라요
function pickHTML() {
  const chip = (k, v, label, on) => `<button type="button" class="fchip" data-pk="${k}" data-v="${v}" aria-pressed="${on ? 'true' : 'false'}">${esc(label)}</button>`;
  return `<div class="rpick" data-pick>
<div class="rpick-opts">
<div class="fgroup"><p class="fgroup-h">나라</p><div class="fchips">${chip('co', '', '어디든', true)}${chip('co', 'kr', '한국')}${chip('co', 'xx', '해외')}</div></div>
<div class="fgroup"><p class="fgroup-h">맵기</p><div class="fchips">${chip('hot', '', '상관없어요', true)}${Object.entries(HOTS).map(([k, v]) => chip('hot', k, v)).join('')}</div></div>
<div class="fgroup"><p class="fgroup-h">종류</p><div class="fchips">${chip('c', '', '아무거나', true)}${chip('c', 'soup', '국물')}${chip('c', 'dry', '볶음·비빔')}${chip('c', 'jj', '짜장·짬뽕')}${chip('c', 'udon', '우동·칼국수')}</div></div>
<label class="check"><input type="checkbox" data-pick-new><span>판매 중인 라면만</span></label>
</div>
<div class="rpick-stage" aria-live="polite">
<div class="rpick-slot" data-slot><span>오늘은 어떤 라면?</span></div>
<p class="rpick-pool small muted" data-pool></p>
<p class="row-btns"><button type="button" class="btn btn-main btn-lg" data-go>${icon('i-dice')}뽑기</button></p>
<div data-result></div>
</div>
</div>`;
}

// 나에게 맞는 라면 찾기: 질문 다섯 개, 계산은 화면에서
const MATCH_Q = [
  ['hot', '매운맛은 어느 정도가 좋아요?', [['0', '순한 게 좋아요'], ['1', '적당히 매콤하게'], ['2', '아주 맵게'], ['', '상관없어요']]],
  ['style', '국물은 어떻게 할까요?', [['soup', '국물이 있어야 해요'], ['dry', '국물 없이 비비거나 볶아서'], ['', '둘 다 좋아요']]],
  ['taste', '오늘 당기는 맛은?', [['meat', '소고기·닭·돼지'], ['seafood', '해물'], ['kimchi', '김치·고추장'], ['soy', '짜장·간장'], ['cream', '크림·치즈·코코넛'], ['curry', '카레·향신료'], ['sour', '새콤한 똠얌'], ['', '아무거나']]],
  ['co', '어느 나라 라면이 좋아요?', [['kr', '익숙한 한국 라면'], ['mix', '해외 라면도 궁금해요'], ['xx', '해외 라면으로만'], ['', '상관없어요']]],
  ['nd', '면은 어떤 게 좋아요?', [['oil', '쫄깃한 보통 라면 면'], ['light', '튀기지 않은 면이나 쌀국수'], ['', '상관없어요']]],
];
function matchHTML() {
  return `<div class="mtest" data-match>
<div class="quiz-top"><span data-mstep>1 / ${MATCH_Q.length}</span><button type="button" class="link-btn small" data-mback hidden>이전 질문</button></div>
<div class="quiz-bar"><i data-mbar style="width:0%"></i></div>
${MATCH_Q.map(([k, q, opts], i) => `<fieldset class="mq" data-mq="${k}"${i ? ' hidden' : ''}><legend class="quiz-q">${esc(q)}</legend><div class="quiz-opts">${opts.map(([v, t]) => `<button type="button" class="quiz-opt" data-mv="${v}">${esc(t)}</button>`).join('')}</div></fieldset>`).join('')}
<div data-mresult hidden></div>
</div>
<p class="note">추천은 도감에 적힌 맵기, 조리 방식, 맛 꼬리표, 나라, 면 종류로 계산해요. 실제로 먹어 본 사람들의 평가는 라면 페이지의 맛 지도와 별점에서 확인하세요.</p>`;
}

// 라면 퀴즈: 문제는 content/quiz.json
const QUIZ = readJSON('content/quiz.json').questions;
QUIZ.forEach((x, i) => {
  if (!(x.o && x.o.length === 4 && x.a >= 0 && x.a < 4 && x.why && x.link)) { console.error(`[라면 퀴즈] ${i + 1}번 문제를 확인해 주세요.`); process.exit(1); }
});
// 라면 도전 과제: 목록은 도감 자료에서 뽑아요
const MORE_W = readJSON('content/world-more.json');
const BY_S = Object.fromEntries(RAMEN.map((r) => [r.s, r]));
const uniq = (a) => [...new Set(a)];
const QUESTS = [
  ['world10', 'i-trophy', '세계 TOP 10 정복', '‘더 라멘 레이터’가 2024~2026년 세계 TOP 10에 올린 라면 가운데 도감에 있는 것들이에요.',
    uniq(MORE_W.best.lists.filter((l) => l.h.includes('세계 TOP 10')).flatMap((l) => l.rows.map((x) => x[3])).filter(Boolean))],
  ['heat', 'i-flame', '맵기 사다리 완주', '스코빌 지수가 공개된 라면을 순한 것부터 매운 순서로 놓았어요.',
    RAMEN.filter((r) => r.shu).sort((a, b) => a.shu.v - b.shu.v).map((r) => r.s)],
  ['tour', 'i-map', '라면 세계 일주', '도감에 실린 나라마다 라면 하나씩. 한국은 신라면으로 출발해요.',
    Object.keys(COUNTRIES).map((co) => (co === 'kr' ? 'shin-ramyun' : (RAMEN.find((r) => r.co === co) || {}).s)).filter(Boolean)],
  ['old', 'i-clock', '오래된 라면 열두 가지', '도감에서 나온 해가 확인된 라면 가운데 가장 오래된 열두 가지예요.',
    RAMEN.filter((r) => r.y && r.st !== 'off').sort((a, b) => String(a.y).localeCompare(String(b.y))).slice(0, 12).map((r) => r.s)],
  ['snack', 'i-dice', '과자 라면 모으기', '끓이지 않고 봉지째 부숴 먹는 세계의 과자 라면이에요.',
    ['waiwai-chicken', 'rara-chicken', 'weiwang-prince-noodle', 'unif-science-noodle', 'mamee-monster', 'unif-xiaohuanxiong']],
  ['japan', 'i-pin', '일본 지역 라면 순례', '규슈의 돈코츠부터 홋카이도의 야키소바까지, 그 지역에서 사랑받는 라면이에요.',
    ['house-umakacchan', 'house-umakacchan-takana', 'marutai-ramen', 'marutai-hakata-tonkotsu', 'marutai-kumamoto-tonkotsu', 'itsuki-kumamoto-red-spicy', 'marutai-nagasaki-champon', 'kinchan-noodle', 'nishiyama-miso-ramen', 'maruchan-yakisoba-bento']],
];
for (const [id, , , , list] of QUESTS) for (const x of list) if (!BY_S[x]) { console.error(`[도전 과제] ${id}: 라면 주소 ${x}가 도감에 없어요.`); process.exit(1); }
function questHTML() {
  return `<div class="quests" data-quests>
<p class="quest-sum" data-quest-sum aria-live="polite">먹어 본 라면에 표시해 보세요.</p>
${QUESTS.map(([id, ic, title, desc, list]) => `<section class="quest" data-quest="${id}" aria-labelledby="h-q-${id}">
<header class="quest-head"><span class="mania-ico">${icon(ic)}</span><div><h2 id="h-q-${id}">${esc(title)}</h2><p>${esc(desc)}</p></div><b class="quest-n" data-qn>0 / ${list.length}</b></header>
<div class="quiz-bar"><i data-qbar style="width:0"></i></div>
<ul class="quest-list">${list.map((x) => { const r = BY_S[x]; return `<li><button type="button" class="quest-chk" data-qs="${x}" aria-pressed="false" aria-label="${esc(r.n)} 먹어 봤어요">${icon('i-check')}</button><a href="/ramen/${x}/">${esc(r.n)}</a><small>${esc(r.co === 'kr' ? r.maker : `${r.coName} · ${r.maker}`)}${r.shu && id === 'heat' ? ` · ${r.shu.v.toLocaleString('ko-KR')} SHU` : ''}</small></li>`; }).join('')}</ul>
</section>`).join('\n')}
</div>
<p class="note">${icon('i-flag')}로그인하면 한 그릇 기록을 남긴 라면이 자동으로 표시돼요. 손으로 누른 표시는 이 기기에만 저장돼요. 해외 라면은 국내에서 구하기 어려운 것도 있어요.</p>`;
}

// 라면 초성 퀴즈: 문제는 도감 이름으로 그때그때 만들어요
function chosungHTML() {
  const chip = (v, label, on) => `<button type="button" class="fchip" data-cho-co="${v}" aria-pressed="${on ? 'true' : 'false'}">${esc(label)}</button>`;
  return `<div class="quiz cho" data-cho>
<div class="fchips cho-scope" role="group" aria-label="문제 범위">${chip('kr', '국내 라면', true)}${chip('xx', '해외 라면')}${chip('', '모두')}</div>
<div data-cho-box><p class="muted">문제를 준비하는 중이에요</p></div>
</div>
<p class="note">${icon('i-flag')}문제는 도감에 실린 라면 이름으로 만들어요. 띄어쓰기와 된소리는 틀려도 맞은 것으로 쳐요.</p>`;
}

function quizHTML() {
  return `<div class="quiz" data-quiz><p class="muted">퀴즈를 준비하는 중이에요</p></div>
<script type="application/json" id="quiz-data">${JSON.stringify(QUIZ).replace(/</g, '\\u003c')}</script>
<p class="note">문제는 면면 도감, 라면 이야기, 세계 라면 지도에 실은 사실로 냈어요. 틀린 곳이 보이면 <button type="button" class="link-btn" data-report="">알려 주세요</button>.</p>`;
}

function timerHTML() {
  return `<div class="timer" data-timer>
<div class="timer-face">
<svg class="timer-ring" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" class="ring-bg"/><circle cx="100" cy="100" r="88" class="ring-fg" data-ring/></svg>
<div class="timer-num"><output data-time aria-live="off">4:00</output><span data-state>준비</span></div>
</div>
<div class="timer-presets" role="group" aria-label="자주 쓰는 시간">${[[180, '3분'], [210, '3분 30초'], [240, '4분'], [270, '4분 30초'], [300, '5분']].map(([s, l]) => `<button type="button" class="chip" data-preset="${s}">${l}</button>`).join('')}</div>
<div class="timer-adj"><button type="button" class="btn btn-line" data-adj="-30">−30초</button><button type="button" class="btn btn-line" data-adj="-10">−10초</button><button type="button" class="btn btn-line" data-adj="10">+10초</button><button type="button" class="btn btn-line" data-adj="30">+30초</button></div>
<label class="check"><input type="checkbox" data-egg checked><span>${icon('i-egg')}끝나기 1분 전에 ‘계란 넣을 때’ 알림</span></label>
<div class="timer-go"><button type="button" class="btn btn-main btn-lg" data-start>${icon('i-play')}시작</button><button type="button" class="btn btn-sub btn-lg" data-reset>${icon('i-reset')}처음으로</button></div>
<p class="small muted">끝나면 소리와 진동(지원하는 휴대폰)으로 알려 드려요. 꼬들한 면이 좋다면 −30초로 줄여 보세요. 정확한 조리 시간은 봉지 뒷면 안내를 따라 주세요.</p>
</div>`;
}
function waterHTML() {
  return `<form class="water" data-water onsubmit="return false">
<label class="field"><span>한 봉지 물 양 (봉지 뒷면에 적힌 ml)</span><input type="number" name="per" inputmode="numeric" min="100" max="1500" step="10" value="550" required></label>
<label class="field"><span>몇 봉지 끓이나요?</span><input type="number" name="n" inputmode="numeric" min="1" max="10" value="2" required></label>
<fieldset class="field"><legend>국물 진하기</legend><div class="chips" role="radiogroup">${[['-10', '진하게 (−10%)'], ['0', '봉지대로'], ['10', '연하게 (+10%)']].map(([v, l], i) => `<label class="chip"><input type="radio" name="adj" value="${v}"${i === 1 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
<div class="water-out" data-out aria-live="polite"></div>
<p class="small muted">종이컵 한 컵은 180ml, 계량컵 한 컵은 200ml로 셈했어요. 냄비가 넓으면 끓는 동안 물이 더 많이 줄어요. 정확한 물 양은 봉지 뒷면 안내가 기준이에요.</p>
</form>`;
}

// ---------- 후루룩클럽 ----------
const CM_TABS = [['/club/', '클럽 홈'], ['/club/people/', '회원 랭킹'], ['/club/feed/', '면면 리뷰'], ['/recipes/', '레시피 자랑'], ['/club/board/', '자유 게시판'], ['/club/events/', '시식회·번개'], ['/club/levels/', '등급 안내']];
export const cmTabs = (cur) => `<nav class="sub-tabs" aria-label="후루룩클럽 메뉴">${CM_TABS.map(([h, l]) => `<a href="${h}"${cur === h ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
const NOJS = '<noscript><p class="notice">후루룩클럽은 자바스크립트를 켜야 쓸 수 있어요.</p></noscript>';
// 목록이 화면에서 불려 오는 페이지라, 이곳이 어떤 곳인지 글로도 적어 둬요
const CLUB_TEXT = {
  '/club/': ['후루룩클럽은 이런 곳이에요', ['라면을 좋아하는 사람들이 끓인 라면을 자랑하고, 나만의 조합을 나누고, 새로 나온 라면을 먹어 본 후기를 남기는 커뮤니티예요. 글은 누구나 읽을 수 있고, 쓰려면 회원으로 가입하면 돼요.', '처음이라면 <a href="/club/feed/">면면 리뷰</a>에서 다른 사람의 한 그릇을 구경하고, <a href="/club/board/">자유 게시판</a>에서 투표에 참여해 보세요. 따라 해 볼 조합은 <a href="/guide/combos/">라면 꿀조합 모음</a>과 <a href="/recipes/">레시피 자랑</a>에 있어요. 활동하면 <a href="/club/levels/">등급과 배지</a>가 올라가요.']],
  '/club/board/': ['이런 글을 올려 주세요', ['라면 이야기, 나만의 조합과 레시피, 시식 후기, 새로 나온 라면 제보, 끓이는 법 질문, 취향 투표를 말머리로 나눠 올려요. 편의점에서 처음 보는 라면을 만났다면 사진과 함께 신상 제보로 알려 주세요.', '물 양이나 유통기한처럼 자주 나오는 질문은 <a href="/guide/">라면 상식</a>에 답을 정리해 두었어요. 제품을 받고 쓴 글은 받았다고 꼭 밝혀 주세요. 자세한 규칙은 <a href="/club/rules/">이용 규칙</a>에 있어요.']],
  '/club/feed/': ['면면 리뷰는 이렇게 모여요', ['라면을 먹고 별점과 또 먹을지, 끓인 방법, 넣은 재료를 남기면 이곳에 최신순으로 올라와요. 한 사람이 라면 하나에 남긴 기록은 한 개만 세고, 제품을 받고 남긴 기록에는 표시가 붙어요.', '리뷰가 모이면 <a href="/rank/">라면 랭킹</a>과 <a href="/lab/map/">맛 지도</a>에 반영돼요. 먹어 본 라면이 있다면 <a href="/ramen/">라면 도감</a>에서 찾아 첫 기록을 남겨 보세요.']],
  '/club/people/': ['회원 랭킹은 이렇게 정해요', ['활동왕은 이달에 받은 활동 점수로 정하고 달이 바뀌면 새로 시작해요. 기록왕은 지금까지 기록한 라면 수로, 인기쟁이는 받은 별로 정해요. 점수는 활동으로만 쌓여요.', '점수 받는 법은 <a href="/club/levels/">등급과 배지 안내</a>에 표로 적어 두었어요.']],
  '/club/events/': ['시식회와 번개 이용 안내', ['시식회는 새로 나온 라면이나 구하기 어려운 라면을 나눠 맛보는 모임이고, 번개는 가까운 회원끼리 같이 끓여 먹는 모임이에요. 일정이 올라오면 이곳에서 지역과 날짜, 모집 인원을 볼 수 있어요.', '처음 만나는 사람과는 사람이 많은 곳에서 만나고, 알레르기가 있다면 라면 재료를 미리 확인하세요. 라면 축제나 가 볼 만한 곳은 <a href="/story/places/">라면 성지 여행</a>에 모았어요.']],
};
function cmPage({ p, title, h1, lead, kind, desc, noindex = false, banner = false, tab }) {
  const head = banner
    ? pageBanner('banner-club', '후루룩클럽', '시식 모임 · 취향 투표 · 나만의 조합. 라면 좋아하는 사람들의 동네예요.', '친구들이 둘러앉아 라면을 나눠 먹는 장면', '면면 커뮤니티')
    : '';
  const body = `${head}<div class="wrap">
${banner ? '' : crumbs([['/', SITE_NAME], ['/club/', '후루룩클럽'], [p, h1]])}
${cmTabs(tab || p)}
${banner ? '' : `<section class="page-head page-head-sm"><h1 data-cm-title>${esc(h1)}</h1>${lead ? `<p>${lead}</p>` : ''}</section>`}
${NOJS}
<div class="cm" data-cm="${kind}"><p class="muted loading">불러오는 중이에요</p></div>
${CLUB_TEXT[p] ? `<section class="sec lab-text">${secHead(CLUB_TEXT[p][0])}${CLUB_TEXT[p][1].map((x) => `<p>${x}</p>`).join('')}</section>` : ''}
</div>`;
  return layout({ title: `${title} | ${SITE_NAME}`, description: desc, path: p, body, scripts: ['club.js'], noindex });
}
export const clubPages = () => [
  ['club', cmPage({ p: '/club/', title: '후루룩클럽 - 라면 커뮤니티', h1: '후루룩클럽', kind: 'hub', banner: true, desc: '라면 좋아하는 사람들이 모이는 라면 커뮤니티예요. 나만의 라면 조합과 레시피, 시식 후기, 꼬들면 퍼진면 취향 투표, 시식회와 번개 소식을 나눠요.' })],
  ['club/board', cmPage({ p: '/club/board/', title: '라면 게시판 - 조합, 후기, 질문 나누는 후루룩클럽', h1: '자유 게시판', lead: '라면 이야기, 나만의 조합, 시식 후기, 신상 제보, 질문과 투표.', kind: 'board', desc: '라면 이야기를 자유롭게 나누는 게시판이에요. 라면 조합과 레시피, 시식 후기, 새로 나온 라면 제보, 끓이는 법 질문, 취향 투표를 올려 주세요.' })],
  ['club/post', cmPage({ p: '/club/post/', title: '게시글', h1: '게시글', kind: 'post', desc: '후루룩클럽 게시글', tab: '/club/board/' })],
  ['club/write', cmPage({ p: '/club/write/', title: '글쓰기', h1: '글쓰기', kind: 'write', desc: '후루룩클럽 글쓰기', noindex: true, tab: '/club/board/' })],
  ['club/feed', cmPage({ p: '/club/feed/', title: '면면 리뷰 - 회원들이 먹어 보고 남긴 라면 후기', h1: '면면 리뷰', lead: '회원들이 직접 먹어 보고 남긴 한 그릇 기록이에요. 최신순으로 보여 드려요.', kind: 'feed', desc: '면면 회원들이 직접 먹어 보고 남긴 라면 리뷰와 별점, 한 줄 평이에요. 어떻게 끓였는지, 무엇을 넣었는지, 또 먹을 건지까지 최신순으로 봐요.' })],
  ['club/events', cmPage({ p: '/club/events/', title: '라면 시식회·번개 모임 일정', h1: '시식회·번개', lead: '같이 끓여 먹고, 신상을 나눠 맛보는 모임이에요. 처음 만나는 사람과는 사람 많은 곳에서 만나요.', kind: 'events', desc: '새로 나온 라면을 함께 맛보는 시식회와 같이 끓여 먹는 라면 번개 일정이에요. 지역과 날짜를 확인하고 신청하거나 직접 모임을 열어 보세요.' })],
  ['club/event', cmPage({ p: '/club/event/', title: '모임 일정', h1: '모임 일정', kind: 'event', desc: '시식회·번개 일정', tab: '/club/events/' })],
  ['club/people', cmPage({ p: '/club/people/', title: '회원 랭킹 - 이달의 활동왕과 라면 기록왕', h1: '회원 랭킹', lead: '이달의 활동왕과 기록왕. 순위는 활동 점수로만 정해요.', kind: 'people', desc: '후루룩클럽에서 이달에 가장 활발했던 활동왕, 라면을 가장 많이 기록한 기록왕, 별을 많이 받은 인기쟁이와 친절한 답변을 남긴 회원을 보여 드려요.' })],
  ['club/u', cmPage({ p: '/club/u/', title: '회원 도감', h1: '회원 도감', kind: 'profile', desc: '회원의 라면 도감', noindex: true, tab: '' })],
];

export function levelsPage() {
  const L = (l) => levelOf(l.min, LEVELS);
  const body = `<div class="wrap">
${crumbs([['/', SITE_NAME], ['/club/', '후루룩클럽'], ['/club/levels/', '등급 안내']])}
${cmTabs('/club/levels/')}
<section class="page-head page-head-sm"><h1>등급과 배지</h1><p>기록을 남기고 이야기를 나눌수록 점수가 쌓여 등급이 올라가요. 첫 봉지에서 시작해 면면 명예의 전당까지 열 단계예요.</p></section>
<section class="sec" aria-labelledby="h-lv">${secHead('열 단계 등급', '', 'h-lv')}
<ol class="lv-list">${LEVELS.map((l) => `<li class="lv-item">${emblemSVG(L(l), 52, glyph)}<div><p class="lv-name">Lv.${l.lv} ${esc(l.name)}</p><p class="lv-min">${l.min.toLocaleString('ko-KR')}점부터</p><p class="small muted">${esc(l.line)}</p></div></li>`).join('')}</ol>
</section>
<section class="sec" aria-labelledby="h-pts">${secHead('점수 받는 법', '', 'h-pts')}
<table class="tbl"><thead><tr><th>활동</th><th>점수</th><th>하루 한도</th></tr></thead><tbody>${Object.values(RULES).map(([p, cap, d]) => `<tr><td>${esc(d)}</td><td>+${p}</td><td>${cap ? `${cap}번` : '없음'}</td></tr>`).join('')}</tbody></table>
<p class="small muted">같은 라면에 대한 기록 점수는 한 번만 받아요. 지운 글과 기록의 점수는 되돌려요.</p>
</section>
<section class="sec" aria-labelledby="h-bd">${secHead('배지', '', 'h-bd')}
<ul class="badge-list">${BADGES.map((b) => `<li>${badgeSVG(b, 48, false, glyph)}<div><b>${esc(b.name)}</b><span>${esc(b.desc)}</span></div></li>`).join('')}</ul>
</section>
</div>`;
  return layout({ title: `등급과 배지 안내 | ${SITE_NAME} 후루룩클럽`, description: '후루룩클럽 등급 열 단계와 활동 점수 기준, 배지 받는 법을 정리했어요. 라면 기록, 레시피, 댓글마다 몇 점을 받는지 표로 볼 수 있어요.', path: '/club/levels/', body });
}

const ul = (items) => `<ul class="list">${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;
export function clubRulesPage() {
  return legalPage('/club/rules/', '후루룩클럽 이용 규칙', '서로 기분 좋게 라면 이야기를 나누기 위한 약속이에요.', [
    ['함께 지켜 주세요', ul(['먹어 본 라면만 기록해 주세요. 남의 기록을 옮겨 적거나, 먹지 않은 라면에 별점을 남기지 않아요.', '제조사나 판매처에서 제품을 받고 남기는 기록에는 ‘제품을 받았어요’를 꼭 골라 주세요. 랭킹에서 빠지고 기록에 표시가 붙어요.', '다른 사람의 입맛을 깎아내리지 않아요. ‘맵찔이’ 같은 놀림 대신 “저는 이렇게 느꼈어요”로 말해요.', '광고, 홍보 글, 같은 내용 반복 글은 지워요.'])],
    ['시식회·번개에서', ul(['처음 만나는 사람과는 사람이 많은 곳에서 만나요.', '돈을 미리 보내라는 요구에는 응하지 마세요.', '참여 신청을 했다면 시간을 지켜 주세요. 못 가게 되면 미리 취소해 주세요.', '모임이 끝나면 매너 별점을 남길 수 있어요. 점수는 이름 없이 평균으로만 보여요.'])],
    ['신고와 가림', ul(['규칙에 어긋나는 글, 댓글, 기록은 ‘신고’를 눌러 주세요.', '서로 다른 회원 다섯 명이 신고하면 운영자가 보기 전에 먼저 가려요.', '운영자가 확인한 뒤 지우거나 다시 보이게 해요. 같은 일이 반복되면 이용을 제한할 수 있어요.'])],
  ]);
}

// ---------- 내 도감 ----------
export function mePage() {
  const body = `<div class="wrap">
<div class="me" data-me><p class="muted loading">불러오는 중이에요</p></div>
</div>`;
  return layout({ title: `내 도감 | ${SITE_NAME}`, description: '내가 먹은 라면 기록, 맛 취향, 등급과 배지.', path: '/me/', body, scripts: ['me.js'], noindex: true });
}

// ---------- 소개, 약관, 문의 ----------
export function aboutPage() {
  const body = `<div class="wrap">
<section class="about-hero">
${img('archive-card', '라면 사진 카드를 꽂아 둔 나무 서랍', 'about-pic', true)}
<div><p class="kicker">${WAVE}${esc(SITE_NAME)} 소개</p><h1>먹어 본 라면은 기록하고,<br>안 먹어 본 라면은 미리 맛봐요</h1>
<p>마트와 편의점에는 라면이 수백 가지인데, 어떤 맛인지 알려 주는 곳은 생각보다 적어요. ${esc(SITE_NAME)}은 국내 라면을 한곳에 모아 같은 잣대로 맛을 기록하고, 먹어 본 사람들의 기록으로 순위를 매기는 라면 도감이에요.</p></div>
</section>
<section class="sec" aria-labelledby="h-what">${secHead(`${SITE_NAME}에서 할 수 있는 일`, '', 'h-what')}
<div class="feature-grid">
<a class="feature" href="/ramen/">${icon('i-book')}<b>라면 도감</b><span>라면 하나에 페이지 하나. 회사, 형태, 조리 방식, 출시, 판매처를 한눈에.</span></a>
<a class="feature" href="/record/">${icon('i-plus')}<b>한 그릇 기록</b><span>별점과 ‘또 먹을래요’, 맛 지도 여덟 칸, 끓인 방법과 넣은 재료.</span></a>
<a class="feature" href="/rank/">${icon('i-trophy')}<b>라면 랭킹</b><span>종합, 종류별, 급상승, 신상, 맛 기준, 매니아 픽. 계산식은 모두 공개.</span></a>
<a class="feature" href="/lab/">${icon('i-flask')}<b>취향실험실</b><span>맛 지도, 라면 비교, 라면 월드컵, 조리 타이머, 물 양 계산기.</span></a>
<a class="feature" href="/club/">${icon('i-chat')}<b>후루룩클럽</b><span>조합·레시피, 시식 후기, 취향 투표, 시식회와 번개.</span></a>
<a class="feature" href="/shop/">${icon('i-cart')}<b>라면몰</b><span>랭킹 순서대로 진열한 라면을 쿠팡에서 바로 살 수 있어요.</span></a>
</div>
</section>
<section class="sec" aria-labelledby="h-pr">${secHead('네 가지 약속', '', 'h-pr')}${promisesHTML()}</section>
<section class="sec" aria-labelledby="h-data">${secHead('정보는 이렇게 모아요', '', 'h-data')}
<div class="prose">${ul([
    '라면 이름, 회사, 출시 시기, 판매처 같은 기본 정보는 제조사 발표와 언론 기사로 확인한 것만 적어요. 확인하지 못한 칸은 비워 두고 ‘확인 중’으로 보여 드려요.',
    '스코빌 지수는 제조사나 판매처가 밝힌 값만 출처와 함께 적어요.',
    '맛 지도와 별점은 회원들이 남긴 기록으로만 계산해요. 편집부가 대신 점수를 매기지 않아요.',
    '라면 그림은 세 가지예요. ‘AI 조리 예시’라고 적힌 그림은 실제 사진 없이 AI로 새로 만든 조리 예시라 실제 제품과 다를 수 있어요. 제품 실물 사진은 권리자에게 허락을 받은 것만 출처와 함께 싣고, 둘 다 없으면 조리 방식을 보여 주는 예시 그림을 써요.',
    `틀린 정보를 보면 페이지 아래 ‘틀린 정보 알려 주기’로 알려 주세요.`,
  ])}</div>
</section>
<section class="sec" aria-labelledby="h-pt">${secHead('함께 일하기', '', 'h-pt')}<p>라면 회사와 브랜드, 행사·미디어와의 제휴는 <a href="/partner/">제휴·협찬 안내</a>에서 받아요. 대가를 받은 글과 기록에는 모두 표시를 붙이고, 랭킹 계산에서는 빼요.</p></section>
<section class="sec about-cta"><h2>오늘 먹은 라면부터 남겨 볼까요?</h2><p><a class="btn btn-main btn-lg" href="/record/">${icon('i-plus')}한 그릇 기록</a> <a class="btn btn-line btn-lg" href="/ramen/">라면 도감 보기</a></p></section>
</div>`;
  return layout({ title: `${SITE_NAME} 소개 | ${cfg.tagline}`, description: `${SITE_NAME}은 국내 라면을 한곳에 모아 같은 잣대로 맛을 기록하고, 먹어 본 사람들의 기록으로 순위를 매기는 라면 도감이에요.`, path: '/about/', body });
}

function legalPage(p, title, lead, sections) {
  const body = `<div class="wrap wrap-narrow prose">
${crumbs([['/', SITE_NAME], [p, title]])}
<h1>${esc(title)}</h1>
<p class="lead">${lead}</p>
${sections.map(([h, inner]) => `<h2>${esc(h)}</h2>${inner}`).join('\n')}
</div>`;
  return layout({ title: `${title} | ${SITE_NAME}`, description: `${SITE_NAME} ${title}`, path: p, body });
}
const contactLine = () => (cfg.privacyEmail || cfg.contactEmail ? `이메일 ${esc(cfg.privacyEmail || cfg.contactEmail)} 또는 <a href="/contact/">문의하기</a>` : '<a href="/contact/">문의하기</a> 페이지');
export function termsPage() {
  return legalPage('/terms/', '이용약관', `시행일: ${today}. ${esc(OPERATOR)}(이하 ‘운영자’)이 운영하는 ${esc(SITE_NAME)}을 이용할 때의 약속이에요.`, [
    ['1. 서비스', ul([`${esc(SITE_NAME)}은 라면 정보(라면 도감), 회원 기록(한 그릇 기록), 랭킹, 커뮤니티(후루룩클럽), 쇼핑 연결(라면몰)을 제공해요.`, '라면 정보는 확인한 범위에서 적지만, 제조사 사정으로 바뀔 수 있어요. 구매 전에는 상품 페이지와 포장의 안내를 확인해 주세요.'])],
    ['2. 회원', ul(['만 14세 이상이면 가입할 수 있어요.', '아이디와 비밀번호는 본인이 관리해요. 다른 사람에게 알려 생긴 문제는 책임지기 어려워요.', '언제든 내 도감 > 설정에서 탈퇴할 수 있어요.'])],
    ['3. 회원이 올린 글과 기록', ul(['글과 기록의 권리는 쓴 사람에게 있어요. 다만 운영자는 서비스 안에서 보여 주고 랭킹을 계산하는 데 쓸 수 있어요.', '탈퇴해도 남긴 글과 기록은 ‘탈퇴한 회원’ 이름으로 남아요. 지우고 싶다면 탈퇴 전에 직접 지워 주세요. 레시피 자랑에 올린 레시피와 사진, 후기는 탈퇴할 때 함께 지워요.', '사진은 직접 찍은 것만 올려 주세요. 다른 사람의 사진이나 얼굴이 알아보이는 사진은 가릴 수 있어요.', '법을 어기거나 이용 규칙에 맞지 않는 글은 알리지 않고 가리거나 지울 수 있어요.'])],
    ['4. 랭킹', ul(['랭킹은 공개한 평가 기준대로 계산해요. 운영자는 손으로 순위를 고치지 않고, 돈을 받고 순위를 바꾸지 않아요.', '여러 계정으로 순위를 조작하는 등 부정한 기록은 지우고 이용을 제한할 수 있어요.'])],
    ['5. 쇼핑 연결', ul(['라면몰과 라면 페이지의 구매 버튼은 쿠팡으로 연결돼요. 주문, 결제, 배송, 환불은 쿠팡과 판매자의 약관을 따라요.', '구매 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'])],
    ['6. 책임', ul(['맛 기록은 회원 개인의 느낌이에요. 알레르기와 건강에 관한 판단은 제품 포장의 표시를 따라 주세요.', '서비스 점검이나 장애로 잠시 쓸 수 없을 때가 있어요.'])],
    ['7. 문의', `<p>${contactLine()}로 알려 주세요.</p>`],
  ]);
}
export function privacyPage() {
  return legalPage('/privacy/', '개인정보처리방침', `시행일: ${today}. ${esc(OPERATOR)}은 필요한 정보만 받고, 받은 정보는 아래 목적에만 써요.`, [
    ['1. 받는 정보와 쓰는 곳', `<table class="tbl"><thead><tr><th>언제</th><th>받는 정보</th><th>쓰는 곳</th><th>보관</th></tr></thead><tbody>
<tr><td>회원가입</td><td>아이디, 닉네임, 비밀번호(복원할 수 없게 바꿔 저장), 지역(선택)</td><td>로그인, 기록과 글 관리</td><td>탈퇴할 때까지</td></tr>
<tr><td>기록·글 작성</td><td>한 그릇 기록, 게시글, 댓글, 투표, 모임 참여</td><td>서비스 제공, 랭킹 계산</td><td>지울 때까지 (탈퇴 뒤에도 ‘탈퇴한 회원’으로 남음)</td></tr>
<tr><td>레시피 자랑</td><td>레시피 글, 사진, 따라 해 본 후기, 좋아요·저장</td><td>레시피 보여 주기, 공유 미리보기</td><td>지울 때까지 (탈퇴하면 레시피·사진·후기를 함께 지움)</td></tr>
<tr><td>문의</td><td>이름, 이메일, 연락처(선택), 문의 내용</td><td>답변</td><td>처리 후 1년</td></tr>
<tr><td>제휴·협찬 제안</td><td>회사·단체 이름, 담당자 이름, 부서·직함(선택), 이메일, 연락처(선택), 웹사이트(선택), 제안 내용</td><td>제안 검토와 회신, 협의</td><td>처리 후 1년</td></tr>
<tr><td>방문 통계</td><td>브라우저에 저장한 무작위 방문 번호, 본 페이지, 머문 시간, 들어온 경로, 기기 종류</td><td>서비스 개선</td><td>400일</td></tr>
</tbody></table>
<p>사진은 올리기 전에 브라우저에서 크기를 줄이고, 찍은 위치와 기기 정보(EXIF)를 지운 뒤 저장해요.</p>
<p>IP 주소는 하루마다 바뀌는 값으로 바꿔 짧은 시간의 반복 요청을 막는 데만 쓰고, 원래 주소는 저장하지 않아요.</p>
${cfg.kpiBeacon ? '<p>방문 통계 일부는 운영자가 함께 운영하는 사이트들의 통합 방문 집계(choisijun.com)로도 보내요. 본 페이지 주소, 들어온 사이트, 머문 시간, 구매 버튼을 누른 횟수만 보내고 이름, 연락처, 입력한 내용, IP 주소, 쿠키는 보내지 않아요. 아래 버튼으로 방문 통계를 끄면 함께 꺼져요.</p>' : ''}
<p><button type="button" class="btn btn-line" data-notrack>이 브라우저의 방문 통계 끄기</button></p>`],
    ['2. 다른 곳에 주는 정보', '<p>받은 정보를 다른 회사에 팔거나 주지 않아요. 라면몰의 구매 버튼을 누르면 쿠팡으로 이동하고, 그 뒤의 정보 처리는 쿠팡의 방침을 따라요.</p>'],
    ['3. 맡겨서 처리하는 일', ul(['Cloudflare: 사이트 운영과 데이터·사진 저장 (Cloudflare Pages, D1, R2)'])],
    ['4. 내 정보 보기와 지우기', ul(['내 도감 > 설정에서 닉네임, 지역, 소개를 고치고 비밀번호를 바꿀 수 있어요.', '탈퇴하면 아이디, 비밀번호, 지역, 소개를 바로 지워요.', `그 밖의 요청은 ${contactLine()}로 보내 주세요.`])],
    ['5. 쿠키', '<p>로그인을 유지하는 쿠키(mm_sid) 하나만 써요. 광고용 쿠키는 쓰지 않아요.</p>'],
    ['6. 개인정보 보호 책임자', `<p>${esc(cfg.privacyOfficer || OPERATOR)} · ${contactLine()}</p>`],
  ]);
}

export function contactPage() {
  const KINDS = { ramen: '라면 추가·정보 수정 요청', bug: '오류·불편 신고', account: '회원·계정 문의', privacy: '개인정보 문의', etc: '그 밖의 문의' };
  const body = `<div class="wrap wrap-narrow">
${crumbs([['/', SITE_NAME], ['/contact/', '문의하기']])}
<section class="page-head page-head-sm"><h1>문의하기</h1><p>라면 정보 수정 요청, 오류 신고, 회원·개인정보 문의를 받아요. 영업일 기준 3일 안에 이메일로 답할게요.</p></section>
<a class="notice notice-link" href="/partner/"><b>제휴·협찬·광고 제안은 따로 받아요</b><span>신제품 정보 등록, 시식단, 콘텐츠 협업, 행사, 라면몰 제휴는 제휴·협찬 안내에서 할 수 있는 일을 보고 제안해 주세요. →</span></a>
<form class="contact-form" data-contact>
<label class="field"><span>문의 종류</span><select name="kind" required><option value="">골라 주세요</option>${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
<div class="field-row"><label class="field"><span>이름 (담당자)</span><input name="name" maxlength="40" required autocomplete="name"></label><label class="field"><span>회사·단체 (선택)</span><input name="org" maxlength="60" autocomplete="organization"></label></div>
<div class="field-row"><label class="field"><span>이메일</span><input type="email" name="email" maxlength="120" required autocomplete="email"></label><label class="field"><span>연락처 (선택)</span><input name="phone" maxlength="30" autocomplete="tel"></label></div>
<label class="field"><span>제목</span><input name="title" maxlength="80"></label>
<label class="field"><span>내용</span><textarea name="message" rows="7" maxlength="3000" required></textarea></label>
<label class="check"><input type="checkbox" name="agree" required><span>답변을 위해 이름, 이메일, 연락처를 받고 1년 동안 보관하는 데 동의해요. <a href="/privacy/">개인정보처리방침</a></span></label>
<label class="hp" aria-hidden="true">비워 두세요<input name="website" tabindex="-1" autocomplete="off"></label>
<p class="form-msg" role="status" aria-live="polite"></p>
<button class="btn btn-main btn-lg" type="submit">보내기</button>
</form>
</div>`;
  return layout({ title: `문의하기 | ${SITE_NAME}`, description: `${SITE_NAME}에 문의하는 곳이에요. 도감의 틀린 라면 정보 수정 요청, 새 라면 제보, 화면 오류 신고, 회원 계정과 개인정보 문의를 받아요.`, path: '/contact/', body });
}

// ---------- 운영 관리 ----------
export function adminPage() {
  const NAV = [
    ['', [['home', '대시보드']]],
    ['지표', [['kpi/overview', '한눈에 보기'], ['kpi/content', '페이지·라면'], ['kpi/traffic', '유입 경로'], ['kpi/shop', '구매·전환'], ['kpi/engage', '검색·참여'], ['kpi/live', '실시간']]],
    ['운영', [['content', '원고 관리'], ['photos', '라면 사진'], ['reports', '제보·오류', 'reports'], ['inquiries', '문의함', 'inquiries'], ['proposals', '제휴·협찬', 'proposals'], ['community', '커뮤니티', 'flags'], ['demo', '시험 데이터']]],
    ['라면몰', [['shop', '쇼핑 링크'], ['coupang', '쿠팡 실적 입력']]],
    ['설정', [['settings', '설정·도움말']]],
  ];
  const panels = ['home', 'kpi-overview', 'kpi-content', 'kpi-traffic', 'kpi-shop', 'kpi-engage', 'kpi-live', 'content', 'photos', 'reports', 'inquiries', 'proposals', 'community', 'demo', 'shop', 'coupang', 'settings'];
  const body = `<section class="adm" data-admin data-repo="${esc(cfg.githubRepo || '')}" data-branch="${esc(cfg.githubBranch || 'main')}">
<div class="adm-login" data-login>
<p class="brand">${'<span class="brand-mark"><span class="brand-t">' + esc(SITE_NAME) + '</span><i class="brand-dot"></i></span>'}</p>
<h1 class="page-title">운영 관리</h1>
<p class="muted">Cloudflare에 넣어 둔 관리자 비밀번호(ADMIN_PASSWORD)를 입력하세요.</p>
<form class="admin-form" data-login-form>
<label class="field"><span>관리자 비밀번호</span><input type="password" name="pw" autocomplete="current-password" required></label>
<label class="check"><input type="checkbox" name="remember"><span>이 기기에서 7일 동안 로그인 유지</span></label>
<button class="btn btn-main" type="submit">들어가기</button>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</div>
<div class="adm-app" data-body hidden>
<aside class="adm-side">
<p class="adm-brand"><b>${esc(SITE_NAME)}</b> 운영 관리</p>
<nav class="adm-nav" aria-label="관리 메뉴">
${NAV.map(([group, items]) => `${group ? `<p class="adm-group">${group}</p>` : ''}${items.map(([r, label, badge]) => `<a href="#/${r}" data-route="${r}">${label}${badge ? `<span class="adm-count" data-count="${badge}" hidden></span>` : ''}</a>`).join('')}`).join('\n')}
</nav>
<div class="adm-side-foot"><a href="/" target="_blank" rel="noopener">사이트 열기</a><button type="button" class="link-btn" data-logout>로그아웃</button></div>
</aside>
<div class="adm-main">
<header class="adm-top"><div><p class="adm-crumb" data-crumb></p><h1 class="adm-title" data-title>대시보드</h1></div><div class="adm-period" data-period hidden></div></header>
${panels.map((id) => `<section class="adm-panel" id="a-${id}" hidden></section>`).join('\n')}
</div>
</div>
</section>`;
  return layout({ title: `운영 관리 - ${SITE_NAME}`, description: '운영 관리 화면', path: '/admin/', body, noindex: true, scripts: ['admin.js'], bodyClass: 'admin-page', bare: true });
}

export function notFoundPage() {
  const body = `<div class="wrap wrap-narrow nf">
${img('broth-clear', '맑은 국물 라면 한 그릇', 'nf-pic', true)}
<h1>찾는 페이지가 없어요</h1>
<p>주소가 바뀌었거나 지워진 페이지예요. 라면 이름으로 찾아보세요.</p>
<form class="hero-search" action="/ramen/" role="search">${icon('i-search')}<input type="search" name="q" placeholder="라면 찾기" aria-label="라면 찾기"><button class="btn btn-ink" type="submit">찾기</button></form>
<p><a class="btn btn-line" href="/">처음 화면으로</a></p>
</div>`;
  return layout({ title: `페이지를 찾을 수 없어요 | ${SITE_NAME}`, description: '찾는 페이지가 없어요', path: '/404.html', body, noindex: true });
}
export function offlinePage() {
  const body = `<div class="wrap wrap-narrow nf"><h1>인터넷에 연결되지 않았어요</h1><p>연결되면 다시 열어 주세요. 조리 타이머는 한 번 열어 둔 페이지라면 그대로 쓸 수 있어요.</p><p><a class="btn btn-main" href="/lab/timer/">조리 타이머</a></p></div>`;
  return layout({ title: `연결 안 됨 | ${SITE_NAME}`, description: '오프라인', path: '/offline/', body, noindex: true });
}

export { POST_CATS };
