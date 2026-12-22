// 시리즈 페이지: '신라면 종류와 차이'처럼 이름이 같은 식구 라면을 한 표로 비교해요 (/ramen/series/{id}/)
// 이름 모음 페이지: 도감에 실린 모든 라면 이름을 글자로만 모아 둬요 (/ramen/names/)
// 표와 숫자는 도감 자료(content/ramen.json)에서 뽑고, 소개 글만 아래에 적어요.
import {
  RAMEN, BY, MAKERS, COUNTRIES, SITE_NAME, abs, esc, layout, crumbs, crumbLd, secHead, moreLink, ramenGrid, WAVE,
  collator, releaseKey, yearText, josa,
} from './lib.mjs';
import { STYLES, FORMS, HOTS } from '../server/catalog-data.js';

const jo = (word, a, b) => josa(word, a, b).slice(String(word).length); // 조사만
const num = (n) => n.toLocaleString('ko-KR');
const starts = (m, re) => RAMEN.filter((r) => r.m === m && re.test(r.n)).map((r) => r.s);

// id: 주소, n: 시리즈 이름, list: 도감 주소, main: 기준이 되는 라면, lead: 소개, pick: [이럴 때, 라면 주소, 이유]
const RAW = [
  { id: 'shin', n: '신라면', main: 'shin-ramyun', list: starts('nongshim', /^신라면/),
    lead: '신라면은 1986년에 나온 농심의 매운 국물 라면이에요. 더 매운 더 레드, 기름에 튀기지 않은 건면, 닭고기 육수를 쓴 골드, 크림 소스 볶음면인 툼바까지 식구가 늘었어요.',
    pick: [['더 매운 국물이 좋을 때', 'shin-ramyun-the-red', '스코빌 지수가 신라면(3,400 SHU)의 두 배가 넘는 7,500 SHU예요.'], ['튀기지 않은 면을 찾을 때', 'shin-ramyun-gun', '면을 기름에 튀기지 않고 말려서 만들었어요.'], ['국물 없이 부드럽게 먹고 싶을 때', 'shin-ramyun-toomba-bag', '크림 소스에 신라면의 매운맛을 섞은 볶음면이에요.']] },
  { id: 'buldak', n: '불닭볶음면', main: 'buldak', list: starts('samyang', /불닭/),
    lead: '불닭볶음면은 2012년에 나온 삼양식품의 매운 볶음면이에요. 크림과 치즈로 매운맛을 눌러 준 제품, 더 맵게 만든 핵불닭, 국물로 먹는 불닭볶음탕면으로 나뉘어요.',
    pick: [['불닭이 처음일 때', 'carbo-buldak', '알려진 스코빌 지수가 2,400 SHU로 불닭볶음면(4,404 SHU)의 절반 조금 넘어요.'], ['더 매운 걸 찾을 때', 'haek-buldak', '1만 SHU로 불닭볶음면의 두 배가 넘어요.'], ['국물이 먹고 싶을 때', 'buldak-bokkeum-tangmyun', '불닭 맛을 닭볶음탕처럼 국물로 즐기는 제품이에요.']] },
  { id: 'jin', n: '진라면', main: 'jin-ramen-hot', list: starts('ottogi', /^진라면/),
    lead: '진라면은 1988년에 나온 오뚜기의 국물 라면이에요. 순한맛, 약간매운맛, 매운맛 세 가지 맵기가 있고, 맛마다 봉지·컵·용기가 따로 있어요.',
    pick: [['매운 걸 못 먹을 때', 'jin-ramen-mild', '편집부 분류로 순한 편이에요.'], ['순한맛은 심심하고 매운맛은 부담될 때', 'jin-ramen-medium', '순한맛과 매운맛 사이의 맵기로 만든 제품이에요.'], ['얼큰한 국물이 좋을 때', 'jin-ramen-hot', '오뚜기는 매운맛의 스코빌 지수를 2,000에서 3,000 SHU로 높였다고 설명했어요.']] },
  { id: 'chapagetti', n: '짜파게티', main: 'chapagetti', list: starts('nongshim', /짜파게티/),
    lead: '짜파게티는 1984년에 나온 농심의 짜장라면이에요. 매운맛을 더한 사천짜파게티와 진한 짜장 맛을 내세운 더블랙이 있고, 큰사발과 작은 범벅 컵도 있어요.',
    pick: [['매콤한 짜장이 당길 때', 'sacheon-chapagetti', '고추기름을 더한 짜파게티로 2004년에 나왔어요.'], ['더 진한 짜장을 찾을 때', 'chapagetti-the-black', '짜파게티보다 진한 짜장 맛을 내세운 제품이에요.'], ['뜨거운 물만 부어 먹을 때', 'chapagetti-big-bowl', '1992년에 나온 큰 용기 제품이에요.']] },
  { id: 'neoguri', n: '너구리', main: 'neoguri', list: starts('nongshim', /너구리/),
    lead: '너구리는 굵은 면과 다시마로 알려진 농심의 해물 우동 라면이에요. 1982년 11월에 순한 맛이 먼저 나왔고, 1983년 2월에 얼큰한 맛이 뒤따랐어요.',
    pick: [['얼큰한 해물 국물이 좋을 때', 'neoguri', '봉지 조리법은 물 550ml에 5분이에요.'], ['맵지 않은 우동 국물이 좋을 때', 'neoguri-mild', '맵지 않은 국물에 굵은 면과 다시마가 들어 있어요.'], ['컵으로 넉넉히 먹고 싶을 때', 'neoguri-big-bowl', '너구리를 큰 용기에 담은 제품이에요.']] },
  { id: 'cupnoodle', n: '오뚜기 컵누들', short: '컵누들', main: 'cup-noodle-spicy', list: starts('ottogi', /컵누들/),
    lead: '컵누들은 밀가루 면 대신 당면이나 쌀국수를 쓴 오뚜기의 컵라면이에요. 우동맛과 매콤한맛 같은 기본 맛부터 마라탕, 쌀국수, 당을 줄인 볶음면까지 종류가 많아요. 일본 닛신 컵누들과는 이름만 같은 다른 회사 제품이에요.',
    pick: [['맵지 않은 국물이 좋을 때', 'cup-noodle-udon', '우동 국물 맛 당면이에요.'], ['얼큰한 국물이 좋을 때', 'cup-noodle-spicy', '컵누들의 기본이 되는 매콤한 맛이에요.'], ['양이 모자랄 때', 'big-cup-noodle-spicy', '같은 매콤한맛을 큰 컵에 담은 제품이에요.']] },
  { id: 'noodlefit', n: '누들핏', main: 'noodlefit-yukgaejang', list: starts('nongshim', /^누들핏/),
    lead: '누들핏은 농심이 열량을 낮춰 만든 컵 제품이에요. 육개장사발면, 김치사발면, 새우탕, 튀김우동처럼 익숙한 컵라면 맛을 옮겼고, 누들핏W에는 중국식 짬뽕과 마라탕이 있어요.',
    pick: [['맵지 않은 맛을 찾을 때', 'noodlefit-tempura-udon', '튀김우동을 바탕으로 맛을 냈어요.'], ['얼큰한 컵라면 맛이 좋을 때', 'noodlefit-yukgaejang', '육개장 사발면을 바탕으로 맛을 냈어요.'], ['국물 없이 먹고 싶을 때', 'noodlefit-chapaguri', '짜파구리를 바탕으로 맛을 냈어요.']] },
  { id: 'jinjjamppong', n: '진짬뽕', main: 'jin-jjamppong', list: starts('ottogi', /진짬뽕/),
    lead: '진짬뽕은 2015년에 나온 오뚜기의 짬뽕 라면이에요. 굵은 면과 불맛을 낸 기름 스프가 들어 있고, 굴 맛과 크림 맛, 새우를 더한 컵으로 넓어졌어요.',
    pick: [['기본 짬뽕 맛을 찾을 때', 'jin-jjamppong', '알려진 스코빌 지수는 3,000 SHU예요.'], ['부드러운 짬뽕이 좋을 때', 'cream-jin-jjamppong', '진짬뽕에 크림 맛을 더한 제품이에요.'], ['가볍게 먹고 싶을 때', 'cup-noodle-jin-jjamppong', '진짬뽕 맛을 당면 컵누들로 옮긴 제품이에요.']] },
  { id: 'samyang', n: '삼양라면', main: 'samyang-ramen', list: starts('samyang', /삼양라면/),
    lead: '삼양라면은 1963년에 나온 국내 첫 인스턴트 라면이에요. 기본 맛과 매운맛 두 갈래이고, 봉지와 큰컵, 작은 컵이 있어요.',
    pick: [['원래 맛이 궁금할 때', 'samyang-ramen', '1963년에 처음 나온 바로 그 이름의 라면이에요.'], ['더 얼큰한 맛을 찾을 때', 'samyang-ramen-hot', '알려진 스코빌 지수는 3,000 SHU예요.']] },
  { id: 'yeol', n: '열라면', main: 'yeol-ramen', list: RAMEN.filter((r) => ['ottogi', 'seven'].includes(r.m) && /열라면/.test(r.n) && !/로열/.test(r.n)).map((r) => r.s),
    lead: '열라면은 매운맛을 앞세운 오뚜기의 국물 라면이에요. 마늘과 후추 맛을 더한 마열라면, 더 매운 더핫 열라면이 있고 편의점 단독 제품과 컵누들로도 나왔어요.',
    pick: [['순두부와 함께 끓일 때', 'yeol-ramen', '순두부 열라면에 쓰는 기본 라면이에요.'], ['가장 매운 열라면을 찾을 때', 'the-hot-yeol-ramen', '오뚜기 발표로 7,500 SHU예요.'], ['컵으로 먹고 싶을 때', 'yeol-ramen-bowl', '열라면을 큰 용기에 담은 제품이에요.']] },
  { id: 'teumsae', n: '틈새라면', main: 'teumsae-ramen', list: RAMEN.filter((r) => /^틈새/.test(r.n)).map((r) => r.s),
    lead: '틈새라면은 서울의 라면 가게 이름에서 온 팔도의 매운 라면이에요. 대표 제품은 빨계떡이고, 김치 맛과 고기짬뽕 맛, 맵기를 낮춘 입문용이 있어요. GS25는 팔도비빔면과 섞은 점보라면 틈새비김면을 냈어요.',
    pick: [['매운 라면을 찾아다닐 때', 'teumsae-ramen', '알려진 스코빌 지수가 9,416 SHU로 신라면의 2.8배예요.'], ['틈새라면이 처음일 때', 'teumsae-entry', '이름 그대로 맵기를 낮춘 입문용이에요.']] },
  { id: 'kinglid', n: '왕뚜껑', main: 'king-lid', list: starts('paldo', /뚜껑/),
    lead: '왕뚜껑은 1990년에 나온 팔도의 큰 용기 컵라면이에요. 넓은 뚜껑에 덜어 먹는 모양은 그대로 두고 김치, 짬뽕, 국물라볶이로 맛을 넓혔고, 매운맛을 앞세운 킹뚜껑과 끓여 먹는 대왕뚜껑도 있어요.',
    pick: [['매운 컵라면을 찾을 때', 'king-king-lid', '12,000 SHU로, 팔도는 왕뚜껑보다 약 3배 맵다고 소개했어요.'], ['분식 맛이 당길 때', 'king-lid-rabokki', '분말과 액상 소스를 넣고 물을 부어 전자레인지에 5분 돌려 먹어요.'], ['여럿이 나눠 먹을 때', 'daewang-lid', '용기째 불에 올려 끓여 먹는 큰 제품이에요.']] },
  { id: 'omori', n: '오모리 김치찌개라면', short: '오모리', main: 'gs25-omori-kimchi-jjigae', list: RAMEN.filter((r) => /^오모리/.test(r.n)).map((r) => r.s),
    lead: '오모리 김치찌개라면은 2014년에 나온 GS25 단독 라면이에요. 봉지와 용기가 있고, 볶음면과 점보도시락으로도 나왔어요.',
    pick: [['김치찌개 국물이 먹고 싶을 때', 'gs25-omori-kimchi-jjigae', '시리즈의 기본이 되는 봉지 제품이에요.'], ['국물 없이 먹고 싶을 때', 'gs25-omori-kimcheese-bokkeum', '2025년에 나온 볶음면으로, 김치찌개 맛에 치즈를 더했어요.']] },
  { id: 'ansung', n: '안성탕면', main: 'ansung-tangmyun', list: starts('nongshim', /안성탕면/),
    lead: '안성탕면은 1983년에 나온 농심의 국물 라면이에요. 된장을 넣어 국물이 구수해요. 맵지 않은 순하군, 해물 맛, 작은 컵이 있어요.',
    pick: [['구수한 국물이 좋을 때', 'ansung-tangmyun', '봉지 조리법은 물 550ml에 4분 30초예요.'], ['맵지 않은 라면을 찾을 때', 'ansung-mild', '편집부 분류로 순한 편이에요.']] },
  { id: 'yukgaejang', n: '농심 육개장', short: '육개장', main: 'yukgaejang-sabalmyun', list: starts('nongshim', /육개장/),
    lead: '육개장 사발면은 1982년에 나온 농심의 컵라면이에요. 봉지로 끓여 먹는 육개장라면, 큰사발, 열량을 낮춘 누들핏이 있어요. 오뚜기와 삼양식품에도 육개장이라는 이름의 라면이 따로 있어요.',
    pick: [['익숙한 작은 사발을 찾을 때', 'yukgaejang-sabalmyun', '1982년부터 이어진 원조 제품이에요.'], ['냄비에 끓여 먹고 싶을 때', 'yukgaejang-ramyun', '같은 이름의 봉지라면이에요.']] },
  { id: 'chamkkae', n: '참깨라면', main: 'sesame-ramen', list: starts('ottogi', /참깨/),
    lead: '참깨라면은 참깨 고명과 계란 블록이 들어간 오뚜기의 매운 국물 라면이에요. 봉지·컵·용기가 있고 볶음면과 라볶이, 컵누들로도 나왔어요.',
    pick: [['국물로 먹고 싶을 때', 'sesame-ramen', '알려진 스코빌 지수는 3,000 SHU예요.'], ['볶음면으로 먹고 싶을 때', 'sesame-ramen-bokkeum-bowl', '참깨라면을 볶음면으로 바꾼 큰 용기 제품이에요.']] },
  { id: 'maeptaeng', n: '맵탱', main: 'maeptaeng-garlic-clam', list: starts('samyang', /맵탱/),
    lead: '맵탱은 삼양식품의 매운 국물 라면 브랜드예요. 매운맛을 다섯 갈래로 나눈 스파이시 펜타곤을 포장에 붙이고, 재료에 따라 다른 매운맛을 내세워요.',
    pick: [['시원하게 매운 국물이 좋을 때', 'maeptaeng-garlic-clam', '마늘과 조개로 맛을 냈고 6,000 SHU로 알려졌어요.'], ['칼칼한 국물이 좋을 때', 'maeptaeng-cheongyang-daepa', '청양고추와 대파로 맛을 냈어요.'], ['차갑게 비벼 먹을 때', 'maeptaeng-cool-spicy-bibim-kimchi', '김치 맛 비빔장에 비벼 먹는 비빔면이에요.']] },
  { id: 'jangin', n: '더미식 장인라면', short: '장인라면', main: 'themisik-jangin', list: starts('harim', /장인라면/),
    lead: '더미식 장인라면은 2021년 10월에 나온 하림의 첫 라면이에요. 얼큰한맛과 담백한맛으로 시작해 매운 맵싸한맛과 매움주의까지 나왔어요.',
    pick: [['맵지 않은 국물이 좋을 때', 'themisik-jangin-mild', '알려진 스코빌 지수가 200 SHU로 아주 낮아요.'], ['매운 국물이 좋을 때', 'themisik-jangin-maepssa', '다섯 가지 고추로 맛을 냈고 8,000 SHU로 알려졌어요.']] },
  { id: 'baehongdong', n: '배홍동', main: 'baehongdong-bibimmyeon', list: starts('nongshim', /^배홍동/),
    lead: '배홍동은 배, 홍고추, 동치미를 넣은 소스를 쓰는 농심의 비빔면 브랜드예요. 2021년 비빔면으로 시작해 쫄면, 칼빔면, 막국수, 큰사발로 넓어졌어요.',
    pick: [['기본 비빔면을 찾을 때', 'baehongdong-bibimmyeon', '2021년에 나온 첫 제품이에요.'], ['쫄깃한 면이 좋을 때', 'baehongdong-jjoljjol', '쫄면처럼 쫄깃한 면을 배홍동 비빔장에 비벼 먹어요.'], ['뜨거운 물로 간단히 먹을 때', 'baehongdong-big-bowl', '배홍동을 큰 용기에 담은 제품이에요.']] },
  { id: 'paldobibim', n: '팔도비빔면', main: 'paldo-bibimmyeon', list: starts('paldo', /비빔면/),
    lead: '팔도비빔면은 1984년에 나온 비빔면이에요. 액상 비빔 소스로 비벼 먹고, 2022년 기준 국내 비빔면 시장 점유율 1위였어요. 더 매운 제품과 컵, 2026년에 나온 더 블루가 있어요.',
    pick: [['기본 맛을 찾을 때', 'paldo-bibimmyeon', '1984년부터 이어진 제품이에요.'], ['더 맵게 먹고 싶을 때', 'paldo-bibimmyeon-hot', '편집부 분류로 아주 매운 편이에요.']] },
  { id: 'jumbo', n: 'GS25 점보라면', short: '점보라면', main: 'gs25-paldo-jumbo-dosirak', list: ['gs25-paldo-jumbo-dosirak', 'gs25-gonggangchun', 'gs25-gonggangchun-samseon', 'gs25-gonggangchun-bul', 'gs25-gonggangchun-very-hot', 'gs25-omori-jumbo-dosirak', 'gs25-teumsae-bigim'],
    lead: '점보라면은 용기면 하나를 여덟 배 안팎으로 키운 GS25의 대용량 라면이에요. 2023년 5월 팔도점보도시락이 5만 개 한정으로 나왔다가 인기를 얻어 상시 상품이 됐고, 공간춘과 오모리, 틈새비김면으로 이어졌어요.',
    pick: [['국물 라면을 나눠 먹을 때', 'gs25-paldo-jumbo-dosirak', '시리즈의 첫 제품이에요.'], ['짜장이 좋을 때', 'gs25-gonggangchun', '점보라면 시리즈의 짜장 제품이에요.']] },
];

