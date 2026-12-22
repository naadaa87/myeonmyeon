// 라면몰: 쿠팡 파트너스 링크 이동과 관리
import { json, fail, readBody, nowIso, kstDay, assetJSON } from './util.js';
import { logClick, isBot } from './kpi.js';
import { linkMap, partnerLink, hasKeys, tick } from './coupang.js';

export const searchUrl = (q) => `https://www.coupang.com/np/search?component=&q=${encodeURIComponent(q)}&channel=user`;
const okLink = (u) => /^https:\/\/(link\.coupang\.com|coupa\.ng|www\.coupang\.com|m\.coupang\.com)\//.test(u || '');

// /go/{상품} : 파트너스 링크로 보내고 하루 단위로 몇 번 눌렸는지 세요
export async function go(request, env, id) {
  const fallback = new URL('/shop/', request.url).toString();
  if (!/^[a-z0-9-]{1,60}$/.test(id || '')) return Response.redirect(fallback, 302);
  const shop = await assetJSON(env, request, '/data/shop.json');
  const item = shop && shop.items[id];
  if (!item) return Response.redirect(fallback, 302);
  let target = item.u || searchUrl(item.q);
  if (env.DB) {
    try {
      const row = await env.DB.prepare('SELECT url FROM shop_links WHERE id = ?').bind(id).first();
      if (row && okLink(row.url)) target = row.url;
      const cp = await env.DB.prepare("SELECT url FROM cp_links WHERE id = ? AND url != '' AND status IN ('ok', 'check')").bind(id).first();
      if (cp && partnerLink(cp.url)) target = cp.url;
      const src = (new URL(request.url).searchParams.get('from') || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
      if (!isBot(request)) {
        await env.DB.prepare('INSERT INTO shop_clicks (day, id, src, n) VALUES (?, ?, ?, 1) ON CONFLICT (day, id, src) DO UPDATE SET n = n + 1').bind(kstDay(), id, src).run();
        await logClick(request, env, id, src);
      }
    } catch (e) { /* 표가 아직 없으면 그냥 보내요 */ }
  }
  // 파트너스 링크로 바로 이동한 클릭은 기록만 남기고 끝내요 (화면 스크립트가 보내요)
  if (new URL(request.url).searchParams.get('log') === '1') return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
  return new Response(null, { status: 302, headers: { location: target, 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'referrer-policy': 'no-referrer-when-downgrade' } });
}

export async function adminShop(request, env, parts) {
  const db = env.DB;
  const [action] = parts;
  if (!action && request.method === 'GET') {
    const url = new URL(request.url);
    const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 30, 1), 365);
    const [links, clicks, bySrc] = await db.batch([
      db.prepare('SELECT id, url, updated_at FROM shop_links'),
      db.prepare('SELECT id, SUM(n) AS n FROM shop_clicks WHERE day >= ? GROUP BY id').bind(kstDay(days - 1)),
      db.prepare("SELECT src, SUM(n) AS n FROM shop_clicks WHERE day >= ? GROUP BY src ORDER BY n DESC LIMIT 20").bind(kstDay(days - 1)),
    ]);
    let ch = [];
    try { ch = (await db.prepare("SELECT id, url, kind, status FROM cp_links WHERE url != ''").all()).results; } catch (e) { ch = []; }
    return json({ ok: true, days, api: hasKeys(env), links: links.results, channel: ch, clicks: clicks.results, sources: bySrc.results });
  }
  if (action === 'link' && request.method === 'POST') {
    const b = await readBody(request, 2000);
    if (!b || !/^[a-z0-9-]{1,60}$/.test(b.id || '')) return fail('상품을 알 수 없어요.');
    const u = String(b.url || '').trim();
    if (!u) {
      await db.prepare('DELETE FROM shop_links WHERE id = ?').bind(b.id).run();
      return json({ ok: true, removed: true });
    }
    if (!okLink(u)) return fail('쿠팡 파트너스 링크(https://link.coupang.com/...)를 넣어 주세요.');
    await db.prepare('INSERT INTO shop_links (id, url, updated_at) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET url = excluded.url, updated_at = excluded.updated_at').bind(b.id, u, nowIso()).run();
    return json({ ok: true });
  }
  if (action === 'auto' && request.method === 'POST') {
    if (!hasKeys(env)) return fail('Cloudflare에 COUPANG_ACCESS_KEY와 COUPANG_SECRET_KEY가 없어요. 쿠팡 파트너스 API 키를 넣어 주세요.', 400);
    const r = await tick(request, env, { force: true });
    if (r.errors && r.errors.length) return fail(`쿠팡 API: ${r.errors[0]}`, 502);
    return json({ ok: true, made: (r.products || 0) + (r.searchLinks || 0), paused: !!r.paused });
  }
  return fail('없는 주소예요.', 404);
}

// 화면에서 쓰는 파트너스 링크 목록 (구매 버튼이 쿠팡 파트너스 링크로 바로 가도록)
export async function publicLinks(env) {
  const links = env.DB ? await linkMap(env.DB) : {};
  return new Response(JSON.stringify({ ok: true, links }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
