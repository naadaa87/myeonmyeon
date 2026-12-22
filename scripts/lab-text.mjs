// 취향실험실 도구 아래에 붙는 설명과 자주 묻는 질문
// 도구만 있는 화면은 검색 로봇이 읽을 글이 거의 없어서, 쓰는 법과 답을 글로도 적어 둬요. 숫자는 도감 자료에서 뽑아요.
import { RAMEN, BY, esc, cho, josa, secHead, moreLink } from './lib.mjs';
import { STYLES, FORMS, HOTS, AXES } from '../server/catalog-data.js';
import { yearText } from './lib.mjs';

const num = (n) => n.toLocaleString('ko-KR');
const a = (s) => `<a href="/ramen/${s}/">${esc(BY[s].n)}</a>`;
const cnt = (f) => RAMEN.filter(f).length;
const PAIRS = [['shin-ramyun', 'jin-ramen-hot'], ['shin-ramyun', 'ansung-tangmyun'], ['neoguri', 'odongtong-myeon'], ['chapagetti', 'jjaslang'], ['buldak', 'carbo-buldak'], ['jin-jjamppong', 'ojingeo-jjamppong'], ['paldo-bibimmyeon', 'baehongdong-bibimmyeon'], ['yukgaejang-sabalmyun', 'king-lid']];
const spec = (r) => [r.maker, r.f ? FORMS[r.f] : '', STYLES[r.c], r.hot != null ? HOTS[r.hot] : '', r.shu ? `${num(r.shu.v)} SHU` : '', r.y ? `${yearText(r.y)} 출시` : ''].filter(Boolean).join(' · ');
const CHO_EX = ['shin-ramyun', 'jin-ramen-hot', 'chapagetti', 'neoguri', 'buldak', 'ansung-tangmyun', 'samyang-ramen', 'yeol-ramen', 'sesame-ramen', 'jin-jjamppong', 'ojingeo-jjamppong', 'paldo-bibimmyeon', 'king-lid', 'yukgaejang-sabalmyun', 'sari-gomtang', 'snack-myeon', 'kokomyeon', 'saengsaeng-udon', 'jjawang', 'dosirak'];

