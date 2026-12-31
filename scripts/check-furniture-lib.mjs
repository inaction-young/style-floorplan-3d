import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function extractLiteral(name, open, close) {
  const start = html.indexOf(`const ${name} =`);
  if (start < 0) throw new Error(`missing ${name}`);
  const brace = html.indexOf(open, start);
  let i = brace, depth = 0;
  for (; i < html.length; i++) {
    if (html[i] === open) depth++;
    else if (html[i] === close) {
      depth--;
      if (depth === 0) return html.slice(brace, i + 1);
    }
  }
  throw new Error(`unclosed ${name}`);
}

function sliceFn(name) {
  const start = html.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`missing function ${name}`);
  const next = html.indexOf('\nfunction ', start + 10);
  return html.slice(start, next < 0 ? html.length : next);
}

const LIB = Function(`return (${extractLiteral('LIB', '[', ']')});`)();
const NAMES_EN = Function(`return (${extractLiteral('NAMES_EN', '{', '}')});`)();
const svgFn = sliceFn('furnSVG');
const modelFn = sliceFn('buildFurniture');
let failed = 0;
const fail = msg => { console.error('FAIL:', msg); failed++; };
const ok = msg => console.log('OK:', msg);

const EXPECT = [
  ['卧室', 'bunk', '上下铺', 1200, 2000],
  ['卧室', 'chest', '五斗柜', 1000, 480],
  ['客厅', 'ottoman', '脚凳', 800, 500],
  ['书房 · 休闲', 'gamingdesk', '电竞桌', 1400, 700],
  ['书房 · 休闲', 'gamingchair', '电竞椅', 680, 680],
  ['家电', 'hood', '油烟机', 900, 450],
  ['家电', 'robot', '扫地机', 350, 350],
  ['阳台', 'dryingrack', '晾衣架', 1400, 500],
  ['阳台', 'laundrysink', '洗衣池', 700, 500],
  ['阳台', 'teatable', '茶桌', 900, 500],
  ['阳台', 'loungechair', '休闲椅', 700, 800],
  ['卧室', 'foldscreen', '折扇屏风', 1800, 400],
  ['卧室', 'panelscreen', '板式隔断', 1600, 200],
  ['卧室', 'halfpartition', '半高隔断柜', 1600, 400],
  ['客厅', 'longcase', '条案', 1600, 400],
  ['客厅', 'thickrug', '厚织毯', 2400, 1700],
  ['阳台', 'floorcushion', '茶角坐垫', 700, 700],
  ['餐厨', 'openshelf', '开放搁架', 900, 300],
  ['卧室', 'bench', '床尾凳', 1200, 400],
  ['餐厨', 'tallcab', '通顶餐边柜', 1600, 450],
  ['阳台', 'tallcab', '通顶阳台柜', 1200, 450],
  ['客厅', 'foyertall', '玄关高柜', 600, 600],
  ['客厅', 'foyerniche', '玄关壁龛柜', 600, 600],
  ['客厅', 'songart', '宋式挂画', 400, 36],
  ['客厅', 'paperlamp', '纸罩台灯', 300, 300],
  ['客厅', 'tvcab', '客厅电视柜', 2400, 400],
  ['家电', 'walltv', '85 寸壁纸电视', 1882, 30],
  ['餐厨', 'dinecab', '餐边矮柜', 2000, 400],
  ['餐厨', 'celadon', '青瓷花瓶', 160, 160],
  ['餐厨', 'roundlamp', '圆罩台灯', 220, 220],
  ['餐厨', 'dineart', '餐厅挂画', 400, 36],
  ['餐厨', 'dinetable', '宋式餐桌', 1600, 820],
  ['餐厨', 'dinechair', '宋式餐椅', 460, 500],
  ['餐厨', 'dinepend', '长条吊灯', 800, 100],
  ['客厅', 'livesofa', '直排三人沙发', 2600, 900],
  ['客厅', 'oatrug', '燕麦平织地毯', 2800, 2000],
  ['客厅', 'hyggechair', '北欧单人椅', 750, 800],
  ['阳台', 'rattanpouf', '藤编墩', 400, 400],
  ['阳台', 'balctea', '茶桌', 450, 450],
  ['阳台', 'linenpouf', '亚麻蒲团', 400, 400],
  ['阳台', 'mizhu', '米竹', 150, 100],
  ['客厅', 'flowerstand', '花几', 320, 320],
  ['客厅', 'songvase', '青瓷敦瓶', 180, 180],
  ['客厅', 'teajar', '茶末陶罐', 220, 220],
  ['客厅', 'livinglamp', '宋式落地灯', 300, 300],
  ['客厅', 'ciart', '绢本山水挂轴', 450, 36],
  ['客厅', 'livepend', '客厅主灯', 850, 650],
  ['客厅', 'endtable', '北侧边几', 350, 350],
  ['客厅', 'endtable', '南侧边几', 350, 500],
  ['卧室', 'songbed', '宋式平板床', 1500, 2000],
  ['卧室', 'poemart', '行书横幅', 700, 36],
  ['卧室', 'walllamp', '圆罩壁灯', 220, 300],
  ['卧室', 'songchair', '宋式休闲椅', 480, 450],
];

