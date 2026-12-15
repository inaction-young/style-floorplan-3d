/**
 * 一次性：隐山 143 户型东西向整套镜像（x' = 15900 - x）
 * 写回 index.html 的 WALLS_RAW / WINS / DOORS / SLIDES / OPENS / ROOMS，并升 STORE。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

if (/huxing-design-143-v3/.test(html) || /东西向已整套镜像/.test(html)) {
  console.error('Refuse: index.html already looks EW-mirrored (v3). Restore from git first.');
  process.exit(1);
}

const XSUM = 15900; // 西外皮 60 + 东外皮 15840
const mx = x => XSUM - x;

function extractArrayLiteral(src, name) {
  const start = src.indexOf(`const ${name} =`);
  if (start < 0) throw new Error(`missing ${name}`);
  const brace = src.indexOf('[', start);
  let i = brace, depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === '[') depth++;
    else if (src[i] === ']') {
      depth--;
      if (depth === 0) return { start, brace, end: i + 1, lit: src.slice(brace, i + 1) };
    }
  }
  throw new Error(`unclosed ${name}`);
}

function mRect4(x0, y0, x1, y1) {
  const a = mx(x0), b = mx(x1);
  return [Math.min(a, b), y0, Math.max(a, b), y1];
}

function flipOpenEnds(s) {
  if (!s) return s;
  return String(s).replace(/W/g, '\0').replace(/E/g, 'W').replace(/\0/g, 'E');
}

function mirrorWall(w) {
  return [...mRect4(w[0], w[1], w[2], w[3]), w[4]];
}

function mirrorWin(w) {
  const r = mRect4(w[0], w[1], w[2], w[3]);
  const out = [...r, w[4]];
  if (w[5]) out.push(flipOpenEnds(w[5]));
  return out;
}

function mirrorVec2(v) {
  return [v[0] ? -v[0] : 0, v[1]];
}

function mirrorDoor(d) {
  const out = { name: d.name, rect: mRect4(...d.rect) };
  if (d.entry) out.entry = true;
  if (d.len != null) out.len = d.len;
  if (d.leaves) {
    out.leaves = d.leaves.map(L => ({
      h: [mx(L.h[0]), L.h[1]],
      c: mirrorVec2(L.c),
      o: mirrorVec2(L.o),
      len: L.len,
    })).sort((a, b) => a.h[0] - b.h[0]);
  } else {
    out.h = [mx(d.h[0]), d.h[1]];
    out.c = mirrorVec2(d.c);
    out.o = mirrorVec2(d.o);
    out.len = d.len;
  }
  return out;
}

function mirrorSlide(s) {
  return { rect: mRect4(...s.rect), v: s.v };
}

function mirrorOpen(o) {
  return { rect: mRect4(...o.rect), h: o.h };
}

function mirrorRoom(r) {
  const out = {
    id: r.id,
    name: r.name,
    poly: r.poly.map(([x, y]) => [mx(x), y]),
    mat: r.mat,
    at: [mx(r.at[0]), r.at[1]],
  };
  if (r.counted === false) out.counted = false;
  return out;
}

function fmtNum(n) {
  return Number.isInteger(n) ? String(n) : String(n);
}

function fmtArr(a) {
  return `[${a.map(fmtNum).join(',')}]`;
}

function replaceConstArray(src, name, body) {
  const ex = extractArrayLiteral(src, name);
  // 保留 `const NAME =` 到 `[` 之前的前缀，整段替换到 end
  const prefixEnd = ex.brace; // index of '['
  return src.slice(0, prefixEnd) + body + src.slice(ex.end);
}

// —— 解析 ——
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const wallsEx = extractArrayLiteral(html, 'WALLS_RAW');
const winsEx = extractArrayLiteral(html, 'WINS');
const doorsEx = extractArrayLiteral(html, 'DOORS');
const slidesEx = extractArrayLiteral(html, 'SLIDES');
const opensEx = extractArrayLiteral(html, 'OPENS');
const roomsEx = extractArrayLiteral(html, 'ROOMS');

const WALLS_RAW = Function(`return (${wallsEx.lit});`)();
const WINS = Function(`return (${winsEx.lit});`)();
const DOORS = Function(`return (${doorsEx.lit});`)();
const SLIDES = Function(`return (${slidesEx.lit});`)();
const OPENS = Function(`return (${opensEx.lit});`)();
const ROOMS = Function('R', `return (${roomsEx.lit});`)(R);

const mWalls = WALLS_RAW.map(mirrorWall);
const mWins = WINS.map(mirrorWin);
const mDoors = DOORS.map(mirrorDoor);
const mSlides = SLIDES.map(mirrorSlide);
const mOpens = OPENS.map(mirrorOpen);
const mRooms = ROOMS.map(mirrorRoom);

// —— 序列化 ——
const wallsBody = `[\n${mWalls.map(w =>
  `  [${fmtNum(w[0])},${fmtNum(w[1])},${fmtNum(w[2])},${fmtNum(w[3])},'${w[4]}'],`
).join('\n')}\n]`;

const winsBody = `[\n${mWins.map(w => {
  const base = [w[0], w[1], w[2], w[3], `'${w[4]}'`];
  if (w[5]) base.push(`'${w[5]}'`);
  return `  [${base.join(',')}],`;
}).join('\n')}\n]`;

function fmtDoor(d) {
  if (d.leaves) {
    const leaves = d.leaves.map(L =>
      `{h:${fmtArr(L.h)},c:${fmtArr(L.c)},o:${fmtArr(L.o)},len:${L.len}}`
    ).join(',\n    ');
    return `  {name:'${d.name}',rect:${fmtArr(d.rect)},entry:true,len:${d.len},leaves:[\n    ${leaves},\n  ]},`;
  }
  return `  {name:'${d.name}',rect:${fmtArr(d.rect)},h:${fmtArr(d.h)},c:${fmtArr(d.c)},o:${fmtArr(d.o)},len:${d.len}},`;
}
const doorsBody = `[\n${mDoors.map(fmtDoor).join('\n')}\n]`;

const slidesBody = `[\n${mSlides.map(s =>
  `  {rect:${fmtArr(s.rect)},v:${s.v}},`
).join('\n')}\n]`;

const opensBody = `[\n${mOpens.map(o =>
  `  {rect:${fmtArr(o.rect)}, h:${o.h}},`
).join('\n')}\n]`;

function canUseR(poly) {
  if (poly.length !== 4) return null;
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = poly;
  if (y0 === y1 && x1 === x2 && y2 === y3 && x3 === x0 && x0 !== x1 && y0 !== y2) {
    return [Math.min(x0, x1), Math.min(y0, y2), Math.max(x0, x1), Math.max(y0, y2)];
  }
  return null;
}

function fmtRoom(r) {
  const box = canUseR(r.poly);
  const polyStr = box
    ? `R(${box.map(fmtNum).join(',')})`
    : `[${r.poly.map(p => fmtArr(p)).join(',')}]`;
  const counted = r.counted === false ? ', counted:false' : '';
  return `  {id:'${r.id}', name:'${r.name}', poly:${polyStr}, mat:'${r.mat}', at:${fmtArr(r.at)}${counted}},`;
}
const roomsBody = `[\n${mRooms.map(fmtRoom).join('\n')}\n]`;

html = replaceConstArray(html, 'WALLS_RAW', wallsBody);
html = replaceConstArray(html, 'WINS', winsBody);
html = replaceConstArray(html, 'DOORS', doorsBody);
html = replaceConstArray(html, 'SLIDES', slidesBody);
html = replaceConstArray(html, 'OPENS', opensBody);
html = replaceConstArray(html, 'ROOMS', roomsBody);

html = html.replace(
  /const STORE = 'huxing-design-143-v2';[^\n]*/,
  "const STORE = 'huxing-design-143-v3'; // v3：东西向整套镜像（清掉旧方案坐标）"
);

