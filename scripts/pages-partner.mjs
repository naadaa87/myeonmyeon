// 제휴·협찬 안내 (/partner/)
import { esc, cfg, SITE_NAME, RAMEN, layout, icon, WAVE, crumbs, crumbLd, secHead, COUNTRIES } from './lib.mjs';
import { promisesHTML } from './pages-main.mjs';
import { STORIES } from './pages-story.mjs';
import { GUIDES } from './pages-guide.mjs';
import { PROPOSAL_KINDS, BUDGETS } from '../server/partner.js';

// [종류, 아이콘, 이름, 하는 일, 표시·비용]
const WAYS = [
  ['launch', 'i-new', '신제품 소개·정보 등록', '새로 나온 라면의 출시일, 조리법, 판매처를 보내 주시면 확인한 뒤 도감에 올려요. 이미 있는 라면의 틀린 정보도 고쳐요.', '비용 없음 · 대가를 받지 않는 일반 정보로 실어요'],
  ['sample', 'i-bowl', '시식단·제품 협찬', '회원이나 평가단이 직접 끓여 먹고 한 그릇 기록을 남겨요. 좋은 평만 쓰는 조건은 받지 않아요.', "기록마다 '제품을 받았어요' 표시 · 이 기록은 랭킹 계산에서 빠져요"],
  ['content', 'i-pen', '콘텐츠 협업·광고', '레시피 챌린지, 함께 기획한 글, 라면몰 기획전처럼 독자가 쓸모 있게 볼 수 있는 콘텐츠를 만들어요.', "제목 옆 '광고' 또는 '협찬' 표시 · 글의 편집 원칙은 면면이 정해요"],
  ['event', 'i-people', '행사·시식회·팝업', '후루룩클럽 시식회, 블라인드 시식, 라면 축제나 팝업 매장과 이어지는 행사를 함께 열어요.', '행사 안내에 함께하는 곳을 밝혀요'],
  ['commerce', 'i-store', '라면몰·판매 제휴', '라면몰 구매 링크, 묶음 상품, 기획전을 함께 꾸려요.', '진열 순서는 랭킹 순서를 그대로 지켜요'],
  ['data', 'i-map', '데이터·리포트', '맛 지도와 한 그릇 기록을 바탕으로 한 맛 트렌드 리포트예요. 회원 기록이 충분히 쌓인 뒤에 시작해요.', '준비 중 · 개인을 알아볼 수 있는 정보는 넘기지 않아요'],
  ['media', 'i-book', '취재·미디어', '라면 도감과 라면 이야기 자료 인용, 인터뷰, 공동 조사를 도와요.', '자료를 쓸 때는 출처로 면면을 밝혀 주세요'],
];

const NO = [
  '돈이나 제품을 받고 순위, 별점, 맛 지도를 바꾸는 일',
  '회원이 남긴 기록이나 후기를 지우거나 가리는 일',
  "'광고'나 '협찬' 표시 없이 대가를 받은 글을 싣는 일",
  '다른 회사 제품을 깎아내리는 글',
  '회원 개인정보를 넘기는 일',
];
const STEPS = [
  ['제안 보내기', '아래 양식에 하고 싶은 일과 일정을 적어 주세요. 정해지지 않은 칸은 비워 두셔도 돼요.'],
  ['첫 회신', '영업일 기준 3일 안에 이메일로 답해요. 면면 소개와 최근 방문 지표를 함께 보내 드려요.'],
  ['협의', '범위, 일정, 비용, 표시 방법을 정해요. 필요하면 통화나 화상 회의로 이야기해요.'],
  ['진행', '정한 표시 방법을 그대로 지켜서 싣거나 행사를 열어요.'],
  ['결과 공유', '조회, 클릭, 참여 같은 실제 수치를 정리해 알려 드려요.'],
];
const FAQ = [
  ['돈을 내면 랭킹에 오를 수 있나요?', '아니요. 면면 랭킹은 먹어 본 회원의 기록으로만 계산하고, 계산식도 평가 기준 페이지에 공개해 두었어요. 광고비나 쇼핑 수수료는 순위 계산에 들어가지 않아요.'],
  ['제품을 보내면 후기를 써 주나요?', '시식단 협찬은 먼저 제안을 보내 일정과 인원을 정한 뒤에 진행해요. 받은 제품으로 남긴 기록에는 모두 표시를 붙이고 랭킹에서 빼요. 좋은 평을 약속드리지는 않아요.'],
  ['비용은 얼마인가요?', '신제품 정보 등록과 취재 협조는 비용이 없어요. 콘텐츠, 행사, 라면몰 기획전은 범위에 따라 달라서 협의할 때 견적을 드려요.'],
  ['방문자 수 같은 소개 자료를 받을 수 있나요?', '제안을 보내 주시면 첫 회신 때 면면 소개와 최근 방문 지표를 함께 보내 드려요. 지표는 정해진 기간의 실제 수치만 드려요.'],
  ['개인 크리에이터도 제안할 수 있나요?', '네. 유튜버, 블로거, 라면 매니아 모임과의 협업도 받아요. 회사 이름 칸에 활동 이름을 적어 주세요.'],
];