const EN = {
  '阳台': 'Balcony',
  '上下铺': 'Bunk Bed',
  '五斗柜': 'Chest of Drawers',
  '脚凳': 'Ottoman',
  '电竞桌': 'Gaming Desk',
  '电竞椅': 'Gaming Chair',
  '晾衣架': 'Drying Rack',
  '洗衣池': 'Laundry Sink',
  '茶桌': 'Tea Table',
  '休闲椅': 'Lounge Chair',
  '油烟机': 'Range Hood',
  '扫地机': 'Robot Vacuum',
  '折扇屏风': 'Folding Screen',
  '板式隔断': 'Panel Divider',
  '半高隔断柜': 'Half Partition Cabinet',
  '条案': 'Altar Table',
  '厚织毯': 'Thick Rug',
  '茶角坐垫': 'Floor Cushion',
  '开放搁架': 'Open Shelf',
  '床尾凳': 'Bench',
  '通顶餐边柜': 'Floor-to-Ceiling Sideboard',
  '通顶阳台柜': 'Floor-to-Ceiling Balcony Cabinet',
  '玄关高柜': 'Foyer Tall Cabinet',
  '玄关壁龛柜': 'Foyer Niche Cabinet',
  '宋式挂画': 'Song Landscape Painting',
  '纸罩台灯': 'Paper Shade Lamp',
  '客厅电视柜': 'Living TV Cabinet',
  '85 寸壁纸电视': '85" Wallpaper TV',
  '餐边矮柜': 'Dining Sideboard',
  '青瓷花瓶': 'Celadon Vase',
  '圆罩台灯': 'Round Shade Lamp',
  '餐厅挂画': 'Dining Landscape Painting',
  '宋式餐桌': 'Song Dining Table',
  '宋式餐椅': 'Song Dining Chair',
  '长条吊灯': 'Linear Pendant',
  '直排三人沙发': 'Straight 3-Seat Sofa',
  '燕麦平织地毯': 'Oatmeal Flatweave Rug',
  '北欧单人椅': 'Nordic Lounge Chair',
  '藤编墩': 'Rattan Pouf',
  '亚麻蒲团': 'Linen Pouf',
  '花几': 'Flower Stand',
  '青瓷敦瓶': 'Celadon Jar Vase',
  '茶末陶罐': 'Tea-dust Jar',
  '宋式落地灯': 'Song Floor Lamp',
  '米竹': 'Rice Bamboo',
  '绢本山水挂轴': 'Silk Landscape Scroll',
  '客厅主灯': 'Living Pendant',
  '北侧边几': 'North Side Table',
  '南侧边几': 'South Side Table',
  '滚筒洗衣机': 'Front-load Washer',
  '宋式平板床': 'Song Platform Bed',
  '行书横幅': 'Running-Script Panel',
  '圆罩壁灯': 'Round Shade Sconce',
  '宋式休闲椅': 'Song Lounge Chair',
};