export const LAB_TEXT = {
  map: {
    h: '맛 지도 읽는 법',
    p: [`맛 지도는 회원들이 남긴 한 그릇 기록의 ${AXES.length}칸 점수를 평균 내 그려요. 칸은 ${AXES.map((x) => x.name).join(', ')}이고 1점부터 5점까지예요.`,
      '가로와 세로에 두 칸을 고르면 가까이 있는 점끼리 맛이 비슷한 라면이에요. 늘 먹던 라면 옆에 있는 점을 눌러 보면 새로 도전할 라면을 찾기 쉬워요.',
      '기록이 세 개 넘게 모인 라면부터 나타나요. 회사가 밝힌 매운 정도는 <a href="/lab/heat/">라면 스코빌 지수 순위</a>에서 따로 볼 수 있어요.'],
    faq: [['라면 맵기는 어떻게 비교하나요?', '먹어 본 사람이 느낀 맵기는 맛 지도에서, 회사가 밝힌 스코빌 지수는 맵기 사다리에서 비교해요. 국물 라면과 볶음면은 숫자가 같아도 느낌이 달라요.'], ['내가 좋아하는 라면이 지도에 없어요.', '기록이 세 개 넘게 모여야 나타나요. 라면 페이지에서 한 그릇 기록을 남기면 지도에 보태져요.']],
  },
  compare: {
    h: '많이 비교하는 라면',
    html: () => `<div class="table-wrap"><table class="stable"><caption>비슷해서 자주 비교하는 라면의 기본 정보</caption><thead><tr><th scope="col">이 라면</th><th scope="col">비교할 라면</th></tr></thead><tbody>${PAIRS.filter(([x, y]) => BY[x] && BY[y]).map(([x, y]) => `<tr>${[x, y].map((s) => `<td><b>${a(s)}</b><br><span class="small muted">${esc(spec(BY[s]))}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    p: ['같은 이름을 쓰는 라면끼리 비교하고 싶다면 <a href="/ramen/series/shin/">신라면 종류와 차이</a>, <a href="/ramen/series/buldak/">불닭볶음면 종류와 차이</a>, <a href="/ramen/series/jin/">진라면 종류와 차이</a>처럼 시리즈로 정리한 표가 더 편해요.'],
    faq: [['신라면과 진라면 매운맛은 뭐가 더 매운가요?', `알려진 스코빌 지수는 신라면 ${num(BY['shin-ramyun'].shu.v)} SHU, 진라면 매운맛 ${num(BY['jin-ramen-hot'].shu.v)} SHU로 신라면이 조금 더 높아요.`], ['너구리와 오동통면은 어떻게 다른가요?', '둘 다 굵은 면과 다시마를 쓰는 해물 우동 라면이에요. 너구리는 농심이 1982년부터, 오동통면은 오뚜기가 만들어요.'], ['짜파게티와 짜슐랭은 무엇이 다른가요?', '둘 다 짜장라면이에요. 짜파게티는 농심이 1984년부터 만든 제품이고, 짜슐랭은 굵은 면을 쓴 오뚜기 제품이에요.']],
  },
  worldcup: {
    h: '라면 월드컵 하는 법',
    p: ['종류와 8강·16강·32강을 정하고 시작하면 돼요. 화면에 나온 라면 두 그릇 가운데 더 먹고 싶은 쪽을 누르면 다음 판으로 올라가요. 16강은 열다섯 번, 32강은 서른한 번 고르면 끝나요.', '마지막에 남은 라면이 나의 최애 라면이에요. 결과 화면에서 다른 사람들이 가장 많이 고른 우승 라면과 비교하고, 친구에게 결과를 보낼 수도 있어요.', '무엇을 고를지 모르겠다면 <a href="/lab/match/">나에게 맞는 라면 찾기</a>를 먼저 해 보세요.'],
    faq: [['라면 월드컵에는 어떤 라면이 나오나요?', `면면 도감에 실린 ${RAMEN.length}가지 가운데 뽑아서 나와요. 할 때마다 대진이 바뀌어요.`], ['월드컵 결과가 라면 순위에 들어가나요?', '들어가지 않아요. 면면 랭킹은 먹어 본 사람이 남긴 한 그릇 기록으로만 계산해요.']],
  },
  timer: {
    h: '라면별 끓이는 시간',
    p: ['국물 봉지라면은 4분에서 5분이 많아요. 신라면과 안성탕면은 4분 30초, 너구리와 짜파게티, 불닭볶음면은 5분, 틈새라면 빨계떡은 3분 30초예요. 물이 끓은 뒤 면을 넣은 순간부터 재요.', '컵라면은 물을 부은 뒤 3분에서 4분이 많아요. 진라면 매운맛 용기는 4분을 기다려요. 제품별 숫자는 <a href="/guide/water-time/">라면 물 양과 끓이는 시간 총정리</a>에 있어요.', '꼬들한 면이 좋으면 30초 일찍 불을 끄세요. 그릇에 옮기는 동안에도 면이 계속 익어요.'],
    faq: [['신라면은 몇 분 끓이나요?', '물 550ml를 끓인 뒤 면과 스프를 넣고 4분 30초 더 끓여요.'], ['계란은 언제 넣나요?', '반숙이 좋으면 불 끄기 1분 전, 국물에 풀고 싶으면 면을 넣고 2~3분 뒤에 넣어요. 타이머의 계란 알림은 끝나기 1분 전에 울려요.'], ['컵라면은 몇 분 기다리나요?', '3~4분이 많지만 제품마다 달라요. 뚜껑에 적힌 시간을 따라 주세요.']],
  },
  water: {
    h: '여러 개 끓일 때 물 양 정하는 법',
    p: ['라면을 여러 개 끓일 때는 한 봉지 물 양에 개수를 곱한 것보다 15~20% 적게 넣어요. 끓는 동안 날아가는 물은 라면 개수만큼 늘지 않기 때문이에요.', '한 봉지 550ml 라면이라면 두 개 880ml, 세 개 1,400ml, 네 개 1,800ml, 다섯 개 2,300ml쯤이에요. 자세한 표와 종이컵 수는 <a href="/guide/water-for-many/">라면 2개·3개·4개·5개 물 양</a>에 있어요.'],
    faq: [['라면 한 개에 물은 얼마나 넣나요?', '국물 라면은 500~550ml가 많아요. 신라면과 안성탕면, 너구리는 550ml, 진라면 매운맛은 500ml예요.'], ['물 500ml는 종이컵으로 몇 컵인가요?', '종이컵 한 컵을 180~185ml로 보면 세 컵이 조금 안 돼요. 500ml 생수병 하나와 같아요.'], ['짜파게티 물 양은 얼마인가요?', '물 600ml에 5분 삶은 뒤 8스푼만 남기고 버려요.']],
  },
  pick: {
    h: '오늘 뭐 먹지 싶을 때',
    p: [`도감에 실린 라면 ${RAMEN.length}가지 가운데 하나를 뽑아 드려요. 국물 라면 ${cnt((r) => r.c === 'soup')}가지, 볶음면 ${cnt((r) => r.c === 'fried')}가지, 짜장라면 ${cnt((r) => r.c === 'jjajang')}가지, 비빔면 ${cnt((r) => r.c === 'bibim')}가지가 들어 있어요.`, '매운 걸 못 먹으면 맵기를 순한 편으로, 집 앞 마트에서 바로 사고 싶으면 나라를 한국으로 정하고 뽑아 보세요. 취향을 더 자세히 정하고 싶다면 <a href="/lab/match/">나에게 맞는 라면 찾기</a>가 좋아요.'],
    faq: [['해외 라면은 빼고 뽑을 수 있나요?', '나라에서 한국을 고르면 국내 라면만 나와요.'], ['같은 라면이 또 나올 수 있나요?', '뽑을 때마다 새로 고르기 때문에 다시 나올 수 있어요. 마음에 들지 않으면 한 번 더 누르세요.']],
  },
  match: {
    h: '추천은 이렇게 골라요',
    p: ['맵기, 국물, 맛, 나라, 면 다섯 가지 답을 도감에 적힌 정보와 견줘 가장 잘 맞는 라면 세 가지를 골라요. 광고비나 수수료는 계산에 들어가지 않아요.', `맵지 않은 라면을 찾는다면 <a href="/ramen/mild/">안 매운 라면</a>, 아주 매운 라면을 찾는다면 <a href="/ramen/spicy/">매운 라면</a>, 가볍게 먹고 싶다면 <a href="/ramen/noodle/dry/">건면 라면</a>을 모아 둔 페이지도 있어요.`],
    faq: [['라면 추천은 무엇을 기준으로 하나요?', '도감에 적힌 맵기 분류, 조리 방식, 맛, 나라, 면 종류로만 계산해요.'], ['매운 걸 못 먹는데 어떤 라면이 좋나요?', '진라면 순한맛, 사리곰탕면, 순한너구리, 짜파게티, 순하군 안성탕면이 편집부 분류로 순한 편이에요.']],
  },
  quest: {
    h: '도전 과제 채우는 법',
    p: ['먹어 본 라면 옆의 동그라미를 누르면 채워져요. 로그인하고 한 그릇 기록을 남기면 자동으로 표시돼요.', '해외 라면은 수입 식품점과 온라인몰에서 구할 수 있는 것도 많아요. 어떤 라면인지 궁금하면 <a href="/world/">세계 라면 지도</a>에서 나라별 이야기를 먼저 읽어 보세요.'],
    faq: [['세계 TOP 10 라면은 누가 정했나요?', '라면 후기 5,000편 넘게 쓴 미국 평론가 ‘더 라멘 레이터’가 해마다 고르는 목록이에요.']],
  },
  chosung: {
    h: '라면 이름 초성 모음',
    html: () => `<div class="table-wrap"><table class="stable"><caption>자주 나오는 라면 초성과 답 (먼저 풀어 보고 확인하세요)</caption><thead><tr><th scope="col">초성</th><th scope="col">라면 이름</th></tr></thead><tbody>${CHO_EX.filter((s) => BY[s]).map((s) => `<tr><th scope="row">${esc(cho(BY[s].n.replace(/ 매운맛$/, '')))}</th><td><a href="/ramen/${s}/">${esc(BY[s].n.replace(/ 매운맛$/, ''))}</a></td></tr>`).join('')}</tbody></table></div>`,
    p: ['모임이나 수업에서 문제로 내기 좋은 익숙한 라면 스무 가지예요. 더 어려운 문제를 내고 싶다면 <a href="/ramen/names/">라면 이름 모음</a>에서 골라 보세요.'],
    faq: [['ㅅㄹㅁ은 무슨 라면인가요?', '신라면이에요.'], ['ㅉㅍㄱㅌ는 무엇인가요?', '짜파게티예요.'], ['ㅂㄷㅂㅇㅁ은 무엇인가요?', '불닭볶음면이에요. 컵 제품은 뒤에 ㅋ이 붙기도 해요.']],
  },
  quiz: {
    h: '문제 풀기 전에 읽어 두면 좋은 글',
    p: ['세계 첫 인스턴트 라면은 1958년 일본의 치킨라멘이고, 한국 첫 인스턴트 라면은 1963년 삼양라면이에요. 이런 이야기를 <a href="/story/">라면 이야기</a>와 <a href="/world/timeline/">세계 라면 연표</a>에 정리해 두었어요.', '스코빌 지수 문제가 어렵다면 <a href="/lab/heat/">라면 스코빌 지수 순위</a>를, 낱말이 낯설다면 <a href="/story/words/">라면 용어 사전</a>을 먼저 보세요.'],
    faq: [['세계 최초의 라면은 무엇인가요?', '1958년 일본 닛신식품이 내놓은 치킨라멘이 첫 인스턴트 라면이에요.'], ['우리나라 최초의 라면은 무엇인가요?', '1963년에 나온 삼양라면이에요.']],
  },
};

export function labText(key) {
  const t = LAB_TEXT[key];
  if (!t) return { html: '', faq: [] };
  const html = `<section class="sec lab-text" aria-labelledby="h-labt">
${secHead(t.h, '', 'h-labt')}
${t.html ? t.html() : ''}
${t.p.map((x) => `<p>${x}</p>`).join('\n')}
</section>
<section class="sec faq" aria-labelledby="h-labq">
${secHead('자주 묻는 질문', moreLink('/guide/', '라면 상식'), 'h-labq')}
${t.faq.map(([q, x]) => `<div class="faq-item"><h3>${esc(q)}</h3><p>${esc(x)}</p></div>`).join('')}
</section>`;
  return { html, faq: t.faq };
}
export const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) });

// ---------- 스코빌 순위 페이지의 답과 비교 ----------
const SHIN = () => BY['shin-ramyun'].shu.v;
const V = (s) => BY[s] && BY[s].shu ? BY[s].shu.v : 0;
export function heatAnswer() {
  const L = RAMEN.filter((r) => r.shu).sort((x, y) => y.shu.v - x.shu.v);
  const top = L.filter((r) => r.s !== 'gs25-yongsa-ramen').slice(0, 5);
  return `스코빌 지수가 알려진 라면 ${L.length}가지 가운데 늘 같은 맵기로 파는 제품으로는 ${top.map((r) => `${r.n} ${num(r.shu.v)}`).join(', ')} SHU 순으로 높아요. 신라면은 ${num(SHIN())} SHU, 불닭볶음면은 ${num(V('buldak'))} SHU예요. 맵기 단계를 고르는 용사라면은 가장 매운 단계가 ${num(V('gs25-yongsa-ramen'))} SHU예요.`;
}
const vs = (x, y) => { const p = V(x), q = V(y), hi = p >= q ? x : y, lo = p >= q ? y : x; return p === q ? `둘 다 ${num(p)} SHU로 알려져 있어요.` : `${BY[hi].n} ${num(V(hi))} SHU, ${BY[lo].n} ${num(V(lo))} SHU로 ${josa(BY[hi].n, '이', '가')} 더 높아요. ${(V(hi) / V(lo)) >= 1.15 ? `숫자로는 ${(V(hi) / V(lo)).toFixed(1)}배예요.` : '차이가 크지 않아 비슷하게 느낄 수 있어요.'}`; };
export const heatFaq = () => [
  ['신라면 스코빌 지수는 얼마인가요?', `${num(SHIN())} SHU예요. 다른 라면의 맵기를 견줄 때 기준으로 많이 써요.`],
  ['불닭볶음면 스코빌 지수는 얼마인가요?', `${num(V('buldak'))} SHU로 알려져 있어요. 신라면의 ${(V('buldak') / SHIN()).toFixed(1)}배예요. 까르보불닭볶음면은 ${num(V('carbo-buldak'))} SHU, 핵불닭볶음면은 ${num(V('haek-buldak'))} SHU예요.`],
  ['진라면 매운맛과 신라면 중 뭐가 더 매운가요?', vs('shin-ramyun', 'jin-ramen-hot')],
  ['열라면과 신라면 중 뭐가 더 매운가요?', vs('yeol-ramen', 'shin-ramyun')],
  ['열라면과 불닭볶음면은요?', `${vs('yeol-ramen', 'buldak')} 다만 불닭볶음면은 소스가 면에 바로 묻어서 더 맵게 느끼는 사람이 많아요.`],
  ['틈새라면과 핵불닭볶음면 중 뭐가 더 매운가요?', vs('haek-buldak', 'teumsae-ramen')],
  ['킹뚜껑과 왕뚜껑은 얼마나 차이 나나요?', '킹뚜껑은 12,000 SHU예요. 팔도는 왕뚜껑보다 약 3배 맵다고 소개했어요. 왕뚜껑 자체의 수치는 공개된 자료를 찾지 못했어요.'],
  ['너구리, 안성탕면, 짜파게티, 육개장의 스코빌 지수는 얼마인가요?', '회사가 공개한 숫자를 찾지 못했어요. 인터넷에 도는 값은 출처가 없는 경우가 많아 표에 넣지 않았어요. 편집부 분류로는 너구리·안성탕면·육개장이 매콤한 편, 짜파게티가 순한 편이에요.'],
  ['스코빌 지수가 가장 낮은 라면은 무엇인가요?', `숫자가 공개된 라면으로는 순하군 안성탕면이 0, 더미식 장인라면 담백한맛이 ${num(V('themisik-jangin-mild'))} SHU예요.`],
];