export const SERIES = RAW.map((s) => {
  const list = [...new Set(s.list)].map((x) => BY[x]).filter(Boolean);
  for (const x of [s.main, ...s.pick.map((p) => p[1])]) if (!list.some((r) => r.s === x)) { console.error(`[시리즈] ${s.id}: ${x}가 시리즈 목록에 없어요.`); process.exit(1); }
  const fo = { bag: 0, bigcup: 1, cup: 2 };
  list.sort((a, b) => (b.s === s.main) - (a.s === s.main) || (fo[a.f] ?? 1) - (fo[b.f] ?? 1) || (releaseKey(a) || 999999) - (releaseKey(b) || 999999) || collator.compare(a.n, b.n));
  return { ...s, short: s.short || s.n, list };
});
const OF = {};
for (const s of SERIES) for (const r of s.list) (OF[r.s] = OF[r.s] || []).push(s);
export const seriesOf = (slug) => (OF[slug] || [])[0] || null;
export const seriesHref = (s) => `/ramen/series/${s.id}/`;
export const seriesLinks = (cur = '') => `<nav class="pill-links" aria-label="라면 시리즈 비교">${SERIES.filter((s) => s.id !== cur).map((s) => `<a class="pill" href="${seriesHref(s)}">${esc(s.short)} <small>${s.list.length}</small></a>`).join('')}</nav>`;

