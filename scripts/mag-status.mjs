// 면면 매거진 현황: 최근 글, 다음에 쓸 분류와 남은 주제를 보여 줘요.
// 실행: node scripts/mag-status.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/magazine-plan.json'), 'utf8'));
const dir = path.join(ROOT, 'content/magazine');
const posts = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.endsWith('.json'))
  .map((f) => ({ f, ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }))
  .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
const recent = posts.slice(-12).reverse();
const kst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');

console.log(`지금(한국 시간): ${kst}`);
console.log(`글 수: ${posts.length}편\n\n[최근 글]`);
for (const p of recent) console.log(`- ${p.date} ${p.time || ''} [${p.cat}] ${p.title}  ← 라면: ${(p.ramen || []).join(', ')}`);

const lastUse = Object.fromEntries(plan.cats.map((c) => [c.id, '']));
for (const p of posts) if (p.date > (lastUse[p.cat] || '')) lastUse[p.cat] = p.date;
const lastCat = posts.length ? posts[posts.length - 1].cat : '';
const order = plan.cats.filter((c) => c.id !== lastCat).sort((a, b) => (lastUse[a.id] || '0').localeCompare(lastUse[b.id] || '0'));
console.log('\n[분류별 마지막 글 → 오래된 순서가 다음 후보]');
for (const c of order) console.log(`- ${c.id} (${c.label}): ${lastUse[c.id] || '아직 없음'}`);

const used = new Set(posts.map((p) => p.plan).filter(Boolean));
console.log('\n[남은 주제, 다음 후보 분류 세 개]');
for (const c of order.slice(0, 3)) {
  const left = plan.topics.filter((t) => t.cat === c.id && !used.has(t.id));
  console.log(`- ${c.label}: ${left.length ? left.map((t) => `${t.id} "${t.t}"`).join(' / ') : '목록에 남은 주제 없음(새 주제를 찾아 쓰기)'}`);
}
const recentRamen = [...new Set(recent.slice(0, 10).flatMap((p) => p.ramen || []))];
console.log(`\n[최근 10편에 나온 라면(대표로 다시 쓰지 않기)]\n${recentRamen.join(', ') || '없음'}`);