const header = `/* ============================================================
 *  隐山 143 户型（单位 mm）· 东西向已整套镜像（x' = 15900 - x）
 *  开间/进深 = 房间净空；隔墙 200 / 外墙 240 画在分界上，不另加进总宽
 *  南北同一外轮廓 300～15600（外皮 60～15840）
 *  【已定稿·禁止改动】入户厅/门、玄关（含U）、老人房；
 *    厨房、餐厅、生活阳台（含厨餐墙/推拉、厨北窗、阳台北东封窗、餐阳推拉）
 *
 *  北X: 门墙←300 | 入户1900～4000（净2100×进深2900）| 餐/生活阳台4000～6900 | 厨7100～8900
 *       | 公卫8900～10700 | 电竞10700～13800 | 主卫13800～15600
 *  南X: 老人300～3400（净2900）| 客厅3400～8900（净5500）| 儿童8900～11800（净2700）| 主卧11800～15600（净3600）
 *  Y: 不变（北排服务区在上，南排卧室/客厅/阳台在下；入户在西侧靠核心筒）
 * ============================================================ */`;

html = html.replace(
  /\/\* =+\n \*  隐山 143 户型[\s\S]*?=+\s*\*\//,
  header
);

fs.writeFileSync(htmlPath, html);
console.log('OK: mirrored EW into index.html, STORE→v3');
console.log('sample master at', mRooms.find(r => r.id === 'master').at);
console.log('sample hall_ne at', mRooms.find(r => r.id === 'hall_ne').at);
console.log('openEnds', mWins.filter(w => w[5]).map(w => w[5]));