const heatCell = (r) => (r.shu ? `${HOTS[r.hot] || ''}<br><b class="nw">${num(r.shu.v)} SHU</b>` : r.hot == null ? '미분류' : HOTS[r.hot]);
const formCount = (list) => [...Object.entries(FORMS).map(([k, v]) => [v, list.filter((r) => r.f === k).length]), ['형태 확인 중', list.filter((r) => !r.f).length]].filter(([, n]) => n);
const formText = (list) => { const fc = formCount(list); return fc.length === 1 ? `모두 ${fc[0][0]} 제품이고` : `${fc.map(([v, n]) => `${v} ${n}가지`).join(', ')}로 나뉘고`; };

function seriesFaq(s) {
  const q = [];
  const L = s.list;
  q.push([`${s.n} 종류는 몇 가지인가요?`, `면면 도감에 실린 ${josa(s.n, '은', '는')} 모두 ${L.length}가지예요. ${formText(L)}, ${L.slice(0, 6).map((r) => r.n).join(', ')}${L.length > 6 ? ' 등이 있어요' : jo(L[L.length - 1].n, '이에요', '예요')}.`]);
  const shu = L.filter((r) => r.shu).sort((a, b) => b.shu.v - a.shu.v);
  const hot2 = L.filter((r) => r.hot === 2 && !r.shu);
  if (shu.length >= 2 && shu.every((r) => r.shu.v === shu[0].shu.v)) q.push([`${s.n} 스코빌 지수는 얼마인가요?`, `${josa(shu.map((r) => r.n).join(', '), '이', '가')} 모두 ${num(shu[0].shu.v)} SHU로 알려져 있어요.`]);
  else if (shu.length >= 2) q.push([`${s.n} 가운데 가장 매운 것은 무엇인가요?`, `스코빌 지수가 알려진 제품 가운데 가장 높은 것은 ${num(shu[0].shu.v)} SHU인 ${josa(shu[0].n, '이에요', '예요')}. 그다음은 ${shu.slice(1).map((r) => `${r.n} ${num(r.shu.v)} SHU`).join(', ')}예요.${hot2.length ? ` 숫자가 공개되지 않은 제품은 빼고 비교했어요.` : ''}`]);
  else if (shu.length === 1) q.push([`${shu[0].n} 스코빌 지수는 얼마인가요?`, `${num(shu[0].shu.v)} SHU로 알려져 있어요. 자료: ${shu[0].shu.src}. 시리즈의 다른 제품은 회사가 공개한 수치를 찾지 못했어요.`]);
  else {
    const mild = L.filter((r) => r.hot === 0), hot = L.filter((r) => r.hot >= 1);
    if (mild.length && hot.length) q.push([`${s.n} 중에 안 매운 것도 있나요?`, `편집부 분류로 ${mild.slice(0, 5).map((r) => r.n).join(', ')}${mild.length > 5 ? ' 등' : ''}이 순한 편이에요. ${hot.slice(0, 4).map((r) => r.n).join(', ')}${hot.length > 4 ? ' 등' : ''}은 매콤하거나 매운 편이에요.`]);
  }
  const dated = L.filter((r) => releaseKey(r)).sort((a, b) => releaseKey(a) - releaseKey(b));
  if (dated.length >= 2 && releaseKey(dated[0]) !== releaseKey(dated[dated.length - 1])) {
    const o = dated[0], n = dated[dated.length - 1];
    q.push([`${s.n}은(는) 언제 처음 나왔나요?`.replace(`${s.n}은(는)`, josa(s.n, '은', '는')), `출시 시기가 확인된 제품으로는 ${yearText(o.y)}에 나온 ${josa(o.n, '이', '가')} 가장 먼저이고, ${yearText(n.y)}에 나온 ${josa(n.n, '이', '가')} 가장 최근이에요.`]);
  }
  const cup = L.filter((r) => r.f === 'cup' || r.f === 'bigcup'), bag = L.filter((r) => r.f === 'bag');
  if (cup.length && bag.length) q.push([`${s.n} 봉지와 컵은 맛이 같나요?`, `이름이 같아도 봉지와 컵은 면과 스프 양, 조리법이 달라 맛과 양이 달라요. ${s.n} 컵 제품은 ${cup.slice(0, 5).map((r) => r.n).join(', ')}${cup.length > 5 ? ' 등' : ''} ${cup.length}가지예요.`]);
  return q;
}