const SONG = new Set([
  '#c4a574', '#a8845c', '#6b5340', '#e8dfd0', '#d9cbb8', '#f5f1ea',
  '#cbb8a0', '#7a8f8a', '#4a5560', '#efe6d8', '#e2cfb4', '#c9a98a',
  '#b7c4b0', '#e6ebee', '#c5c8cc', '#ffffff', '#1d1d1f', '#e9e5de',
  '#e1e6ea', '#eef1f3', '#e4edf2', '#eef3f6', '#f4f4f2', '#dcdcdc',
  '#cfc6b8', '#a9c39b', '#9dbb8c', '#3d3a34', '#e8d5b5', '#efe3d0',
]);

const COLOR_SPOT = [
  ['客厅', 'sofa', '三人沙发'],
  ['卧室', 'bed', '双人床 1.8m'],
  ['客厅', 'longcase', '条案'],
  ['客厅', 'thickrug', '厚织毯'],
  ['书房 · 休闲', 'armchair', '阅读椅'],
  ['客厅', 'floorlamp', '落地灯'],
];

for (const [cat, type, name, w, d] of EXPECT) {
  const group = LIB.find(c => c.cat === cat);
  const item = group?.items.find(it => it[0] === type && it[1] === name);
  if (!item) fail(`${cat} 缺少 ${name} (${type})`);
  else if (item[2] !== w || item[3] !== d) fail(`${name} 尺寸应为 ${w}×${d}，实际 ${item[2]}×${item[3]}`);
  else if (!/^#[0-9a-fA-F]{6}$/.test(item[4])) fail(`${name} 缺少默认色`);
  else ok(`${cat} / ${name} ${w}×${d}`);

  const svgDefault = svgFn.indexOf('default:');
  const modelDefault = modelFn.indexOf('default:');
  const svgAt = svgFn.indexOf(`case '${type}':`);
  const modelAt = modelFn.indexOf(`case '${type}':`);
  if (svgAt < 0 || svgAt > svgDefault) fail(`furnSVG 没有 ${type} 的分支`);
  else ok(`furnSVG ${type}`);
  if (modelAt < 0 || modelAt > modelDefault) fail(`buildFurniture 没有 ${type} 的分支`);
  else ok(`buildFurniture ${type}`);
}

for (const [cat, type, name] of COLOR_SPOT) {
  const group = LIB.find(c => c.cat === cat);
  const item = group?.items.find(it => it[0] === type && it[1] === name);
  if (!item) fail(`色板抽查缺少 ${cat}/${name}`);
  else if (!SONG.has(item[4].toLowerCase()) && !SONG.has(item[4])) fail(`${name} 默认色 ${item[4]} 不在宋式色板`);
  else ok(`色板 ${name} ${item[4]}`);
}

for (const [zh, en] of Object.entries(EN)) {
  if (NAMES_EN[zh] !== en) fail(`NAMES_EN['${zh}'] 应为 ${en}，实际 ${NAMES_EN[zh] ?? '缺失'}`);
  else ok(`EN ${zh}`);
}

for (const pair of ['扫掃', '竞競', '烟煙', '风風', '断斷']) {
  if (!html.includes(pair)) fail(`繁体表缺少 ${pair}`);
  else ok(`S2T ${pair}`);
}
if (!/\[\s*'阳台'\s*,\s*'陽臺'\s*\]/.test(html)) fail('繁体短语缺少 阳台→陽臺');
else ok('S2T 阳台');

// 通顶柜：wardrobe / shoecab / tallcab 使用 cabH = H - 0.05
if (!modelFn.includes('cabH = H - 0.05') && !modelFn.includes('cabH=H-0.05')) {
  fail('buildFurniture 通顶高度应为 cabH = H - 0.05');
} else ok('通顶柜高度 cabH = H - 0.05');
if (!modelFn.includes("case 'tallcab'") && !modelFn.includes("f.type === 'tallcab'")) {
  fail('buildFurniture 缺少 tallcab');
} else ok('buildFurniture tallcab');

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nall furniture catalog checks passed');
