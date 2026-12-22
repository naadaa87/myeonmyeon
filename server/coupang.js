// 쿠팡 파트너스 Open API: 채널 아이디를 붙인 링크 만들기, 실적 리포트 받기
// - 키는 Cloudflare 비밀 값 COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY (같은 계정 키를 면면·픽키맘·룰룰이 함께 써요)
// - 채널 아이디는 COUPANG_SUB_ID (없으면 myeonmyeon). 쿠팡 파트너스 → 채널 아이디 관리에 등록된 이름만 정산돼요
// - 한도는 계정 전체에 걸려서, 이 사이트는 한 시간에 쓸 양을 아래 BUDGET만큼으로 스스로 줄여요
//   (공식 문서 2026-12-22 확인: 상품 검색 1분에 50번, 리포트 1시간에 500번. 우리는 그보다 훨씬 적게 써요)
// - 일은 /api/cp-tick 이 조금씩 해요. GitHub Actions가 30분마다 한 번 불러요(.github/workflows/coupang.yml)
import { json, fail, nowIso, kstDay, assetJSON } from './util.js';

const HOST = 'https://api-gateway.coupang.com';
const BASE = '/v2/providers/affiliate_open_api/apis/openapi/v1';
export const BUDGET = { search: 24, deeplink: 12, report: 6 }; // 한 시간에 이 사이트가 쓰는 최대 횟수
const PER_TICK = { search: 12, deeplink: 6 };                   // 한 번 돌 때 최대 횟수
const RECHECK_DAYS = 30;                                         // 상품 링크를 다시 확인하는 주기
const PAUSE_HOURS = 6;                                           // 429(너무 많은 요청)를 받으면 쉬는 시간