export function partnerPage() {
  const nations = new Set(RAMEN.map((r) => r.co).filter((c) => c && c !== 'kr' && COUNTRIES[c])).size;
  const exclusive = RAMEN.filter((r) => r.st === 'exclusive').length;
  const facts = [
    [`${RAMEN.length.toLocaleString('ko-KR')}가지`, '라면 도감에 실은 라면', '/ramen/'],
    [`${nations}개 나라`, '도감에 실은 해외 라면의 나라', '/world/'],
    [`${exclusive}가지`, '편의점·마트 단독 라면', '/ramen/cvs/'],
    [`${STORIES.length + GUIDES.length}편`, '라면 이야기와 라면 상식 글', '/guide/'],
  ];
  const opt = (o) => Object.entries(o).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  const body = `<div class="wrap">
${crumbs([['/', SITE_NAME], ['/partner/', '제휴·협찬']])}
<section class="partner-hero">
<p class="kicker">${WAVE}제휴·협찬</p>
<h1>라면을 좋아하는 사람들에게<br>제대로 소개하고 싶다면</h1>
<p class="lead">라면 회사와 유통사, 라면과 함께 먹는 식품·주방 브랜드, 라면 행사를 여는 곳과 함께할 일을 찾고 있어요. 다만 ${esc(SITE_NAME)}의 순위와 기록은 돈으로 바꾸지 않아요. 아래 원칙 안에서 할 수 있는 일을 먼저 확인해 주세요.</p>
<p class="partner-cta"><a class="btn btn-main btn-lg" href="#propose">${icon('i-pen')}제안 보내기</a> <a class="btn btn-line btn-lg" href="/about/">${esc(SITE_NAME)} 소개</a></p>
</section>

<section class="sec" aria-labelledby="h-pf">
${secHead(`${SITE_NAME} 한눈에`, '', 'h-pf')}
<ul class="partner-facts">${facts.map(([n, l, h]) => `<li><a href="${h}"><b>${n}</b><span>${l}</span></a></li>`).join('')}</ul>
<p class="small muted">${new Date().getFullYear()}년 ${new Date().getMonth() + 1}월 기준 사이트에 실린 수치예요. 방문자 수 같은 이용 지표는 첫 회신 때 기간을 밝혀 실제 수치로 드려요.</p>
</section>

<section class="sec" aria-labelledby="h-pw">
${secHead('함께할 수 있는 일', '', 'h-pw')}
<div class="partner-ways">${WAYS.map(([k, ic, t, d, how]) => `<article class="pway">${icon(ic)}<h3>${t}</h3><p>${d}</p><p class="pway-how">${how}</p><a class="link-more" href="#propose" data-pkind="${k}">이 내용으로 제안하기</a></article>`).join('')}</div>
</section>

<section class="sec partner-rules" aria-labelledby="h-pr">
${secHead('지키는 원칙', '', 'h-pr')}
${promisesHTML()}
<div class="pno"><h3>이런 제안은 받지 않아요</h3><ul>${NO.map((x) => `<li>${x}</li>`).join('')}</ul></div>
</section>

<section class="sec" aria-labelledby="h-ps">
${secHead('진행 순서', '', 'h-ps')}
<ol class="gsteps">${STEPS.map(([t, d], i) => `<li><span class="gstep-n">${i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
</section>

<section class="sec faq" aria-labelledby="h-pq">
${secHead('자주 묻는 질문', '', 'h-pq')}
${FAQ.map(([q, a]) => `<div class="faq-item"><h3>${q}</h3><p>${a}</p></div>`).join('')}
</section>

<section class="sec partner-form-wrap" id="propose" aria-labelledby="h-pfm">
${secHead('제안 보내기', '', 'h-pfm')}
<p class="sec-lead">영업일 기준 3일 안에 적어 주신 이메일로 답해요.${cfg.contactEmail ? ` 이메일(${esc(cfg.contactEmail)})로 직접 보내셔도 돼요.` : ''} 라면 정보 수정이나 사이트 이용 문의는 <a href="/contact/">문의하기</a>를 써 주세요.</p>
<form class="contact-form partner-form" data-partner>
<label class="field"><span>제안 종류</span><select name="kind" required><option value="">골라 주세요</option>${opt(PROPOSAL_KINDS)}</select></label>
<div class="field-row"><label class="field"><span>회사·단체 이름 (개인은 활동 이름)</span><input name="company" maxlength="60" required autocomplete="organization"></label><label class="field"><span>브랜드·제품 이름 (선택)</span><input name="brand" maxlength="60"></label></div>
<div class="field-row"><label class="field"><span>담당자 이름</span><input name="name" maxlength="40" required autocomplete="name"></label><label class="field"><span>부서·직함 (선택)</span><input name="role" maxlength="40" autocomplete="organization-title"></label></div>
<div class="field-row"><label class="field"><span>이메일</span><input type="email" name="email" maxlength="120" required autocomplete="email"></label><label class="field"><span>연락처 (선택)</span><input name="phone" maxlength="30" autocomplete="tel" inputmode="tel"></label></div>
<div class="field-row"><label class="field"><span>웹사이트·참고 링크 (선택)</span><input name="site" maxlength="200" inputmode="url" placeholder="https://"></label><label class="field"><span>관련 라면·제품 (선택)</span><input name="product" maxlength="120" placeholder="예: 신제품 이름, 행사 이름"></label></div>
<div class="field-row"><label class="field"><span>희망 시기 (선택)</span><input name="period" maxlength="60" placeholder="예: 2027년 3월, 출시 일주일 전후"></label><label class="field"><span>예산 (선택)</span><select name="budget"><option value="">고르지 않음</option>${opt(BUDGETS)}</select></label></div>
<label class="field"><span>제목</span><input name="title" maxlength="80" placeholder="한 줄로 요약해 주세요"></label>
<label class="field"><span>제안 내용</span><textarea name="message" rows="8" maxlength="4000" required placeholder="무엇을 함께하고 싶은지, 대상과 규모, 정해진 일정이 있다면 적어 주세요."></textarea></label>
<label class="check"><input type="checkbox" name="agree" required><span>제안 검토와 회신을 위해 회사 이름, 담당자 이름·직함, 이메일, 연락처를 받고 처리 후 1년 동안 보관하는 데 동의해요. <a href="/privacy/">개인정보처리방침</a></span></label>
<label class="hp" aria-hidden="true">비워 두세요<input name="website" tabindex="-1" autocomplete="off"></label>
<p class="form-msg" role="status" aria-live="polite"></p>
<button class="btn btn-main btn-lg" type="submit">제안 보내기</button>
</form>
</section>
</div>`;
  const jsonld = [crumbLd([['/', SITE_NAME], ['/partner/', '제휴·협찬']]), {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }];
  return layout({ title: `제휴·협찬 안내 - 라면 브랜드 협업, 시식단, 광고 문의 | ${SITE_NAME}`, description: `${SITE_NAME}과 함께할 수 있는 일: 신제품 정보 등록, 시식단·제품 협찬, 콘텐츠 협업, 시식회와 행사, 라면몰 제휴. 순위는 팔지 않고, 대가를 받은 글에는 모두 표시해요.`, path: '/partner/', body, jsonld });
}
