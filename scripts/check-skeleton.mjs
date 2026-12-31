import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function mustInclude(re, msg) {
  if (!re.test(html)) {
    console.error('FAIL:', msg);
    process.exitCode = 1;
  } else {
    console.log('OK:', msg);
  }
}

mustInclude(/四室两厅两卫 · 143/, '中文顶栏');
mustInclude(/4BR 2LR 2BA · 143/, '英文顶栏');
mustInclude(/const STORE = 'huxing-design-143-v52-elder-cab-depth'/, 'STORE key');
mustInclude(/function defaultFurniture\(\)\s*\{[\s\S]*?F\('foyertall'/, 'defaultFurniture 保留玄关柜组');
mustInclude(/function defaultFurniture\(\)\s*\{[\s\S]*?\n\}/, 'defaultFurniture 可定位');
mustInclude(/text x="2625"[^>]*>\$\{tr\('入户'/, '入户标识在西（镜像后）');
mustInclude(/text x="800"[^>]*text-anchor="end"[^>]*>\$\{tr\('步梯间'/, '步梯间标识在西（镜像后）');
mustInclude(/camera\.position\.set\(wx\(2625\)/, '漫游起点对准镜像后入户');

export function extractArrayLiteral(name) {
  const start = html.indexOf(`const ${name} =`);
  if (start < 0) throw new Error(`missing ${name}`);
  const brace = html.indexOf('[', start);
  let i = brace, depth = 0;
  for (; i < html.length; i++) {
    if (html[i] === '[') depth++;
    else if (html[i] === ']') {
      depth--;
      if (depth === 0) return html.slice(brace, i + 1);
    }
  }
  throw new Error(`unclosed ${name}`);
}

function polyCenterX(poly) {
  let sx = 0;
  for (const p of poly) sx += p[0];
  return sx / poly.length;
}

const roomsLit = extractArrayLiteral('ROOMS');
const geometryMigrated = /\bhall_ne\b/.test(roomsLit) || /入户厅/.test(roomsLit);

if (!geometryMigrated) {
  console.log('skip full room checks (geometry not migrated yet)');
} else {
  const REQUIRED = [
    'hall_ne', 'foyer', 'study', 'bath', 'kitchen', 'dining', 'living',
    'balcony', 'balcony_n', 'master', 'master_bath', 'bedroom', 'elder',
  ];
  const FORBIDDEN_NAMES = ['主卧室', '小孩房', '客卫浴', '洗衣阳台', '子女房'];

  // 若字面量依赖 R() 辅助，先注入
  const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const ROOMS = Function('R', `return (${roomsLit});`)(R);
  const ids = ROOMS.map(r => r.id);

  for (const id of REQUIRED) {
    if (!ids.includes(id)) {
      console.error('FAIL: missing room', id);
      process.exitCode = 1;
    } else {
      console.log('OK: room', id);
    }
  }

  for (const r of ROOMS) {
    if (FORBIDDEN_NAMES.includes(r.name)) {
      console.error('FAIL: forbidden legacy name', r.name);
      process.exitCode = 1;
    }
    if (!r.poly || r.poly.length < 3) {
      console.error('FAIL: bad poly', r.id);
      process.exitCode = 1;
    }
  }

  if (ROOMS.some(r => r.id === 'master' && /飘窗/.test(r.name))) {
    console.error('FAIL: master must not be a bay room');
    process.exitCode = 1;
  }

  // 主卧/卧室/老人房不得另有 *bay* 房间（允许 master_bath_bay）
  for (const r of ROOMS) {
    if (/bay/i.test(r.id) && r.id !== 'master_bath_bay') {
      console.error('FAIL: unexpected bay room', r.id);
      process.exitCode = 1;
    }
  }

  if (!process.exitCode) console.log('OK: full room checks');

  // 东西向整套镜像后：主卧在东、入户在西、老人房在西
  const byId = Object.fromEntries(ROOMS.map(r => [r.id, r]));
  const mx = id => polyCenterX(byId[id].poly);
  if (!(mx('master') > mx('elder'))) {
    console.error('FAIL: EW mirror — master should be east of elder', mx('master'), mx('elder'));
    process.exitCode = 1;
  } else {
    console.log('OK: EW mirror master east of elder');
  }
  if (!(mx('hall_ne') < mx('living'))) {
    console.error('FAIL: EW mirror — hall_ne should be west of living', mx('hall_ne'), mx('living'));
    process.exitCode = 1;
  } else {
    console.log('OK: EW mirror hall_ne west of living');
  }

  const winsLit = extractArrayLiteral('WINS');
  const WINS = Function(`return (${winsLit});`)();
  const hasE = WINS.some(w => w[5] === 'E');
  const hasW = WINS.some(w => w[5] === 'W');
  if (!hasE || hasW) {
    console.error('FAIL: EW mirror — openEnds should swap W→E (hasE=%s hasW=%s)', hasE, hasW);
    process.exitCode = 1;
  } else {
    console.log('OK: EW mirror openEnds W→E');
  }
}

if (process.exitCode) process.exit(process.exitCode);
console.log(geometryMigrated ? 'Task2+ checks done' : 'Task1 checks done');
