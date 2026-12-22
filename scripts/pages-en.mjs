// 영어 안내 한 장: 한국 라면 이름·맵기·끓이는 법 (/en/)
// 한국 라면을 영어로 찾는 사람과 AI 검색을 위한 요약이에요. 숫자는 도감과 라면 상식 원고에서 뽑아요.
import { RAMEN, BY, SITE_NAME, abs, esc, layout, crumbs, crumbLd, secHead, moreLink } from './lib.mjs';
import { COOK } from './pages-guide.mjs';
import { faqLd } from './lab-text.mjs';

const EN = [
  ['shin-ramyun', 'Shin Ramyun', 'Spicy beef broth'], ['shin-ramyun-the-red', 'Shin Ramyun The Red', 'Hotter version of Shin'], ['shin-ramyun-gun', 'Shin Ramyun Light (air-dried)', 'Shin broth with non-fried noodles'], ['shin-ramyun-toomba-bag', 'Shin Ramyun Toomba', 'Creamy, brothless'],
  ['jin-ramen-hot', 'Jin Ramen Spicy', 'Beef broth, medium heat'], ['jin-ramen-mild', 'Jin Ramen Mild', 'Beef broth, mild'], ['samyang-ramen', 'Samyang Ramen', "Korea's first instant ramen, 1963"], ['ansung-tangmyun', 'Ansung Tangmyun', 'Soybean-paste style broth'],
  ['neoguri', 'Neoguri Spicy', 'Thick udon-style noodles, seafood broth'], ['chapagetti', 'Chapagetti', 'Black bean sauce, brothless'], ['buldak', 'Buldak Hot Chicken Ramen', 'Very spicy stir-fried noodles'], ['carbo-buldak', 'Carbonara Buldak', 'Creamy, milder Buldak'], ['haek-buldak', '2x Spicy Buldak', 'Extra-hot Buldak'],
  ['yeol-ramen', 'Yeul Ramen', 'Hot, clean broth'], ['sesame-ramen', 'Sesame Ramen', 'Spicy broth with sesame and egg'], ['jin-jjamppong', 'Jin Jjambbong', 'Smoky seafood soup'], ['teumsae-ramen', 'Teumsae Ramen', 'Very spicy broth'], ['king-king-lid', 'King Lid Extra Hot (King Ttukkeong)', 'Very spicy big cup'],
  ['yukgaejang-sabalmyun', 'Yukgaejang Bowl Noodle', 'Classic small bowl, spicy beef'], ['paldo-bibimmyeon', 'Paldo Bibim Men', 'Cold noodles, sweet and spicy sauce'], ['sari-gomtang', 'Sari Gomtang', 'Mild ox-bone broth'],
];
const MK = { nongshim: 'Nongshim', ottogi: 'Ottogi', samyang: 'Samyang', paldo: 'Paldo', harim: 'Harim' };
const FM = { bag: 'Bag', cup: 'Cup', bigcup: 'Big cup' };
const HT = { 0: 'Mild', 1: 'Medium', 2: 'Very spicy' };
const TIME = { '4분 30초': '4 min 30 sec', '5분': '5 min', '3분 30초': '3 min 30 sec', '4분': '4 min' };
const n = (x) => x.toLocaleString('en-US');

