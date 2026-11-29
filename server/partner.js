// 제휴·협찬 제안 받기와 관리 (공개: POST /api/partner, 운영: /api/admin/proposals)
import { json, fail, readBody, clip, oneLine, nowIso, ipHashOf, tooMany, logAction } from './util.js';

// 제안 종류: 공개 양식과 관리 화면이 같은 이름을 써요
export const PROPOSAL_KINDS = {
  launch: '신제품 소개·정보 등록',
  sample: '시식단·제품 협찬',
  content: '콘텐츠 협업·광고',
  event: '행사·시식회·팝업',
  commerce: '라면몰·판매 제휴',
  data: '데이터·리포트',
  media: '취재·미디어',
  etc: '그 밖의 제안',
};
// 진행 단계 (가운데 다섯 단계가 '진행 중인 제안')
export const PROPOSAL_STAGES = {
  new: '새 제안', review: '검토 중', replied: '첫 회신함', talk: '협의 중', doing: '진행 중',
  done: '완료', hold: '보류', declined: '정중히 거절',
};
export const BUDGETS = { none: '아직 정하지 않았어요', product: '제품 제공만', s: '100만 원 미만', m: '100만~500만 원', l: '500만 원 이상' };
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
const URLISH = /^(https?:\/\/)?[^\s]+\.[^\s]{2,}$/i;

export async function proposal(request, env) {
  const b = await readBody(request, 16000);
  if (!b) return fail('보낸 내용을 읽지 못했어요.');
  if (b.website) return json({ ok: true });
  const kind = PROPOSAL_KINDS[b.kind] ? b.kind : '';
  const company = oneLine(b.company, 60);
  const brand = oneLine(b.brand, 60);
  const name = oneLine(b.name, 40);
  const role = oneLine(b.role, 40);
  const email = oneLine(b.email, 120).toLowerCase();
  const phone = oneLine(b.phone, 30).replace(/[^0-9+\-\s()]/g, '');
  const site = oneLine(b.site, 200);
  const product = oneLine(b.product, 120);
  const period = oneLine(b.period, 60);
  const budget = BUDGETS[b.budget] ? b.budget : '';
  const title = oneLine(b.title, 80);
  const message = clip(b.message, 4000);
  if (!kind) return fail('제안 종류를 골라 주세요.');
  if (company.length < 2) return fail('회사나 단체 이름을 적어 주세요. 개인이면 활동명을 적어 주세요.');
  if (name.length < 2) return fail('담당자 이름을 적어 주세요.');
  if (!EMAIL.test(email)) return fail('답을 받을 이메일 주소를 확인해 주세요.');
  if (site && !URLISH.test(site)) return fail('웹사이트나 참고 링크 주소를 확인해 주세요.');
  if (message.length < 20) return fail('제안 내용을 20자 이상 적어 주세요.');
  if (!b.agree) return fail('개인정보 수집·이용에 동의해 주세요.');
  const ipk = await ipHashOf(request);
  if (await tooMany(env.DB, ipk, 'partner', 3, 30)) return fail('짧은 시간에 여러 번 보냈어요. 30분 뒤에 다시 보내 주세요.', 429);
  await logAction(env.DB, ipk, 'partner');
  const now = nowIso();
  const r = await env.DB.prepare('INSERT INTO proposals (created_at, updated_at, kind, company, brand, name, role, email, phone, site, product, period, budget, title, message, page, ip_hash, log) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(now, now, kind, company, brand, name, role, email, phone, site, product, period, budget, title, message, oneLine(b.page, 200), ipk, JSON.stringify([{ at: now, st: 'new', note: '양식으로 접수' }])).run();
  if (env.INQUIRY_WEBHOOK_URL) {
    const text = `면면에 새 제휴 제안이 왔어요: [${PROPOSAL_KINDS[kind]}] ${company} - ${title || message.slice(0, 30)}… 관리 화면 '제휴·협찬'에서 확인하세요.`;
    try { await fetch(env.INQUIRY_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, content: text }) }); } catch (e) { /* 알림 실패는 넘어가요 */ }
  }
  return json({ ok: true, id: r.meta.last_row_id });
}

// 운영 관리: 목록, 단계·메모 바꾸기, 지우기
export async function adminProposals(request, env, id) {
  const db = env.DB;
  const m = request.method;
  if (!id && m === 'GET') {
    const { results } = await db.prepare('SELECT * FROM proposals ORDER BY id DESC LIMIT 500').all();
    const counts = {};
    for (const k of Object.keys(PROPOSAL_STAGES)) counts[k] = 0;
    for (const r of results) { counts[r.status] = (counts[r.status] || 0) + 1; delete r.ip_hash; try { r.log = JSON.parse(r.log || '[]'); } catch (e) { r.log = []; } }
    return json({ ok: true, kinds: PROPOSAL_KINDS, stages: PROPOSAL_STAGES, budgets: BUDGETS, counts, proposals: results });
  }
  if (/^\d+$/.test(id || '') && m === 'POST') {
    const b = await readBody(request, 4000) || {};
    const row = await db.prepare('SELECT status, log FROM proposals WHERE id = ?').bind(Number(id)).first();
    if (!row) return fail('제안을 찾지 못했어요.', 404);
    const status = PROPOSAL_STAGES[b.status] ? b.status : row.status;
    const next = /^\d{4}-\d{2}-\d{2}$/.test(b.next_at || '') ? b.next_at : '';
    const amount = Math.max(0, Math.min(1e10, Math.round(Number(String(b.amount || 0).replace(/[^\d]/g, '')) || 0)));
    let log = [];
    try { log = JSON.parse(row.log || '[]'); } catch (e) { log = []; }
    const note = oneLine(b.note, 200);
    const now = nowIso();
    if (status !== row.status || note) log.push({ at: now, st: status, note });
    await db.prepare('UPDATE proposals SET status = ?, memo = ?, next_at = ?, amount = ?, updated_at = ?, log = ? WHERE id = ?')
      .bind(status, clip(b.memo, 2000), next, amount, now, JSON.stringify(log.slice(-50)), Number(id)).run();
    return json({ ok: true, log: log.slice(-50) });
  }
  if (/^\d+$/.test(id || '') && m === 'DELETE') {
    await db.prepare('DELETE FROM proposals WHERE id = ?').bind(Number(id)).run();
    return json({ ok: true });
  }
  return fail('알 수 없는 요청이에요.', 404);
}

// 대시보드 할 일: 새 제안, 다음 연락일이 지난 제안
export async function proposalTodo(db, today) {
  const r = await db.prepare(`SELECT SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS fresh,
    SUM(CASE WHEN status IN ('review','replied','talk','doing') AND next_at != '' AND next_at <= ? THEN 1 ELSE 0 END) AS due,
    SUM(CASE WHEN status IN ('review','replied','talk','doing') THEN 1 ELSE 0 END) AS open FROM proposals`).bind(today).first();
  return { fresh: (r && r.fresh) || 0, due: (r && r.due) || 0, open: (r && r.open) || 0 };
}