function seriesPage(s) {
  const path = seriesHref(s);
  const L = s.list;
  const items = [['/', SITE_NAME], ['/ramen/', '라면 도감'], [path, `${s.short} 종류`]];
  const faq = seriesFaq(s);
  const shu = L.filter((r) => r.shu).length;
  const updated = '%%MOD%%';
  const answer = `${s.n} 종류는 면면 도감 기준 ${L.length}가지예요${formCount(L).length > 1 ? `(${formCount(L).map(([v, n]) => `${v} ${n}`).join(', ')})` : ''}. ${s.pick.map(([w, x]) => `${w}는 ${BY[x].n}`).join(', ')}${jo(BY[s.pick[s.pick.length - 1][1]].n, '을', '를')} 골라 보세요.`;
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}라면 시리즈 비교</p><h1>${esc(s.n)} 종류와 차이, ${L.length}가지 비교</h1><p>${esc(s.lead)}</p>
<div class="answer-box"><p class="answer-label">짧게 답하면</p><p class="answer-text">${esc(answer)}</p></div>
<p class="story-meta"><span><time datetime="${updated}">%%MODKO%%</time> 고침</span><span>${L.length}가지 비교</span></p></div>
</section>
<section class="sec" aria-labelledby="h-table">
${secHead(`${s.short} ${L.length}가지 비교표`, '', 'h-table')}
<div class="table-wrap"><table class="stable stable-series"><caption>${esc(s.n)} 형태·조리 방식·맵기·출시 비교${shu ? ' (SHU는 회사 발표나 기사에 실린 스코빌 지수)' : ''}</caption>
<thead><tr><th scope="col">라면</th><th scope="col">형태</th><th scope="col">조리</th><th scope="col">맵기</th><th scope="col">출시</th></tr></thead>
<tbody>${L.map((r) => `<tr><th scope="row"><a href="/ramen/${r.s}/">${esc(r.n)}</a></th><td>${r.f ? FORMS[r.f] : '확인 중'}</td><td>${STYLES[r.c]}</td><td>${heatCell(r)}</td><td>${r.y ? yearText(r.y) : '-'}</td></tr>`).join('')}</tbody></table></div>
<p class="small muted">맵기 분류는 편집부가 이름과 제조사 설명을 보고 나눴어요. 출시 칸의 '-'는 확인한 자료가 없다는 뜻이에요.</p>
</section>
<section class="sec" aria-labelledby="h-pick">
${secHead('이럴 땐 이 라면', '', 'h-pick')}
<ul class="list">${s.pick.map(([w, x, why]) => `<li><b>${esc(w)}</b> <a href="/ramen/${x}/">${esc(BY[x].n)}</a>. ${esc(why)}</li>`).join('')}</ul>
</section>
<section class="sec" aria-labelledby="h-each">
${secHead('하나씩 보면', '', 'h-each')}
<dl class="sdl">${L.map((r) => `<div><dt><a href="/ramen/${r.s}/">${esc(r.n)}</a></dt><dd>${esc(r.d)}</dd></div>`).join('')}</dl>
</section>
<section class="sec" aria-labelledby="h-pics">
${secHead(`${s.short} 그림으로 보기`, moreLink(`/ramen/maker/${BY[s.main].m}/`, `${MAKERS[BY[s.main].m].replace(/\(.*\)$/, '')} 라면 모두`), 'h-pics')}
<p class="ai-note">라면 그림은 AI로 만든 조리 예시예요. 실제 제품과 다를 수 있어요.</p>
${ramenGrid(L.slice(0, 8))}
</section>
<section class="sec faq" aria-labelledby="h-faq">
${secHead(`${s.short} 자주 묻는 질문`, '', 'h-faq')}
${faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
</section>
<section class="sec" aria-labelledby="h-more">
${secHead('다른 시리즈 비교', moreLink('/ramen/names/', '라면 이름 모두'), 'h-more')}
${seriesLinks(s.id)}
<p class="note">매운 순서가 궁금하면 <a href="/lab/heat/">라면 스코빌 지수 순위</a>, 물 양이 궁금하면 <a href="/guide/water-time/">제품별 물 양과 시간</a>을 보세요. 빠진 제품이 있으면 <button type="button" class="link-btn" data-report="">알려 주세요</button>.</p>
</section>
</div>`;
  const title = [`${s.n} 종류 ${L.length}가지와 차이 - ${L.some((r) => r.f === 'bag') && L.some((r) => r.f !== 'bag') ? '맵기·봉지·컵' : '맛과 맵기'} 비교`, `${s.n} 종류 ${L.length}가지 비교 - 맵기와 차이`, `${s.short} 종류 ${L.length}가지와 차이`].find((t) => t.length <= 38);
  const description = `${L.slice(0, 4).map((r) => r.n).join(', ')} 등 ${s.n} ${L.length}가지를 형태, 맵기${shu ? '(스코빌 지수)' : ''}, 출시 연도로 비교하고 무엇이 다른지, 어떤 걸 고르면 좋은지 정리했어요.`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${s.n} 종류와 차이`, url: abs(path), description, inLanguage: 'ko', dateModified: updated, abstract: answer,
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('/') },
    mainEntity: { '@type': 'ItemList', numberOfItems: L.length, itemListElement: L.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/ramen/${r.s}/`), name: r.n })) },
  }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return layout({ title: `${title} | ${SITE_NAME}`, description, path, body, jsonld });
}

// ---------- 라면 이름 모음 ----------
const SHOPS = ['gs25', 'cu', 'seven', 'emart24', 'emart', 'homeplus', 'lottemart'];
function namesPage() {
  const path = '/ramen/names/';
  const items = [['/', SITE_NAME], ['/ramen/', '라면 도감'], [path, '라면 이름 모음']];
  const N = RAMEN.length;
  const kr = RAMEN.filter((r) => r.co === 'kr');
  const cnt = (l, f) => l.filter(f).length;
  const makers = [...new Set(kr.map((r) => r.m))].sort((a, b) => SHOPS.includes(a) - SHOPS.includes(b) || cnt(kr, (r) => r.m === b) - cnt(kr, (r) => r.m === a));
  const cos = [...new Set(RAMEN.filter((r) => r.co !== 'kr').map((r) => r.co))].sort((a, b) => cnt(RAMEN, (r) => r.co === b) - cnt(RAMEN, (r) => r.co === a));
  const names = (l) => `<ul class="names">${[...l].sort((a, b) => collator.compare(a.n, b.n)).map((r) => `<li><a href="/ramen/${r.s}/">${esc(r.n)}</a></li>`).join('')}</ul>`;
  const styleRows = Object.entries(STYLES).map(([c, v]) => [v, cnt(kr, (r) => r.c === c), cnt(RAMEN, (r) => r.c === c)]).filter((x) => x[2]);
  const oldest = kr.filter((r) => releaseKey(r)).sort((a, b) => releaseKey(a) - releaseKey(b)).slice(0, 10);
  const faq = [
    ['라면 종류는 모두 몇 가지인가요?', `정해진 숫자는 없지만, 면면 도감에는 한국 라면 ${kr.length}가지와 해외 라면 ${N - kr.length}가지, 모두 ${N}가지가 실려 있어요. 봉지와 컵처럼 형태가 다르면 따로 셌어요.`],
    ['한국 라면 회사는 어디가 있나요?', `봉지라면과 컵라면을 만드는 큰 회사는 농심, 오뚜기, 삼양식품, 팔도예요. 하림과 풀무원도 라면을 내고, GS25·CU·세븐일레븐·이마트24 같은 편의점도 자체 라면을 팔아요.`],
    ['한국에서 가장 오래된 라면은 무엇인가요?', `출시 연도가 확인된 한국 라면 가운데 가장 오래된 것은 ${yearText(oldest[0].y)}에 나온 ${josa(oldest[0].n, '이에요', '예요')}. ${oldest.slice(1, 5).map((r) => `${r.n}(${yearText(r.y)})`).join(', ')}도 오래된 라면이에요.`],
    ['라면은 어떻게 나누나요?', '국물 라면, 비빔면, 짜장라면, 볶음면처럼 조리 방식으로 나누거나, 봉지라면과 컵라면처럼 형태로 나눠요. 면을 기름에 튀긴 유탕면과 튀기지 않은 건면으로도 나눠요.'],
  ];
  const answer = `면면 도감에 실린 라면 이름은 모두 ${N}가지예요. 한국 라면이 ${kr.length}가지이고 ${makers.slice(0, 4).map((m) => `${MAKERS[m]} ${cnt(kr, (r) => r.m === m)}가지`).join(', ')} 순으로 많아요. 해외 라면은 ${cos.length}개 나라 ${N - kr.length}가지예요.`;
  const body = `<div class="wrap">
${crumbs(items)}
<section class="page-head">
<div><p class="kicker">${WAVE}라면 이름 모음</p><h1>라면 이름 모음: 라면 종류 ${N}가지</h1><p>한국 라면은 회사별로, 해외 라면은 나라별로 이름만 가나다순으로 모았어요. 이름을 누르면 맵기와 끓이는 법이 나와요.</p>
<div class="answer-box"><p class="answer-label">짧게 답하면</p><p class="answer-text">${esc(answer)}</p></div></div>
</section>
<nav class="pill-links jump" aria-label="이 페이지 안에서 바로 가기">${makers.map((m) => `<a class="pill" href="#m-${m}">${esc(MAKERS[m].replace(/\(.*\)$/, ''))} <small>${cnt(kr, (r) => r.m === m)}</small></a>`).join('')}<a class="pill" href="#abroad">해외 라면 <small>${N - kr.length}</small></a></nav>
<section class="sec" aria-labelledby="h-kind">
${secHead('조리 방식으로 본 라면 종류', moreLink('/ramen/', '골라서 찾기'), 'h-kind')}
<div class="table-wrap"><table class="stable"><caption>면면 도감 기준 라면 종류별 개수</caption><thead><tr><th scope="col">종류</th><th scope="col">한국 라면</th><th scope="col">전체</th></tr></thead><tbody>${styleRows.map(([v, a, b]) => `<tr><th scope="row">${v}</th><td>${a}가지</td><td>${b}가지</td></tr>`).join('')}</tbody></table></div>
<p>형태로는 ${Object.entries(FORMS).map(([k, v]) => `${v} ${cnt(RAMEN, (r) => r.f === k)}가지`).join(', ')}예요. 종류별 특징은 <a href="/story/kinds/">라면의 종류</a>에서 자세히 읽을 수 있어요.</p>
</section>
<section class="sec" aria-labelledby="h-series">
${secHead('이름이 비슷한 라면끼리 비교', '', 'h-series')}
<p class="sec-lead">같은 이름을 쓰는 식구 라면은 무엇이 다른지 표로 정리해 두었어요.</p>
${seriesLinks()}
</section>
${makers.map((m) => `<section class="sec" aria-labelledby="m-${m}">
${secHead(`${MAKERS[m]} 라면 이름 ${cnt(kr, (r) => r.m === m)}가지`, '', `m-${m}`)}
${names(kr.filter((r) => r.m === m))}
</section>`).join('\n')}
<section class="sec" aria-labelledby="abroad">
${secHead(`해외 라면 이름 ${N - kr.length}가지`, moreLink('/world/', '세계 라면 지도'), 'abroad')}
${cos.map((c) => `<h3 class="names-h"><a href="/world/${c}/">${esc(COUNTRIES[c].name)}</a> <small>${cnt(RAMEN, (r) => r.co === c)}가지</small></h3>${names(RAMEN.filter((r) => r.co === c))}`).join('\n')}
</section>
<section class="sec faq" aria-labelledby="h-faq">
${secHead('자주 묻는 질문', '', 'h-faq')}
${faq.map(([q, a]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
<p class="note">라면 이름으로 놀고 싶다면 <a href="/lab/chosung/">라면 초성 퀴즈</a>와 <a href="/lab/worldcup/">라면 월드컵</a>을 해 보세요. 빠진 이름이 있으면 <button type="button" class="link-btn" data-report="">알려 주세요</button>.</p>
</section>
</div>`;
  const description = `신라면, 진라면, 짜파게티부터 해외 라면까지 라면 이름 ${N}가지를 회사별, 나라별 가나다순으로 모았어요. 라면 종류별 개수와 오래된 라면도 함께 정리했어요.`;
  const jsonld = [crumbLd(items), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: `라면 이름 모음 ${N}가지`, url: abs(path), description, inLanguage: 'ko', abstract: answer,
    mainEntity: { '@type': 'ItemList', numberOfItems: N, itemListElement: kr.slice(0, 100).map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/ramen/${r.s}/`), name: r.n })) },
  }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return layout({ title: `라면 이름 모음 - 라면 종류 ${N}가지 한눈에 | ${SITE_NAME}`, description, path, body, jsonld });
}

export const seriesPages = () => [['ramen/names', namesPage()], ...SERIES.map((s) => [`ramen/series/${s.id}`, seriesPage(s)])];
export const SERIES_URLS = () => ['/ramen/names/', ...SERIES.map(seriesHref)];