export function enPage() {
  const list = EN.filter(([s]) => BY[s]);
  const row = ([s, en, note]) => {
    const r = BY[s], c = COOK[s];
    const cook = c && /ml/.test(c.water) ? `${c.water.replace(/[^0-9a-z]/g, '')}${TIME[c.time] ? `, ${TIME[c.time]}` : ''}` : r.f !== 'bag' ? 'Fill to the line' : 'See package';
    return `<tr><th scope="row"><a href="/ramen/${s}/">${esc(en)}</a><br><span lang="ko">${esc(r.n)}</span><br><span>${MK[r.m] || esc(r.maker)}${FM[r.f] ? `, ${FM[r.f].toLowerCase()}` : ''}</span></th><td>${esc(note)}</td><td>${r.hot != null ? HT[r.hot] : '-'}${r.shu ? `<br><b class="nw">${n(r.shu.v)} SHU</b>` : ''}</td><td>${cook}</td></tr>`;
  };
  const kr = RAMEN.filter((r) => r.co === 'kr').length;
  const shu = (s) => n(BY[s].shu.v);
  const faq = [
    ['What is the most popular ramen in Korea?', 'Shin Ramyun by Nongshim. It held 16.4% of retail ramen sales in 2025, followed by Chapagetti (8.9%), Jin Ramen (7.8%) and Buldak (7.4%), according to a survey by the Korean agriculture ministry and aT.'],
    ['How spicy is Shin Ramyun compared with Buldak?', `Shin Ramyun is listed at ${shu('shin-ramyun')} SHU and Buldak Hot Chicken Ramen at ${shu('buldak')} SHU. Buldak also feels hotter because the sauce coats the noodles instead of being diluted in broth.`],
    ['Which Korean ramen is not spicy?', 'Jin Ramen Mild, Sari Gomtang (ox-bone broth), Neoguri Mild and Chapagetti (black bean sauce) are good mild choices. On the package, look for the word 순한맛 (mild taste).'],
    ['How much water do I need for Korean ramen?', 'Most soup-type bags use 500 to 550 ml per bag. Shin Ramyun is 550 ml for 4 minutes 30 seconds, and Jin Ramen Spicy is 500 ml. For two bags, use about 850 to 880 ml, not double.'],
    ['Can I microwave Korean cup ramen?', "Only if the cup is marked 전자레인지용 (microwave safe). Otherwise move the noodles to a microwave-safe bowl, and always remove the foil lid."],
    ['Is ramyeon the same as ramen?', 'In Korea, ramyeon (라면) means instant noodles. Fresh Japanese-style noodle soup is usually called ramen (라멘).'],
  ];
  const path = '/en/';
  const title = 'Korean Ramen Guide: Names, Spice Levels, How to Cook';
  const description = `A plain guide to Korean instant ramen (ramyeon): English and Korean names, Scoville heat levels, water and cooking time for ${list.length} popular products, plus how to read the package.`;
  const body = `<div class="wrap en-page">
${crumbs([['/', SITE_NAME], [path, 'Korean ramen guide']])}
<section class="page-head"><div><p class="kicker">Myeonmyeon (면면), Korean ramen encyclopedia</p><h1>Korean ramen guide: names, spice levels and how to cook</h1>
<p>Myeonmyeon catalogs ${kr} Korean instant noodles and ${RAMEN.length - kr} from other countries. This page covers the ones you are most likely to meet in a Korean store. The linked product pages are in Korean.</p>
<div class="answer-box"><p class="answer-label">Short answer</p><p class="answer-text">New to Korean ramen? Start with Shin Ramyun (${shu('shin-ramyun')} SHU) for a spicy soup, Jin Ramen Mild for a gentle one, Chapagetti for a sweet-savory black bean noodle, and Buldak (${shu('buldak')} SHU) only if you like real heat.</p></div></div></section>
<section class="sec" aria-labelledby="h-list">
${secHead(`${list.length} popular Korean ramen, compared`, moreLink('/ramen/', 'Full list (Korean)'), 'h-list')}
<div class="table-wrap"><table class="stable stable-en"><caption>SHU values are figures published by makers or Korean news outlets. Spice class is our own.</caption><thead><tr><th scope="col">Name</th><th scope="col">Style</th><th scope="col">Heat</th><th scope="col">Water, time</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>
</section>
<section class="sec" aria-labelledby="h-read">
${secHead('How to read the package', '', 'h-read')}
<ul class="list">
<li><b lang="ko">매운맛</b> spicy, <b lang="ko">순한맛</b> mild, <b lang="ko">약간매운맛</b> slightly spicy</li>
<li><b lang="ko">봉지</b> bag, <b lang="ko">컵</b> cup, <b lang="ko">큰사발 / 큰컵</b> big bowl or big cup</li>
<li><b lang="ko">볶음면</b> stir-fried (drain the water), <b lang="ko">비빔면</b> cold mixed noodles (rinse in cold water), <b lang="ko">짜장</b> black bean sauce, <b lang="ko">짬뽕</b> spicy seafood soup</li>
<li><b lang="ko">건면</b> air-dried, not fried, <b lang="ko">소비기한</b> use-by date, <b lang="ko">조리법</b> cooking directions</li>
<li><b lang="ko">전자레인지용</b> microwave safe</li>
</ul>
</section>
<section class="sec" aria-labelledby="h-cook">
${secHead('How to cook a bag of soup ramen', '', 'h-cook')}
<ol class="list list-n">
<li>Boil 500 to 550 ml of water (about three small paper cups).</li>
<li>Add the noodles, soup powder and dried vegetables together.</li>
<li>Boil for the time on the package, usually 4 to 5 minutes. Lift the noodles a few times so they stay springy.</li>
<li>Drop in an egg about one minute before the end, and add green onion.</li>
</ol>
<p>For Chapagetti and Buldak, boil the noodles in 600 ml for 5 minutes, drain all but about 8 spoonfuls of water, then mix in the sauce.</p>
</section>
<section class="sec" aria-labelledby="h-more">
${secHead('More on Myeonmyeon (in Korean)', '', 'h-more')}
<nav class="pill-links"><a class="pill" href="/lab/heat/">Scoville ranking</a><a class="pill" href="/guide/best-selling/">Best-selling ramen</a><a class="pill" href="/ramen/cvs/">Convenience store exclusives</a><a class="pill" href="/guide/combos/">Popular ramen combos</a><a class="pill" href="/guide/water-time/">Water and time table</a><a class="pill" href="/story/kinds/">Types of ramen</a><a class="pill" href="/world/best/">Top 10 ramen lists</a></nav>
</section>
<section class="sec faq" aria-labelledby="h-faq">
${secHead('Frequently asked questions', '', 'h-faq')}
${faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
</section>
</div>`;
  const jsonld = [crumbLd([['/', SITE_NAME], [path, 'Korean ramen guide']]), {
    '@context': 'https://schema.org', '@type': 'Article', headline: title, description, inLanguage: 'en', dateModified: '%%MOD%%', mainEntityOfPage: abs(path), image: abs('/assets/img/og.png'),
    author: { '@type': 'Organization', name: 'Myeonmyeon', url: abs('/') }, publisher: { '@type': 'Organization', name: 'Myeonmyeon', url: abs('/'), logo: { '@type': 'ImageObject', url: abs('/assets/img/icon-512.png') } },
  }, faqLd(faq)];
  return layout({ title: `${title} | Myeonmyeon`, description, path, body, jsonld, lang: 'en', ogType: 'article', ogAlt: 'Myeonmyeon, Korean ramen guide' });
}