export const hasKeys = (env) => !!(env.COUPANG_ACCESS_KEY && env.COUPANG_SECRET_KEY);
export const subIdOf = (env) => (/^[A-Za-z0-9]{8,20}$/.test(env.COUPANG_SUB_ID || '') ? env.COUPANG_SUB_ID : 'myeonmyeon');
export const searchUrl = (q) => `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(q)}&channel=user`;
// 화면에 내보내도 되는 파트너스 링크 모양
export const partnerLink = (u) => /^https:\/\/(link\.coupang\.com\/(a\/[A-Za-z0-9]+|re\/[A-Z]+\?[^\s"'<>]+)|coupa\.ng\/[A-Za-z0-9]+)$/.test(u || '');

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
class ApiError extends Error { constructor(msg, status) { super(msg); this.status = status; } }

// 서명해서 부르기. 서명 문장 = 시각 + 방법 + 경로 + 쿼리('?' 없이)
async function call(env, method, path, query = '', body = null) {
  const d = new Date().toISOString();
  const signed = `${d.slice(2, 4)}${d.slice(5, 7)}${d.slice(8, 10)}T${d.slice(11, 13)}${d.slice(14, 16)}${d.slice(17, 19)}Z`;
  const signature = await hmacHex(env.COUPANG_SECRET_KEY, `${signed}${method}${BASE}${path}${query}`);
  const r = await fetch(`${HOST}${BASE}${path}${query ? `?${query}` : ''}`, {
    method,
    headers: { 'content-type': 'application/json;charset=UTF-8', authorization: `CEA algorithm=HmacSHA256, access-key=${env.COUPANG_ACCESS_KEY}, signed-date=${signed}, signature=${signature}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 429) throw new ApiError('쿠팡 API 호출 한도에 걸렸어요', 429);
  if (!r.ok || String(j.rCode) !== '0') throw new ApiError(j.rMessage || j.message || `쿠팡 API 응답 ${r.status}`, r.status);
  return j.data;
}

// ---------- 상태 값 (kv 표) ----------
const kvGet = async (db, k) => { const r = await db.prepare('SELECT v FROM kv WHERE k = ?').bind(k).first(); return r ? r.v : ''; };
const kvSet = (db, k, v) => db.prepare('INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v').bind(k, String(v));
const hourKey = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 13); // 한국 시각 YYYY-MM-DDTHH

async function used(db, kind) {
  const r = await db.prepare('SELECT n FROM cp_budget WHERE hour = ? AND kind = ?').bind(hourKey(), kind).first();
  return r ? r.n : 0;
}
async function spend(db, kind, n = 1) {
  await db.prepare('INSERT INTO cp_budget (hour, kind, n) VALUES (?, ?, ?) ON CONFLICT (hour, kind) DO UPDATE SET n = n + excluded.n').bind(hourKey(), kind, n).run();
}
async function left(db, kind) { return Math.max(0, BUDGET[kind] - await used(db, kind)); }

// ---------- 상품 고르기 ----------
// 쿠팡 검색 결과 가운데 도감의 그 라면이 분명한 상품만 골라요. 애매하면 고르지 않아요(엉뚱한 상품 연결 금지)
// 상품 이름에서 회사 이름·중량·개수·포장 말을 뺀 나머지가 도감 이름과 똑같을 때만 골라요
// (여러 라면을 섞은 세트, 다른 맛, 사은품 끼운 상품은 고르지 않아요)
export const ALGO = '2';
const norm = (s) => String(s || '').toLowerCase().replace(/[\s\-_.,·:;!?'"()[\]{}/+&~×*]/g, '');
const BRANDS = ['농심', '오뚜기', '삼양식품', '삼양', '팔도', '하림', '더미식', '풀무원'];
const PACK = ['멀티팩', '멀티', '봉지라면', '컵라면', '봉지', '박스', '번들', '대용량', '정품', '무료배송', '한박스', '라면box', 'box'];
const MIXED = /세트|모음|혼합|골라|샘플러|증정|사은품|선물|기획|구성|외\s*\d|[+&]/;
const CUPWORD = ['컵', '사발', '용기'];
export function coreName(productName) {
  let t = String(productName || '').toLowerCase()
    .replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(/\d+(\.\d+)?\s*(kg|g|ml|l|개입|개|입|봉|팩|p|ea|매|박스|box|번들|묶음|인분)/g, ' ')
    .replace(/\d+\s*[x×*]\s*\d+/g, ' ')
    .replace(/[x×*]\s*\d+/g, ' ')
    .replace(/(^|\s)[x×*](?=\s|$)/g, ' ');
  for (const w of BRANDS) t = t.split(w).join(' ');
  t = norm(t);
  for (const w of PACK) t = t.split(w).join('');
  return t;
}
export function pickProduct(it, products) {
  const nameN = norm(it.n);
  for (const p of products || []) {
    const raw = String(p.productName || '');
    if (!raw || !p.productUrl) continue;
    if (MIXED.test(raw)) continue;
    const pn = norm(raw);
    if (it.b && !pn.includes(norm(it.b))) continue;
    const want = coreName(it.n);
    if (!want || coreName(raw) !== want) continue;
    const cupish = CUPWORD.some((w) => pn.includes(w));
    if (it.f === 'bag' && cupish && !CUPWORD.some((w) => nameN.includes(w))) continue;
    if ((it.f === 'cup' || it.f === 'bigcup') && !cupish && !CUPWORD.some((w) => nameN.includes(w))) continue;
    return p;
  }
  return null;
}

// ---------- 한 번 돌기 ----------
// 1) 실적 리포트(하루 한 번, 오후 4시 이후) 2) 라면 상품 링크(검색 API) 3) 검색 결과 링크(딥링크 API)
export async function tick(request, env, { force = false } = {}) {
  const db = env.DB;
  if (!hasKeys(env)) return { ok: false, reason: 'no-keys' };
  const now = Date.now();
  const pause = Number(await kvGet(db, 'cp:pause')) || 0;
  if (pause > now) return { ok: true, paused: true, until: new Date(pause).toISOString() };
  const last = Number(await kvGet(db, 'cp:tick')) || 0;
  if (!force && now - last < 10 * 60e3) return { ok: true, skipped: 'too-soon' };
  await kvSet(db, 'cp:tick', now).run();
  // 상품 고르는 기준이 바뀌면 상품 링크를 처음부터 다시 찾아요
  if ((await kvGet(db, 'cp:algo')) !== ALGO) {
    await db.batch([db.prepare("DELETE FROM cp_links WHERE kind IN ('product', 'none')"), kvSet(db, 'cp:algo', ALGO)]);
  }

  const out = { ok: true, report: null, products: 0, searchLinks: 0, nomatch: 0, errors: [] };
  const sub = subIdOf(env);
  try {
    out.report = await syncReport(env, db);
    const shop = await assetJSON(env, request, '/data/shop.json');
    if (shop) {
      const r1 = await linkProducts(env, db, shop.items, sub);
      const r2 = await linkSearches(env, db, shop.items, sub);
      Object.assign(out, { products: r1.made, nomatch: r1.nomatch, searchLinks: r2.made });
    }
  } catch (e) {
    out.errors.push(String(e.message || e).slice(0, 200));
    if (e.status === 429) await kvSet(db, 'cp:pause', now + PAUSE_HOURS * 3600e3).run();
    await kvSet(db, 'cp:err', `${nowIso()} ${String(e.message || e).slice(0, 180)}`).run();
  }
  return out;
}

const ymd = (d) => d.replace(/-/g, '');
async function syncReport(env, db) {
  const kstHour = new Date(Date.now() + 9 * 3600e3).getUTCHours();
  const today = kstDay();
  if ((await kvGet(db, 'cp:report')) === today || kstHour < 16) return null;
  if (await left(db, 'report') < 2) return null;
  const end = kstDay(1), start = kstDay(30); // 어제까지 30일
  const rows = [];
  for (let page = 0; page < 3; page++) {
    await spend(db, 'report');
    const data = await call(env, 'GET', '/reports/commission', `startDate=${ymd(start)}&endDate=${ymd(end)}&page=${page}`);
    const list = Array.isArray(data) ? data : [];
    rows.push(...list);
    if (list.length < 1000) break;
  }
  const t = nowIso();
  const day = (s) => `${String(s).slice(0, 4)}-${String(s).slice(4, 6)}-${String(s).slice(6, 8)}`;
  const agg = {};
  for (const x of rows) {
    if (!/^\d{8}$/.test(String(x.date || ''))) continue;
    const k = `${day(x.date)}|${String(x.subId || '').slice(0, 30)}`;
    const a = agg[k] ||= { clicks: 0, orders: 0, cancels: 0, gmv: 0, commission: 0 };
    a.clicks += Number(x.click) || 0; a.orders += Number(x.order) || 0; a.cancels += Number(x.cancel) || 0;
    a.gmv += Number(x.gmv) || 0; a.commission += Number(x.commission) || 0;
  }
  const stmts = Object.entries(agg).map(([k, a]) => {
    const [d, s] = k.split('|');
    return db.prepare(`INSERT INTO cp_report (day, sub_id, clicks, orders, cancels, gmv, commission, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (day, sub_id) DO UPDATE SET clicks = excluded.clicks, orders = excluded.orders, cancels = excluded.cancels, gmv = excluded.gmv, commission = excluded.commission, updated_at = excluded.updated_at`)
      .bind(d, s, a.clicks, a.orders, a.cancels, a.gmv, a.commission, t);
  });
  // 면면 채널 숫자는 '쿠팡 실적 입력' 표에도 넣어요 (손으로 넣은 날은 건드리지 않아요)
  const sub = subIdOf(env);
  for (const [k, a] of Object.entries(agg)) {
    const [d, s] = k.split('|');
    if (s !== sub) continue;
    stmts.push(db.prepare(`INSERT INTO cp_daily (day, clicks, orders, gmv, commission, cancels, memo, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (day) DO UPDATE SET clicks = excluded.clicks, orders = excluded.orders, gmv = excluded.gmv, commission = excluded.commission, cancels = excluded.cancels, memo = excluded.memo, updated_at = excluded.updated_at
      WHERE cp_daily.memo LIKE 'API%'`).bind(d, a.clicks, a.orders, a.gmv, a.commission, a.cancels, `API 자동(${sub} 채널)`, t));
  }
  stmts.push(kvSet(db, 'cp:report', today));
  for (let i = 0; i < stmts.length; i += 50) await db.batch(stmts.slice(i, i + 50));
  return { rows: rows.length, days: Object.keys(agg).length };
}

// 라면: 상품 검색으로 '그 라면' 상품을 찾아 채널 링크를 붙여요
async function linkProducts(env, db, items, sub) {
  let n = Math.min(PER_TICK.search, await left(db, 'search'));
  if (!n) return { made: 0, nomatch: 0 };
  const { results } = await db.prepare('SELECT id, kind, status, checked_at FROM cp_links').all();
  const done = new Map(results.map((r) => [r.id, r]));
  const old = new Date(Date.now() - RECHECK_DAYS * 86400e3).toISOString();
  const todo = Object.entries(items).filter(([, it]) => it.k === 'r')
    .filter(([id]) => !done.has(id) || done.get(id).checked_at < old)
    .sort(([a], [b]) => (done.has(a) ? 1 : 0) - (done.has(b) ? 1 : 0))
    .slice(0, n);
  let made = 0, nomatch = 0;
  const t = nowIso();
  for (const [id, it] of todo) {
    await spend(db, 'search');
    const q = `keyword=${encodeURIComponent(it.q)}&limit=10&subId=${encodeURIComponent(sub)}`;
    const data = await call(env, 'GET', '/products/search', q);
    const p = pickProduct(it, data && data.productData);
    const prev = done.get(id);
    if (p && partnerLink(p.productUrl)) {
      await db.prepare(`INSERT INTO cp_links (id, url, kind, sub_id, product_id, product_name, status, checked_at, updated_at) VALUES (?, ?, 'product', ?, ?, ?, 'ok', ?, ?)
        ON CONFLICT (id) DO UPDATE SET url = excluded.url, kind = excluded.kind, sub_id = excluded.sub_id, product_id = excluded.product_id, product_name = excluded.product_name, status = 'ok', checked_at = excluded.checked_at, updated_at = excluded.updated_at`)
        .bind(id, p.productUrl, sub, String(p.productId || ''), String(p.productName || '').slice(0, 120), t, t).run();
      made++;
    } else if (prev && prev.kind === 'product') {
      // 전에 찾은 상품이 이번 검색에서 안 보여요: 링크는 두고 '확인 필요'로 표시
      await db.prepare("UPDATE cp_links SET status = 'check', checked_at = ? WHERE id = ?").bind(t, id).run();
      nomatch++;
    } else {
      // 같은 상품이 분명하지 않으면 링크를 만들지 않아요 (있던 링크는 그대로 둬요)
      await db.prepare(`INSERT INTO cp_links (id, url, kind, sub_id, product_id, product_name, status, checked_at, updated_at) VALUES (?, '', 'none', ?, '', ?, 'nomatch', ?, ?)
        ON CONFLICT (id) DO UPDATE SET status = 'nomatch', product_name = excluded.product_name, checked_at = excluded.checked_at`)
        .bind(id, sub, String((data && data.productData && data.productData[0] && data.productData[0].productName) || '').slice(0, 120), t, t).run();
      nomatch++;
    }
  }
  return { made, nomatch };
}

// 재료·도구·묶음·진열대 상품: 쿠팡 검색 결과 페이지를 채널 링크로 (10개씩 한 번에)
async function linkSearches(env, db, items, sub) {
  let calls = Math.min(PER_TICK.deeplink, await left(db, 'deeplink'));
  if (!calls) return { made: 0 };
  const { results } = await db.prepare("SELECT id, updated_at FROM cp_links WHERE kind = 'search'").all();
  const have = new Set(results.map((r) => r.id));
  const todo = Object.entries(items).filter(([id, it]) => it.k && it.k !== 'r' && !have.has(id)).slice(0, calls * 10);
  let made = 0;
  const t = nowIso();
  for (let i = 0; i < todo.length; i += 10) {
    const chunk = todo.slice(i, i + 10);
    await spend(db, 'deeplink');
    const data = await call(env, 'POST', '/deeplink', '', { coupangUrls: chunk.map(([, it]) => searchUrl(it.q)), subId: sub });
    const byUrl = new Map((data || []).map((d) => [d.originalUrl, d.shortenUrl || d.landingUrl]));
    const stmts = [];
    for (const [id, it] of chunk) {
      const u = byUrl.get(searchUrl(it.q));
      if (!partnerLink(u)) continue;
      stmts.push(db.prepare(`INSERT INTO cp_links (id, url, kind, sub_id, product_id, product_name, status, checked_at, updated_at) VALUES (?, ?, 'search', ?, '', ?, 'ok', ?, ?)
        ON CONFLICT (id) DO UPDATE SET url = excluded.url, kind = 'search', sub_id = excluded.sub_id, status = 'ok', checked_at = excluded.checked_at, updated_at = excluded.updated_at`)
        .bind(id, u, sub, String(it.q).slice(0, 120), t, t));
    }
    if (stmts.length) await db.batch(stmts);
    made += stmts.length;
  }
  return { made };
}

// ---------- 화면·관리용 ----------
// 구매 버튼이 쓸 링크: 채널 링크 > 관리 화면에서 붙여 넣은 링크
export async function linkMap(db) {
  const links = {};
  try {
    const [a, b] = await db.batch([
      db.prepare('SELECT id, url FROM shop_links'),
      db.prepare("SELECT id, url FROM cp_links WHERE url != '' AND status IN ('ok', 'check')"),
    ]);
    for (const r of a.results) if (partnerLink(r.url)) links[r.id] = r.url;
    for (const r of b.results) if (partnerLink(r.url)) links[r.id] = r.url;
  } catch (e) { /* 표가 아직 없으면 빈 목록 */ }
  return links;
}

export async function cpTickRoute(request, env) {
  if (!hasKeys(env)) return json({ ok: false, reason: 'no-keys' });
  const r = await tick(request, env);
  // 바깥에서 부르는 주소라 자세한 내용은 내보내지 않아요
  return json({ ok: r.ok, paused: !!r.paused, skipped: r.skipped || '', products: r.products || 0, searchLinks: r.searchLinks || 0, report: !!r.report, errors: (r.errors || []).length });
}

// 관리 화면: 상태와 채널별 실적
export async function adminCpApi(request, env, parts) {
  const db = env.DB;
  const [action] = parts;
  if (action === 'run' && request.method === 'POST') {
    if (!hasKeys(env)) return fail('Cloudflare에 COUPANG_ACCESS_KEY와 COUPANG_SECRET_KEY가 없어요.', 400);
    return json(await tick(request, env, { force: true }));
  }
  if (action === 'retry' && request.method === 'POST') {
    // '찾지 못함' 라면을 다음 차례에 다시 찾게 해요
    await db.prepare("DELETE FROM cp_links WHERE status = 'nomatch'").run();
    return json({ ok: true });
  }
  if (request.method !== 'GET') return fail('없는 주소예요.', 404);
  const shop = await assetJSON(env, request, '/data/shop.json');
  const items = (shop && shop.items) || {};
  const [links, rep, budget, kv] = await db.batch([
    db.prepare('SELECT id, kind, status, product_name, checked_at, url FROM cp_links'),
    db.prepare('SELECT * FROM cp_report WHERE day >= ? ORDER BY day DESC, sub_id').bind(kstDay(60)),
    db.prepare('SELECT kind, n FROM cp_budget WHERE hour = ?').bind(hourKey()),
    db.prepare("SELECT k, v FROM kv WHERE k IN ('cp:tick', 'cp:report', 'cp:pause', 'cp:err')"),
  ]);
  const st = Object.fromEntries(kv.results.map((r) => [r.k, r.v]));
  const L = links.results;
  const count = (f) => L.filter(f).length;
  const ramenIds = Object.keys(items).filter((id) => items[id].k === 'r');
  const otherIds = Object.keys(items).filter((id) => items[id].k && items[id].k !== 'r');
  return json({
    ok: true, keys: hasKeys(env), subId: subIdOf(env), budget: BUDGET,
    used: Object.fromEntries(budget.results.map((r) => [r.kind, r.n])),
    lastTick: st['cp:tick'] ? new Date(Number(st['cp:tick'])).toISOString() : '', lastReport: st['cp:report'] || '',
    pausedUntil: Number(st['cp:pause']) > Date.now() ? new Date(Number(st['cp:pause'])).toISOString() : '', lastError: st['cp:err'] || '',
    ramen: { total: ramenIds.length, product: count((x) => x.kind === 'product' && x.status === 'ok'), check: count((x) => x.status === 'check'), nomatch: count((x) => x.status === 'nomatch'), waiting: ramenIds.filter((id) => !L.some((x) => x.id === id)).length },
    others: { total: otherIds.length, done: count((x) => x.kind === 'search') },
    problems: L.filter((x) => x.status !== 'ok').map((x) => ({ id: x.id, n: (items[x.id] || {}).n || x.id, status: x.status, seen: x.product_name, at: x.checked_at })).slice(0, 300),
    report: rep.results,
  });
}
