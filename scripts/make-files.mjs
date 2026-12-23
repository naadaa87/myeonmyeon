// 라면 자료실(/files/)의 인쇄용 PDF와 미리 보기 그림을 만들어요.
// 사이트 빌드에는 필요 없고, 표 내용을 고쳤을 때만 내 컴퓨터에서 한 번 돌려요.
// 실행: node scripts/make-files.mjs   (playwright, sharp와 크롬이 있어야 해요)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, RAMEN, esc } from './lib.mjs';

const req = createRequire(process.env.NODE_PATH ? path.join(process.env.NODE_PATH, 'x.js') : import.meta.url);
const { chromium } = req('playwright');
const sharp = req('sharp');
const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/guide.json'), 'utf8'));
const guide = (s) => G.guides.find((g) => g.s === s);
const num = (n) => n.toLocaleString('ko-KR');

const css = `@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}body{width:210mm;height:297mm;padding:15mm 15mm 12mm;font-family:Pretendard,"Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#26221F;font-size:11pt;line-height:1.45;word-break:keep-all;display:flex;flex-direction:column;background:#fff}
h1{font-size:23pt;font-weight:900;letter-spacing:-.04em;margin:0 0 2mm;line-height:1.2}h2{font-size:13.5pt;font-weight:900;margin:6mm 0 2mm;letter-spacing:-.02em}.lead{margin:0 0 5mm;color:#4A433E}
header{border-bottom:2.5pt solid #D93A26;margin-bottom:5mm;padding-bottom:1mm}table{width:100%;border-collapse:collapse}th,td{border:.6pt solid #cfc4b6;padding:2mm 2.4mm;text-align:left;vertical-align:middle}thead th{background:#FBE9E4;font-weight:800}tbody th{font-weight:800}
footer{margin-top:auto;padding-top:3mm;display:flex;justify-content:space-between;font-size:9pt;color:#776E67}main{flex:1;display:flex;flex-direction:column;min-height:0}.box{display:inline-block;width:4.4mm;height:4.4mm;border:1.1pt solid #26221F;border-radius:1mm;vertical-align:-0.8mm;margin-right:2mm;flex:none}.r{text-align:right}.c{text-align:center}ul{margin:0;padding:0;list-style:none}`;
const page = (title, lead, body, foot = '', extra = '') => `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(title)} | 면면</title><style>${css}${extra}</style><body><header><h1>${esc(title)}</h1><p class="lead" style="margin-bottom:2mm">${lead}</p></header><main>${body}</main><footer><span>${foot}</span><b>면면 myeonmyeon.com</b></footer></body></html>`;
const table = (head, rows, w = []) => `<table>${w.length ? `<colgroup>${w.map((x) => `<col style="width:${x}">`).join('')}</colgroup>` : ''}<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;

const wt = guide('water-time').table, wm = guide('water-for-many').table;
const shu = RAMEN.filter((r) => r.shu && r.shu.v > 0).sort((a, b) => b.shu.v - a.shu.v);
const top = 12000;
const camp = {
  '불과 그릇': ['코펠이나 냄비', '휴대용 버너', '부탄가스 (여분 하나 더)', '라이터', '냄비 집게나 장갑', '바람막이'],
  '먹을 것': ['라면', '재어 온 물', '달걀 (통에 담아서)', '대파·김치', '즉석밥', '소시지나 만두'],
  '먹는 도구': ['젓가락·숟가락', '국자', '앞접시나 컵', '가위', '마실 물', '물티슈'],
  '뒷정리': ['쓰레기봉투 (일반·재활용)', '국물 담아 올 통', '키친타월', '작은 수세미', '지퍼백', '손전등'],
};
const bingo = ['계란 풀지 않고 반숙 성공', '처음 보는 회사 라면 먹기', '비빔면에 삼겹살', '국물 남기기 3번', '산이나 바다에서 컵라면', '짜파구리 만들기', '친구에게 라면 끓여 주기', '해외 라면 하나 먹기', '남은 국물로 볶음밥', '새로 나온 라면 먹기', '스프 반만 넣고 끓이기', '콩나물 라면 끓이기', '채식 라면 먹기', '물 양 계량컵으로 재기', '라면 이름 가리고 맞히기', '편의점 단독 라면 찾기', '순두부 넣어 보기', '5,000 SHU 넘는 라면 먹기', '1980년대에 나온 라면 먹기', '라면땅 만들기', '건면 라면 먹기', '들깻가루 넣어 보기', '치즈 올려 먹기', '한 그릇 기록 남기기'];

const sheets = {
  'water-time': ['ramen-water-time.pdf', page('라면 물 양과 끓이는 시간', '봉지 조리법 기준이에요. 제품이 바뀌면 손에 든 봉지를 따라 주세요.',
    `<h2 style="margin-top:0">제품별 물 양과 시간</h2>${table(wt.head, wt.rows, ['25%', '22%', '16%', '37%'])}<h2>여러 개 끓일 때 (한 봉지 550ml 라면)</h2>${table(['개수', '넣는 물', '종이컵으로'], wm.rows.map((r) => [r[0], r[1], r[3]]), ['25%', '35%', '40%'])}<h2>한 번만 기억하세요</h2><ul style="display:grid;gap:1.6mm"><li>· 종이컵을 가득 채우면 185ml쯤, 세 컵이면 라면 하나예요.</li><li>· 꼬들꼬들한 면이 좋으면 적힌 시간보다 30초 일찍 불을 꺼요.</li><li>· 여러 개를 끓일 때는 물을 곱한 만큼 다 붓지 않아요.</li></ul>`, '2026년 11월 확인 · 제조사 포장과 판매처 표기', 'table{font-size:10.5pt}')],
  stock: ['ramen-stock-sheet.pdf', page('라면 재고·소비기한 정리표', '소비기한이 빠른 라면부터 적고, 먹을 때마다 개수를 지워요.',
    `<table class="fill"><colgroup><col style="width:34%"><col style="width:13%"><col style="width:20%"><col style="width:18%"><col style="width:15%"></colgroup><thead><tr><th>라면 이름</th><th class="c">개수</th><th class="c">소비기한</th><th class="c">둔 곳</th><th class="c">다 먹음</th></tr></thead><tbody>${Array.from({ length: 20 }, () => '<tr><td></td><td></td><td></td><td></td><td class="c"><span class="box" style="margin:0"></span></td></tr>').join('')}</tbody></table><p style="margin:4mm 0 0">· 햇빛과 습기를 피하고, 오래 둘 라면은 뚜껑 있는 통에 담아요. &nbsp; · 비상용 라면은 6개월마다 바꿔요.</p>`, '정리한 날 ______년 ____월 ____일', '.fill td{height:9.4mm}')],
  tasting: ['ramen-tasting-sheet.pdf', page('라면 시식 평가지', '이름을 가리고 맛본 뒤 동그라미를 쳐요. 숫자가 클수록 강한 맛이에요.',
    `<p style="margin:0 0 4mm">맛본 사람 ________________ &nbsp;&nbsp; 날짜 ______년 ____월 ____일</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm;flex:1">${['가', '나', '다', '라'].map((k) => `<section class="ts"><h2>${k}번 라면</h2><p class="ln">내가 짐작한 이름</p>${[['국물 맛', '싱거움', '진함'], ['매운맛', '안 매움', '매움'], ['면발', '부드러움', '쫄깃함'], ['짠맛', '삼삼함', '짬'], ['전체 점수', '별로', '최고']].map(([n, a, b]) => `<div class="sc"><b>${n}</b><span>${a}</span>${[1, 2, 3, 4, 5].map((x) => `<i>${x}</i>`).join('')}<span>${b}</span></div>`).join('')}<p class="ln">한 줄 평</p><p class="ag"><span class="box"></span>또 먹을래요 <span class="box" style="margin-left:3mm"></span>한 번이면 충분</p></section>`).join('')}</div>`, '정답: 가 ____________ 나 ____________ 다 ____________ 라 ____________', '.ts{border:1pt solid #cfc4b6;border-radius:4mm;padding:4mm 5mm;display:flex;flex-direction:column;justify-content:space-between}.ts h2{margin:0;color:#B32D1C}.ln{margin:0;border-bottom:.8pt solid #26221F;height:11mm;font-size:9.5pt;color:#776E67}.sc{display:grid;grid-template-columns:17mm 1fr repeat(5,5.6mm) 1fr;gap:1.2mm;align-items:center;font-size:9pt}.sc b{font-size:10pt}.sc i{font-style:normal;border:.8pt solid #776E67;border-radius:50%;width:5.6mm;height:5.6mm;line-height:5.2mm;text-align:center}.sc span:last-child{text-align:left}.sc span{color:#776E67;text-align:right}.ag{margin:0;font-size:10pt}')],
  worldcup: ['ramen-worldcup-16.pdf', (() => {
    // 좌우 여덟 칸에서 가운데로 모이는 대진표
    const W = 180, H = 218, bw = 30, bh = 10.5; const s = [];
    const box = (x, y, w = bw, h = bh, fill = '#fff') => s.push(`<rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="1.6" fill="${fill}" stroke="#26221F" stroke-width=".4"/>`);
    const line = (x1, y1, x2, y2) => { const m = (x1 + x2) / 2; s.push(`<path d="M${x1} ${y1}H${m}V${y2}H${x2}" fill="none" stroke="#D93A26" stroke-width=".55"/>`); };
    const ys = Array.from({ length: 8 }, (_, i) => 12 + i * 27.6), q = [0, 1, 2, 3].map((i) => (ys[2 * i] + ys[2 * i + 1]) / 2), h = [0, 1].map((i) => (q[2 * i] + q[2 * i + 1]) / 2), f = (h[0] + h[1]) / 2;
    const xs = [0, 34, 57], ws = [30, 19, 19]; // 칸 왼쪽 자리와 너비
    for (const side of [0, 1]) {
      const X = (x, w) => (side ? W - x - w : x);
      const link = (i, y1, y2) => (side ? line(W - xs[i] - ws[i], y1, W - xs[i + 1], y2) : line(xs[i] + ws[i], y1, xs[i + 1], y2));
      ys.forEach((y, i) => { link(0, y, q[i >> 1]); });
      q.forEach((y, i) => { link(1, y, h[i >> 1]); });
      ys.forEach((y) => box(X(0, 30), y, 30)); q.forEach((y) => box(X(34, 19), y, 19)); h.forEach((y) => box(X(57, 19), y, 19));
      const fx = side ? W - 57 - 19 / 2 : 57 + 19 / 2;
      s.push(`<path d="M${fx} ${h[0] + bh / 2}V${h[1] - bh / 2}M${fx} ${f}H${side ? 107 : 73}" fill="none" stroke="#D93A26" stroke-width=".55"/>`);
    }
    // 우승 칸이 가운데 선 위에 놓여요
    box(70, f + 22, 40, 16, '#FDF2D9');
    s.push(`<path d="M90 ${f}V${f + 14}M73 ${f}H107" stroke="#D93A26" stroke-width=".55"/>`);
    const T = (x, y, t, z = 3.6, w = 800, c = '#26221F') => s.push(`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${c}" text-anchor="middle">${t}</text>`);
    T(15, 3.6, '16강'); T(43.5, 3.6, '8강'); T(66.5, 3.6, '4강'); T(165, 3.6, '16강'); T(136.5, 3.6, '8강'); T(113.5, 3.6, '4강'); T(90, f - 3, '결승', 4.4); T(90, f + 36, '우승 라면', 4.6, 900, '#B32D1C');
    return page('라면 월드컵 16강', '양쪽 칸에 라면 이름을 적고, 둘 중 더 먹고 싶은 라면을 다음 칸에 옮겨 적어요.', `<svg viewBox="0 0 ${W} ${H}" style="width:180mm;height:218mm;font-family:inherit">${s.join('')}</svg>`, '이름 ____________________ 날짜 ____________');
  })()],
  camping: ['ramen-camping-checklist.pdf', page('캠핑 라면 준비물표', '챙긴 것부터 하나씩 지워요. 빈칸에는 우리 집 준비물을 적어요.',
    `<table style="margin-bottom:5mm"><thead><tr><th>인원</th><th>라면 이름과 개수</th><th>물 양</th></tr></thead><tbody><tr><td style="height:11mm;width:18%">　　　명</td><td></td><td style="width:26%" class="r">ml</td></tr></tbody></table><div style="display:grid;grid-template-columns:1fr 1fr;gap:5mm">${Object.entries(camp).map(([k, v]) => `<section class="cg"><h2>${k}</h2><ul>${[...v, '', ''].map((x) => `<li><span class="box"></span>${x ? esc(x) : '<u></u>'}</li>`).join('')}</ul></section>`).join('')}</div><h2>안전하게 먹기</h2><ul style="display:grid;gap:1.4mm"><li>· 버너는 바람이 통하는 밖에서 써요. 텐트 안에서는 켜지 않아요.</li><li>· 버너 받침보다 큰 냄비는 올리지 않아요. 가스통이 뜨거워질 수 있어요.</li><li>· 국물은 땅이나 계곡에 버리지 않고 통에 담아 가져와요.</li></ul>`, '라면 두 개에 물 850~880ml가 알맞아요', '.cg{border:1pt solid #cfc4b6;border-radius:4mm;padding:4mm 5mm}.cg h2{margin:0 0 2.5mm;color:#B32D1C}.cg li{display:flex;align-items:center;min-height:7.6mm}.cg u{flex:1;border-bottom:.8pt solid #cfc4b6;height:6mm;text-decoration:none}')],
  scoville: ['ramen-scoville-chart.pdf', page('매운 라면 스코빌 지수표', '회사나 언론이 밝힌 숫자만 실었어요. 먹어 본 라면에 표시해 보세요.',
    `<table class="sh"><colgroup><col style="width:9%"><col style="width:36%"><col style="width:17%"><col style="width:38%"></colgroup><thead><tr><th class="c">먹음</th><th>라면</th><th class="r">SHU</th><th>맵기</th></tr></thead><tbody>${shu.map((r) => `<tr><td class="c"><span class="box" style="margin:0"></span></td><th>${esc(r.n)}</th><td class="r">${num(r.shu.v)}</td><td><i style="width:${Math.max(1.5, Math.min(100, (r.shu.v / top) * 100))}%"></i></td></tr>`).join('')}</tbody></table><p style="margin:4mm 0 0">· 용사라면은 가장 매운 단계의 숫자예요. 막대는 12,000 SHU까지만 그렸어요.<br>· 매울 때는 물보다 찬 우유가 잘 들어요. 빈속에는 먹지 않는 게 좋아요.</p>`, `${shu.length}가지 · 면면 라면 도감 기준`, '.sh td,.sh th{padding:1.55mm 2.4mm}.sh i{display:block;height:3.4mm;background:#D93A26;border-radius:0 1.5mm 1.5mm 0}')],
  bingo: ['ramen-bingo.pdf', page('라면 도전 빙고', '해낸 칸에 동그라미를 쳐요. 가로, 세로, 대각선 한 줄을 먼저 채우면 이겨요.',
    `<div class="bg">${[...bingo.slice(0, 12), '★', ...bingo.slice(12)].map((x) => (x === '★' ? '<div class="free"><b>그냥<br>한 칸</b></div>' : `<div>${esc(x)}</div>`)).join('')}</div><p style="margin:5mm 0 0">빙고를 완성한 날 ______년 ____월 ____일 &nbsp;&nbsp; 이름 ____________________</p>`, '매운 라면은 무리하지 말고 먹을 수 있는 만큼만 도전해요', '.bg{display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:36mm;border:1.2pt solid #26221F;border-radius:3mm;overflow:hidden}.bg div{border:.5pt solid #cfc4b6;display:flex;align-items:center;justify-content:center;text-align:center;padding:2mm;font-weight:700;font-size:11pt;line-height:1.4}.free{background:#FBE9E4;color:#B32D1C;font-size:13pt!important}')],
};
const out = path.join(ROOT, 'src/static/files'), pics = path.join(ROOT, 'src/static/img/files');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(pics, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const only = process.argv.slice(2);
for (const [id, [file, html]] of Object.entries(sheets)) {
  if (only.length && !only.includes(id)) continue;
  const pg = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
  await pg.setContent(html, { waitUntil: 'load' });
  const over = await pg.evaluate(() => document.documentElement.scrollHeight);
  await pg.pdf({ path: path.join(out, file), format: 'A4', printBackground: true, preferCSSPageSize: true });
  const png = await pg.screenshot({ clip: { x: 0, y: 0, width: 794, height: 1123 } });
  if (process.env.PREVIEW) fs.writeFileSync(path.join(process.env.PREVIEW, `${id}.png`), png);
  await sharp(png).resize(720).webp({ quality: 78 }).toFile(path.join(pics, `${id}.webp`));
  console.log(id, `${over}px / 1123px`, over > 1125 ? '넘침!' : '');
  await pg.close();
}
await b.close();
