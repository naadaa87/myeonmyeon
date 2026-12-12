// 빌드한 public/ 페이지 점검: 제목·설명 겹침, H1 하나, 구조화 데이터(JSON-LD) 문법
// 실행: npm run build 다음에 node scripts/seo-check.mjs  (문제가 있으면 1로 끝나요)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
const titles = new Map(), descs = new Map(), bad = [];
for (const f of walk(OUT)) {
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('<title>') || s.includes('content="noindex')) continue;
  const rel = path.relative(OUT, f);
  const t = (s.match(/<title>(.*?)<\/title>/) || [])[1] || '';
  const d = (s.match(/name="description" content="(.*?)"/) || [])[1] || '';
  if (titles.has(t)) bad.push(`제목 겹침: ${rel} = ${titles.get(t)}`); else titles.set(t, rel);
  if (descs.has(d)) bad.push(`설명 겹침: ${rel} = ${descs.get(d)}`); else descs.set(d, rel);
  const h1 = (s.match(/<h1[ >]/g) || []).length;
  if (h1 !== 1) bad.push(`H1 ${h1}개: ${rel}`);
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { bad.push(`JSON-LD 문법 오류: ${rel}`); } }
}
console.log(bad.length ? `문제 ${bad.length}건\n${bad.slice(0, 30).join('\n')}` : `점검 통과: 공개 페이지 ${titles.size}쪽`);
process.exit(bad.length ? 1 : 0);
