import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

let failed = 0;
const fail = msg => { console.error('FAIL:', msg); failed++; };
const ok = msg => console.log('OK:', msg);

if (!html.includes("STORE = 'huxing-design-143-v52-elder-cab-depth'")) fail('STORE 应为 huxing-design-143-v52-elder-cab-depth');
else ok('STORE key v52-elder-cab-depth');

if (!html.includes("graywood:") || !html.includes("中性暖灰木地板")) fail('缺少中性暖灰木地板 graywood');
else ok('材料表含中性暖灰木地板');

if (!html.includes("plank('graywood'") || !html.includes("graywood:{sx:")) fail('2D/3D 未接暖灰木地板纹理');
else ok('暖灰木地板纹理已接入');

const roomMat = id => {
  const m = html.match(new RegExp(`id:'${id}'[^\\n]*mat:'([^']+)'`));
  return m ? m[1] : null;
};
const grayRooms = ['living', 'dining', 'balcony', 'balcony_n', 'foyer'];
for (const id of grayRooms) {
  if (roomMat(id) !== 'graywood') fail(`${id} 默认地面应为 graywood，实际 ${roomMat(id)}`);
}
if (grayRooms.every(id => roomMat(id) === 'graywood')) ok('客厅/餐厅/南北阳台/玄关默认暖灰木地板');

const oakRooms = ['master', 'bedroom', 'elder', 'study'];
for (const id of oakRooms) {
  if (roomMat(id) !== 'wood') fail(`${id} 应保持房间木地板 wood，实际 ${roomMat(id)}`);
}
if (oakRooms.every(id => roomMat(id) === 'wood')) ok('卧室群与电竞房仍为房间木地板');

if (!html.includes("wood:    {name:'暖灰咖木地板', price:320, sw:'#9a8476'}")) fail('房间地板色板应为哑光暖灰咖 #9a8476');
else ok('房间地板色板暖灰咖');
if (!html.includes("plank('wood','#b39c8c','#7c6a5c')") || !html.includes("wood:{sx:1.8, sy:.36, base:'#9a8476', rough:.8, plank:true}")) fail('房间地板 2D/3D 未改为哑光暖灰咖木纹');
else ok('房间地板纹理暖灰咖且哑光');
if (/#bc7955|#c78763|#99654a|#b56a42|#c17a52/.test(html)) fail('房间地板或门仍残留偏橘旧木色');
else ok('偏橘旧木色已替换');

if (roomMat('hall_ne') !== 'tile800') fail(`入户厅未点名改地板，应保持 tile800，实际 ${roomMat('hall_ne')}`);
else ok('入户厅仍为 800 地砖');
if (roomMat('kitchen') !== 'tile600') fail('厨房地面被误改');
else ok('厨房仍为 600 地砖');
if (roomMat('bath') !== 'antislip' || roomMat('master_bath') !== 'antislip') fail('卫浴地面被误改');
else ok('卫浴仍为防滑砖');

if (!html.includes("wallMat = mat('#f6f1e9'")) fail('wallMat 未改为 #f6f1e9');
else ok('wallMat #f6f1e9');

if (!html.includes("LIGHT_3000K = '#ffb16e'") || !html.includes('PointLight(0xffb16e')) fail('室内灯光未统一为 3000K #ffb16e');
else ok('室内灯光 3000K');
if (/#ffc990|#ffc878|#ffd9a0|#ffdca0|#ffe2b0|#ffe9c4/.test(html)) fail('仍残留非 3000K 的暖白灯色');
else ok('旧暖白灯色已替换');

if (html.includes('function addCoveRect') || html.includes('addCoveRect(') || html.includes('userData.cove') || html.includes('coveMats')) fail('客餐厅上方灯带应全部移除');
else ok('客餐厅灯带已移除');

if (!html.includes('function doorWoodMat') || !html.includes("base:'#9a8476'") || !html.includes('new THREE.MeshStandardMaterial({map, roughness:.8})')) fail('房间门未使用哑光暖灰咖木纹');
else ok('房门木纹材质暖灰咖哑光');
if (!html.includes('const leaf = box(L, dh, .04, doorWoodMat(), L/2)') || !html.includes('addDoorCasing(d.rect, top, doorWoodMat())')) fail('入户门、洗手间门和房间门未统一为暖灰咖木纹');
else ok('入户门与洗手间/房间门均为暖灰咖木纹');
if (html.includes("#6b4f3a") || html.includes("d.entry ? '#6b4f3a' : '#efe6d8'")) fail('入户门仍是旧深色或房间门仍是旧米色');
else ok('入户门旧深色已替换');
if (!html.includes('function addDoorCasing') || !html.includes('addDoorCasing(d.rect')) fail('门未加门套');
else ok('门套已接入');
if (!html.includes("fill=\"#b39c8c\"") || html.includes("fill=\"${d.entry ? '#fff' : '#b39c8c'}\"")) fail('2D 入户门未改为暖灰咖');
else ok('2D 入户门与房间门均为暖灰咖');

if (!html.includes('cabH = H - 0.05') && !html.includes('cabH=H-0.05')) fail('缺少通顶 cabH');
else ok('通顶 cabH');

const start = html.indexOf('function defaultFurniture()');
const end = html.indexOf('function defaultState()', start);
if (start < 0 || end < 0) {
  fail('无法定位 defaultFurniture');
  process.exit(1);
}
const body = html.slice(start, end);
const types = [...body.matchAll(/F\('([^']+)'/g)].map(m => m[1]);
if (types.length !== 39) fail(`默认布置应再加上老人房西南角宋式休闲椅，共 39 件，实际 ${types.length}`);
else ok('默认布置 39 件');
if (types.filter(t => t === 'foyertall').length !== 4) fail(`满墙高柜应是玄关 3 件加老人房 1 件，实际 ${types.join(',')}`);
else ok('满墙高柜共 4 件');
if (types.filter(t => t === 'songart').length !== 1 || types.filter(t => t === 'paperlamp').length !== 1) fail(`默认布置应有宋式挂画和纸罩台灯，实际 ${types.join(',')}`);
else ok('默认布置含挂画和台灯');
if (body.includes('foyerniche') || body.includes('壁龛')) fail('玄关中间柜仍是壁龛');
else ok('中间柜不再是壁龛');

if (body.includes("F('shoecab','玄关柜'")) fail('玄关 U 型仍是旧玄关柜，应换成满墙柜组');
else ok('旧玄关柜已替换');
if (body.includes("F('halfpartition','半高隔断柜', 2500, 3700")) fail('玄关过道半高隔断会挡住满墙柜组');
else ok('玄关过道不再挡柜组');

const foyerTall = [...body.matchAll(/F\('foyertall','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/g)].filter(m => ['左高柜', '中高柜', '右高柜'].includes(m[1]));
if (foyerTall.length !== 3) fail(`玄关高柜应为 3 件，实际 ${foyerTall.length}`);
else ok('玄关三件都是满墙高柜');
const sameCab = (m, name, cx) => m && m[1] === name && +m[2] === cx && +m[3] === 4400 && +m[4] === 600 && +m[5] === 600 && +m[6] === 180 && m[7] === '#f6f1e9';
const left = foyerTall.find(m => m[1] === '左高柜');
const mid = foyerTall.find(m => m[1] === '中高柜');
const right = foyerTall.find(m => m[1] === '右高柜');
if (!sameCab(left, '左高柜', 3000)) fail('左高柜应落在面对柜组的左侧，600×600，朝北，哑光米白 #f6f1e9');
else ok('左高柜位置与饰面');
if (!sameCab(mid, '中高柜', 2400)) fail('中高柜应居中，并与左右满墙柜一致');
else ok('中高柜与左右一致');
if (!sameCab(right, '右高柜', 1800)) fail('右高柜应落在面对柜组的右侧，600×600，朝北，哑光米白 #f6f1e9');
else ok('右高柜位置与饰面');

const modelStart = html.indexOf('function buildFurniture(');
const modelEnd = html.indexOf('\nfunction ', modelStart + 10);
const model = html.slice(modelStart, modelEnd < 0 ? html.length : modelEnd);
if (!model.includes("case 'foyertall'")) fail('buildFurniture 缺少玄关高柜');
else ok('玄关高柜已建模');
if (!model.includes('foyerH = 2.4')) fail('满墙柜高度应为 2.4');
else ok('满墙柜高度 2.4');
if (!model.includes("foyerIvory = '#f6f1e9'") || !model.includes('roughness:.92')) fail('玄关柜组应为同墙哑光米白 #f6f1e9');
else ok('柜组同墙哑光米白');
if (!model.includes("foyerHandle = 'none'")) fail('玄关柜组应无明装拉手');
else ok('玄关柜组无明装拉手');

const svgStart = html.indexOf('function furnSVG(');
const svgEnd = html.indexOf('\nfunction ', svgStart + 10);
const svg = html.slice(svgStart, svgEnd < 0 ? html.length : svgEnd);
if (!svg.includes("case 'foyertall'")) fail('平面图缺少玄关高柜图例');
else ok('平面图有玄关高柜图例');

const art = body.match(/F\('songart','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!art || art[1] !== '山水挂画' || +art[2] !== 320 || +art[3] !== 3550 || +art[4] !== 400 || +art[5] !== 36 || +art[6] !== 270 || art[7] !== '#4a3428') {
  fail('宋式挂画应挂在玄关西墙中心，400×36，朝东，深胡桃哑光框');
} else ok('挂画落在玄关西墙中心');
const lamp = body.match(/F\('paperlamp','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!lamp || lamp[1] !== '纸罩台灯' || +lamp[2] !== 490 || +lamp[3] !== 3190 || +lamp[4] !== 300 || +lamp[5] !== 300 || lamp[7] !== '#4a3428') {
  fail('纸罩台灯应在挂画右下角的西北墙角，底座与画框同色');
} else ok('台灯落在挂画右下墙角');

if (!model.includes("case 'songart'")) fail('buildFurniture 缺少宋式挂画');
else ok('宋式挂画已建模');
if (!model.includes('artH = .6') || !model.includes('artCY = 1.7')) fail('挂画应为高 60cm，中心离地 1.7m');
else ok('挂画尺寸与悬挂高度');
if (!model.includes("artFrame = '#4a3428'") || !model.includes('roughness:.9')) fail('画框应为深胡桃哑光');
else ok('画框深胡桃哑光');
if (!model.includes("case 'paperlamp'")) fail('buildFurniture 缺少纸罩台灯');
else ok('纸罩台灯已建模');
if (!model.includes('lampH = 1.1') || !model.includes('shadeD = .3')) fail('台灯总高应为 1.1m，灯罩直径 30cm');
else ok('台灯高度与灯罩直径');
if (!model.includes('shadeSides = 6') || model.includes('lathe([[shadeD / 2') || model.includes('box(.024, shadeY')) fail('纸罩台灯应是宋式六方宫灯，不应再是现代细杆灯');
else ok('台灯为宋式六方宫灯');
if (!model.includes('须弥座') || !model.includes('六角灯柱') || !model.includes('出檐')) fail('台灯应有宋式须弥座、六角灯柱和出檐灯罩');
else ok('台灯有宋式灯座与出檐');
if (!model.includes('LIGHT_3000K') || !model.includes("shadePaper = '#f4efe4'")) fail('灯罩应为暖白纸罩，色温 3000K');
else ok('灯罩暖白且 3000K');
if (!svg.includes("case 'songart'") || !svg.includes("case 'paperlamp'")) fail('平面图缺少挂画或台灯图例');
else ok('平面图有挂画和台灯图例');

const tv = body.match(/F\('tvcab','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!tv || tv[1] !== '电视柜' || +tv[2] !== 3600 || +tv[3] !== 5800 || +tv[4] !== 2400 || +tv[5] !== 400 || +tv[6] !== 270 || tv[7] !== '#b39674') {
  fail('客厅电视柜应贴西墙实体段居中，2400×400，朝东，哑光浅胡桃 #b39674');
} else ok('电视柜落在客厅西墙');
if (!model.includes("case 'tvcab'")) fail('buildFurniture 缺少客厅电视柜');
else ok('客厅电视柜已建模');
if (!model.includes('tvCabH = .35') || !model.includes('tvCabGroups = 4')) fail('电视柜应高 0.35m，并分成 4 组');
else ok('电视柜高度与分组');
if (!model.includes('tvCabGap = .0025') || !model.includes('tvCabToe = .09')) fail('电视柜门缝应为 2.5mm，底部留出扫地机高度');
else ok('电视柜门缝与底部留空');
if (!model.includes("tvCabHandle = 'none'") || !model.includes("tvCabColor = '#b39674'") || !model.includes('tvCabRough = .94')) fail('电视柜应无明装拉手，并为哑光浅胡桃 #b39674');
else ok('电视柜无拉手且哑光');
if (!svg.includes("case 'tvcab'")) fail('平面图缺少电视柜图例');
else ok('平面图有电视柜图例');
const tvCaseAt = model.indexOf("case 'tvcab'");
const tvCase = tvCaseAt < 0 ? '' : model.slice(tvCaseAt, model.indexOf("case '", tvCaseAt + 8));
if (!tvCase.includes("tvCabGlow = 'front+sides'") || !tvCase.includes('tvCabGlowBack = 0') || !tvCase.includes('tvCabRa = 95') || !tvCase.includes("tvCabWatt = '8-12'") || !tvCase.includes('tvCabDimmable = 1') || !tvCase.includes('tvCabFlicker = 0') || !tvCase.includes("tvCabCOB = 'COB'") || !tvCase.includes('LIGHT_3000K') || !tvCase.includes('RectAreaLight') || !tvCase.includes('见光不见灯')) fail('电视柜正面和左右底部应有朝下的 3000K 光晕灯带，靠墙背面不做');
else ok('电视柜三面底部有朝下光晕灯带');
if (tvCase.includes('blob(') || /灯珠/.test(tvCase)) fail('电视柜灯带不应露出灯珠光斑');
else if (tvCase) ok('电视柜灯带无灯珠');
if (!html.includes('RectAreaLightUniformsLib.init')) fail('面光灯带未初始化');
else ok('面光灯带已初始化');
const tvSvgAt = svg.indexOf("case 'tvcab'");
const tvSvg = tvSvgAt < 0 ? '' : svg.slice(tvSvgAt, svg.indexOf("case '", tvSvgAt + 8));
if (!tvSvg.includes('#ffb16e') || !tvSvg.includes('front+sides')) fail('平面图电视柜应画出正面和左右灯带');
else ok('平面图有电视柜灯带');

const wallTv = body.match(/F\('walltv','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!wallTv || wallTv[1] !== '85 寸壁纸电视' || +wallTv[2] !== 3415 || +wallTv[3] !== 5800 || +wallTv[4] !== 1882 || +wallTv[5] !== 30 || +wallTv[6] !== 270) {
  fail('85 寸壁纸电视应挂在电视柜上方并居中，1882×30，朝东');
} else ok('壁纸电视挂在电视柜上方');
if (!model.includes("case 'walltv'")) fail('buildFurniture 缺少壁纸电视');
else ok('壁纸电视已建模');
if (!model.includes('wallTvCY = 1.05') || !model.includes('wallTvH = w * 9 / 16')) fail('壁纸电视中心应离地 1.05m，并按 16:9 取高度');
else ok('壁纸电视高度与中心');
if (!svg.includes("case 'walltv'")) fail('平面图缺少壁纸电视图例');
else ok('平面图有壁纸电视图例');

const dine = body.match(/F\('dinecab','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!dine || dine[1] !== '餐边矮柜' || +dine[2] !== 4400 || +dine[3] !== 1350 || +dine[4] !== 2000 || +dine[5] !== 400 || +dine[6] !== 270 || dine[7] !== '#b39674') {
  fail('餐厅餐边矮柜应贴西墙实体段居中，2000×400，朝东，哑光浅胡桃 #b39674');
} else ok('餐边矮柜落在餐厅西墙');
if (!model.includes("case 'dinecab'")) fail('buildFurniture 缺少餐厅餐边矮柜');
else ok('餐边矮柜已建模');
if (!model.includes('dineCabH = .85') || !model.includes('dineCabMods = [.4, .6, .6, .4]')) fail('餐边矮柜应高 0.85m，并按 400+600+600+400 分组');
else ok('餐边矮柜高度与分组');
if (!model.includes('dineCabDrawers = 3') || !model.includes("dineCabMid = 'door'")) fail('餐边矮柜两侧应是抽屉，中间应是平开门');
else ok('餐边矮柜两侧抽屉、中间平开门');
if (!model.includes('dineCabGap = .0025') || !model.includes('dineCabToe = .09')) fail('餐边矮柜门缝应为 2.5mm，底部留出扫地机高度');
else ok('餐边矮柜窄缝与底部留空');
if (!model.includes("dineCabHandle = 'none'") || !model.includes("dineCabColor = '#b39674'") || !model.includes('dineCabRough = .94')) fail('餐边矮柜应无明装拉手，并为哑光浅胡桃 #b39674');
else ok('餐边矮柜无拉手且哑光');
if (!svg.includes("case 'dinecab'")) fail('平面图缺少餐边矮柜图例');
else ok('平面图有餐边矮柜图例');
const dineSvgAt = svg.indexOf("case 'dinecab'");
const dineSvg = dineSvgAt < 0 ? '' : svg.slice(dineSvgAt, svg.indexOf("case '", dineSvgAt + 8));
if (!dineSvg.includes('dineCabPlanMods = [.2, .3, .3]') || !dineSvg.includes('side = w * .2') || dineSvg.includes('[400, 600, 600]')) fail('餐边矮柜平面分缝应按柜宽缩放，700 宽矮柜不能沿用 2000 宽的固定分格');
else ok('餐边矮柜平面分缝随柜宽缩放');

const vase = body.match(/F\('celadon','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!vase || vase[1] !== '青瓷花瓶' || +vase[2] !== 4400 || +vase[3] !== 2150 || +vase[4] !== 160 || +vase[5] !== 160) {
  fail('青瓷花瓶应居中放在餐边柜左侧 400 桌面上');
} else ok('青瓷花瓶落在左侧 400 桌面中心');
const roundLamp = body.match(/F\('roundlamp','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!roundLamp || roundLamp[1] !== '圆罩台灯' || +roundLamp[2] !== 4400 || +roundLamp[3] !== 550 || +roundLamp[4] !== 220 || +roundLamp[5] !== 220) {
  fail('圆罩台灯应居中放在餐边柜右侧 400 桌面上');
} else ok('圆罩台灯落在右侧 400 桌面中心');
const dineArt = body.match(/F\('dineart','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!dineArt || dineArt[1] !== '餐厅挂画' || +dineArt[2] !== 4218 || +dineArt[3] !== 1050 || +dineArt[4] !== 400 || +dineArt[5] !== 36 || +dineArt[6] !== 270 || dineArt[7] !== '#4a3428') {
  fail('餐厅挂画应挂在右侧 600 柜体正上方并贴西墙，400×36，朝东');
} else ok('餐厅挂画落在右侧 600 柜体上方');

if (!model.includes("case 'celadon'")) fail('buildFurniture 缺少青瓷花瓶');
else ok('青瓷花瓶已建模');
if (!model.includes('sideTop = .85') || !model.includes('vaseH = .2') || !model.includes('branchN = 3')) fail('花瓶应放在 0.85m 台面上，高约 20cm，并插 3 根枯枝');
else ok('花瓶高度、台面与枯枝');
if (!model.includes("celadon = '#8eaea0'")) fail('花瓶应为青瓷色');
else ok('花瓶为青瓷色');
if (!model.includes("case 'roundlamp'")) fail('buildFurniture 缺少圆罩台灯');
else ok('圆罩台灯已建模');
if (!model.includes('lampH = .35') || !model.includes('shadeD = .22') || !model.includes('shadeSides = 32')) fail('圆罩台灯总高应约 35cm，圆形灯罩直径 22cm');
else ok('圆罩台灯高度与圆形灯罩');
if (!model.includes("case 'dineart'")) fail('buildFurniture 缺少餐厅挂画');
else ok('餐厅挂画已建模');
if (!model.includes('dineArtCY = 1.5') || !model.includes('dineArtH = .6') || !model.includes('dineArtW = .4')) fail('餐厅挂画应为 40×60，中心离地 1.5m');
else ok('餐厅挂画尺寸与悬挂高度');
if (!svg.includes("case 'celadon'") || !svg.includes("case 'roundlamp'") || !svg.includes("case 'dineart'")) fail('平面图缺少花瓶、圆罩台灯或餐厅挂画图例');
else ok('平面图有花瓶、台灯和挂画图例');

const slidesLit = html.match(/const SLIDES = \[([\s\S]*?)\];/);
const opensLit = html.match(/const OPENS = \[([\s\S]*?)\];/);
if (!slidesLit || slidesLit[1].includes('4600,-300,6200,-100') || slidesLit[1].includes('4600, -300, 6200, -100')) fail('餐厅与北阳台之间的推拉门应拆除');
else ok('餐阳推拉门已从 SLIDES 去掉');
if (!slidesLit || !slidesLit[1].includes('7000,100,7100,2200')) fail('厨餐推拉门应保留');
else ok('厨餐推拉门仍在');
const slide3dAt = html.indexOf('SLIDES.forEach(({rect:[x0, y0, x1, y1], v})');
const slide3d = slide3dAt < 0 ? '' : html.slice(slide3dAt, html.indexOf('applyLight(); applyGrow();', slide3dAt));
if (!html.includes("slideFrameMat = mat('#b39674', {roughness:.93, metalness:0})") || !slide3d.includes('slideFrameMat') || slide3d.includes('frameMat')) fail('厨房推拉门门框应为哑光偏棕褐浅胡桃 #b39674');
else ok('厨房推拉门门框哑光浅胡桃');
if (!html.includes("frameMat = mat('#5d6166'")) fail('推拉门改色不应改掉其他金属框');
else ok('其他金属框仍保留');
const open2dAt = html.indexOf('function renderOpenings');
const open2d = open2dAt < 0 ? '' : html.slice(open2dAt, html.indexOf('\nfunction ', open2dAt + 10));
if (!open2d.includes("slideFrame = '#b39674'") || !open2d.includes('stroke="${slideFrame}"')) fail('平面图厨房推拉门门框应为 #b39674');
else ok('平面图推拉门门框浅胡桃');
if (!opensLit || !/4600,\s*-300,\s*6200,\s*-100/.test(opensLit[1])) fail('拆除推拉门后，餐厅与北阳台洞口应保留为打通开口');
else ok('餐阳洞口保留为打通开口');

const dineTable = body.match(/F\('dinetable','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!dineTable || dineTable[1] !== '餐桌' || +dineTable[2] !== 5800 || +dineTable[3] !== 1350 || +dineTable[4] !== 1600 || +dineTable[5] !== 820 || +dineTable[6] !== 90 || dineTable[7] !== '#b39674') {
  fail('餐桌应在餐厅中部，1600×820，长边南北向，哑光浅胡桃 #b39674');
} else ok('餐桌落在餐厅中部');
const dineChairs = [...body.matchAll(/F\('dinechair','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/g)];
const chairWant = [
  [5300, 950, 270], [5300, 1750, 270], [6300, 950, 90], [6300, 1750, 90],
];
const chairOk = dineChairs.length === 4 && chairWant.every(([cx, cy, rot]) => dineChairs.some(m => m[1] === '餐椅' && +m[2] === cx && +m[3] === cy && +m[4] === 460 && +m[5] === 500 && +m[6] === rot && m[7] === '#4a3428'));
if (!chairOk) fail('四把餐椅应分列餐桌东西两侧并朝向桌面，460×500，哑光深胡桃 #4a3428');
else ok('四把餐椅分列餐桌两侧');

if (!model.includes("case 'dinetable'")) fail('buildFurniture 缺少宋式餐桌');
else ok('宋式餐桌已建模');
if (!model.includes('dineTableH = .75') || !model.includes('dineTableTop = .03')) fail('餐桌应高 0.75m，台面厚 3cm');
else ok('餐桌高度与台面厚度');
if (!model.includes('dineTableEdge = .008') || !model.includes('dineTableApron = 0')) fail('餐桌边缘应小倒角，且不做厚下挂');
else ok('餐桌薄边且无厚下挂');
if (!model.includes('dineTableLeg = .036') || !model.includes('dineTableLegInset = .09')) fail('餐桌应为内收细直腿');
else ok('餐桌细直腿内收');
if (!model.includes("dineTableColor = '#b39674'") || !model.includes('dineTableRough = .93')) fail('餐桌应为哑光浅胡桃 #b39674');
else ok('餐桌哑光浅胡桃');
if (!svg.includes("case 'dinetable'")) fail('平面图缺少餐桌图例');
else ok('平面图有餐桌图例');

if (!model.includes("case 'dinechair'")) fail('buildFurniture 缺少宋式餐椅');
else ok('宋式餐椅已建模');
if (!model.includes('dineChairSeat = .45') || !model.includes('dineChairH = .80')) fail('餐椅座高应约 0.45m，总高 0.80m');
else ok('餐椅座高与总高');
if (!model.includes("dineChairFrame = '#4a3428'") || !model.includes('dineChairRough = .92')) fail('餐椅木框应为哑光深胡桃 #4a3428');
else ok('餐椅木框哑光深胡桃');
if (!model.includes("dineChairLinen = '#d4cdc4'") || !model.includes("dineChairBack = 'open'")) fail('餐椅座面靠背应为亚麻米灰软包，椅背留通透');
else ok('餐椅亚麻软包且椅背通透');
if (!svg.includes("case 'dinechair'")) fail('平面图缺少餐椅图例');
else ok('平面图有餐椅图例');

const dinePend = body.match(/F\('dinepend','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!dinePend || dinePend[1] !== '长条吊灯' || +dinePend[2] !== 5800 || +dinePend[3] !== 1350 || +dinePend[4] !== 800 || +dinePend[5] !== 100 || +dinePend[6] !== 90 || dinePend[7] !== '#1c1c1c') {
  fail('长条吊灯应居中悬在餐桌上方，800×100，长边与餐桌同向，哑光黑');
} else ok('长条吊灯落在餐桌上方');
if (!model.includes("case 'dinepend'")) fail('buildFurniture 缺少长条吊灯');
else ok('长条吊灯已建模');
if (!model.includes('dinePendAbove = .80') || !model.includes('dinePendTable = .75')) fail('吊灯罩底应距 75cm 桌面约 80cm');
else ok('吊灯距桌面约 80cm');
if (!model.includes('dinePendShadeH = .08') || !model.includes('dinePendRodR = .005')) fail('吊灯应为细长灯罩和极细吊杆');
else ok('吊灯长罩与极细杆');
if (!model.includes("dinePendBlack = '#1c1c1c'") || !model.includes('dinePendRough = .92')) fail('吊杆应为哑光黑');
else ok('吊杆哑光黑');
if (!model.includes("dinePendPaper = '#f4efe4'") || !model.includes('LIGHT_3000K')) fail('灯罩应为羊皮纸柔光，色温 3000K');
else ok('灯罩羊皮纸柔光且 3000K');
if (!svg.includes("case 'dinepend'")) fail('平面图缺少长条吊灯图例');
else ok('平面图有长条吊灯图例');

const tvFrontX = 3600 + 400 / 2;
const sofa = body.match(/F\('livesofa','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const rug = body.match(/F\('oatrug','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!sofa || sofa[1] !== '直排三人沙发' || +sofa[2] !== 7250 || +sofa[3] !== 5800 || +sofa[4] !== 2600 || +sofa[5] !== 900 || +sofa[6] !== 90 || sofa[7] !== '#b39674') {
  fail('直排三人沙发应正对电视柜，2600×900，朝西，哑光浅胡桃外框 #b39674');
} else ok('直排三人沙发落在客厅并朝向电视');
if (!rug || rug[1] !== '燕麦平织地毯' || +rug[2] !== 6000 || +rug[3] !== 5800 || +rug[4] !== 2800 || +rug[5] !== 2000 || +rug[6] !== 90 || rug[7] !== '#d5c8b4') {
  fail('燕麦平织地毯应在沙发下，2800×2000，长边南北向，燕麦色 #d5c8b4');
} else ok('燕麦平织地毯落在沙发下');
if (body.includes("F('cornersofa'") || body.includes('贵妃')) fail('客厅不应布置 L 型贵妃榻');
else ok('默认布置没有贵妃榻');
if (rug && sofa) {
  const rugWest = +rug[2] - +rug[5] / 2, rugEast = +rug[2] + +rug[5] / 2;
  const rugNorth = +rug[3] - +rug[4] / 2, rugSouth = +rug[3] + +rug[4] / 2;
  const sofaFront = +sofa[2] - +sofa[5] / 2, sofaNorth = +sofa[3] - +sofa[4] / 2, sofaSouth = +sofa[3] + +sofa[4] / 2;
  if (Math.abs(rugWest - tvFrontX - 1200) > 1) fail(`地毯前沿应距电视柜正面 1.2m，实际 ${rugWest - tvFrontX}`);
  else ok('地毯前沿距电视柜 1.2m');
  if (Math.abs(sofaFront - tvFrontX - 3000) > 1) fail(`沙发前脚应距电视柜正面 3m，实际 ${sofaFront - tvFrontX}`);
  else ok('沙发前脚距电视柜 3m');
  if (Math.abs(rugEast - sofaFront - 200) > 1) fail(`沙发前腿应压住地毯 20cm，实际 ${rugEast - sofaFront}`);
  else ok('沙发前腿压住地毯 20cm');
  if (Math.abs(sofaNorth - rugNorth - 100) > 1 || Math.abs(rugSouth - sofaSouth - 100) > 1) fail('地毯尺寸不动时，左右应各超出 2.6m 沙发 10cm');
  else ok('地毯左右各超出沙发 10cm');
  if (rugNorth < 3000 || rugSouth > 7500 || +sofa[2] + +sofa[5] / 2 > 8900) fail('沙发或地毯超出客厅范围');
  else ok('沙发和地毯都在客厅内');
}
if (body.indexOf("F('oatrug'") < 0 || body.indexOf("F('livesofa'") < 0 || body.indexOf("F('oatrug'") > body.indexOf("F('livesofa'")) fail('平面上地毯应画在沙发下面');
else ok('地毯画在沙发下面');

if (!model.includes("case 'livesofa'")) fail('buildFurniture 缺少直排三人沙发');
else ok('直排三人沙发已建模');
if (!model.includes('sofaSeat = .40') || !model.includes('sofaBackH = .75') || !model.includes('sofaLegH = .15')) fail('沙发座高应为 0.40m，靠背离地 0.75m，脚高 0.15m');
else ok('沙发座高、靠背与脚高');
if (!model.includes('sofaArmW = .055') || !model.includes('sofaArmTop = .54') || !model.includes("sofaShape = 'straight'") || !model.includes('sofaSeats = 3')) fail('沙发应为直排三人，扶手窄而低');
else ok('沙发直排、窄低扶手');
if (!model.includes("sofaFrame = '#b39674'") || !model.includes('sofaRough = .93') || !model.includes('sofaLeg = .028')) fail('沙发外露框应为哑光浅胡桃细木框和细木脚');
else ok('沙发外露细木框');
if (!model.includes("sofaLinen = '#d4cdc4'")) fail('沙发软料和靠枕应为浅亚麻米灰');
else ok('沙发浅亚麻米灰');
if (!svg.includes("case 'livesofa'")) fail('平面图缺少直排三人沙发图例');
else ok('平面图有直排三人沙发图例');

if (!model.includes("case 'oatrug'")) fail('buildFurniture 缺少燕麦平织地毯');
else ok('燕麦平织地毯已建模');
if (!model.includes("oatRugColor = '#d5c8b4'") || !model.includes('oatRugRough = .96') || !model.includes('oatRugPile = .006')) fail('地毯应为燕麦色、哑光、低绒');
else ok('地毯燕麦色哑光低绒');
if (!model.includes("oatRugWeave = 'fine'") || !model.includes("oatRugPattern = 'none'")) fail('地毯应为细织纹，且无大花纹');
else ok('地毯细织纹且无大花纹');
if (!svg.includes("case 'oatrug'")) fail('平面图缺少燕麦平织地毯图例');
else ok('平面图有燕麦平织地毯图例');

const chair = body.match(/F\('hyggechair','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!chair || chair[1] !== '北欧单人椅' || +chair[2] !== 5975 || +chair[3] !== 4400 || +chair[4] !== 750 || +chair[5] !== 800 || +chair[6] !== 0 || chair[7] !== '#a0785c') {
  fail('北欧单人椅应再向北 10cm，750×800，朝南面向休闲阳台，低饱和肉桂棕 #a0785c');
} else ok('北欧单人椅向北平移 10cm 并朝向阳台');
if (rug && sofa && chair) {
  const rugNorth = +rug[3] - +rug[4] / 2;
  const sofaFront = +sofa[2] - +sofa[5] / 2;
  const chairWest = +chair[2] - +chair[4] / 2, chairEast = +chair[2] + +chair[4] / 2;
  const chairFront = +chair[3] + +chair[5] / 2, chairBack = +chair[3] - +chair[5] / 2;
  if (Math.abs(chairWest - tvFrontX - 1800) > 1) fail(`单人椅西侧应距电视柜正面 1.8m，实际 ${chairWest - tvFrontX}`);
  else ok('单人椅西侧距电视柜 1.8m');
  if (Math.abs(sofaFront - chairEast - 450) > 1) fail(`单人椅东侧应距沙发前脚约 45cm，实际 ${sofaFront - chairEast}`);
  else ok('单人椅东侧距沙发前脚 45cm');
  if (Math.abs(chairFront - rugNorth - 400) > 1) fail(`单人椅向北 10cm 后，前脚应压住地毯 40cm，实际 ${chairFront - rugNorth}`);
  else ok('单人椅向北后前脚压住地毯 40cm');
  if (!(chairBack < +sofa[3] && +chair[6] === 0 && +sofa[6] === 90)) fail('单人椅应在餐厅过道一侧，并与沙发成 90°');
  else ok('单人椅在餐厅过道一侧且与沙发成 90°');
}
if (!model.includes("case 'hyggechair'")) fail('buildFurniture 缺少北欧单人椅');
else ok('北欧单人椅已建模');
if (!model.includes('hyggeSeat = .40') || !model.includes('hyggeH = .80')) fail('单人椅座高应为 0.40m，总高 0.80m');
else ok('单人椅座高与总高');
if (!model.includes("hyggeWool = '#a0785c'") || !model.includes('hyggeRough = .98') || !model.includes("hyggePile = 'loop'")) fail('单人椅应为低饱和肉桂棕哑光圈绒');
else ok('单人椅肉桂棕哑光圈绒');
if (!model.includes("hyggeLeg = '#4a3428'") || !model.includes('hyggeLegH = .12') || !model.includes("hyggeShape = 'barrel'")) fail('单人椅应为圆润桶椅轮廓和深胡桃短腿');
else ok('单人椅桶椅轮廓与深胡桃短腿');
if (!model.includes("hyggeBase = 'none'") || model.includes('baseH = .10') || model.includes('rbox(w - .05, baseH')) fail('单人椅下面不应再有方形底板');
else ok('单人椅没有方形底板');
if (!model.includes("hyggeForm = 'cloud'") || model.includes('shellBase = hyggeLegH')) fail('单人椅应是低靠背的圆润云朵包裹，而不是落地直筒');
else ok('单人椅为低靠背云朵包裹');
if (!model.includes('hyggeBodyBot = .11') || !model.includes('hyggeLegX = .18') || !model.includes('hyggeLegZ = .15') || !model.includes('sx * hyggeLegX') || !model.includes('sz * hyggeLegZ') || !model.includes('hyggeBellyCy = .19') || !model.includes('hyggeBellyRy = .13') || model.includes("hyggeBelly = 'flat'") || model.includes('roundBox(')) fail('椅腿应收到椅身下面并与椅身相接，不能悬空');
else ok('椅腿接到椅身下面');
if (!svg.includes("case 'hyggechair'")) fail('平面图缺少北欧单人椅图例');
else ok('平面图有北欧单人椅图例');

const sofaCaseAt = model.indexOf("case 'livesofa'");
const sofaCase = sofaCaseAt < 0 ? '' : model.slice(sofaCaseAt, model.indexOf("case '", sofaCaseAt + 8));
const chairCaseAt = model.indexOf("case 'hyggechair'");
const chairCase = chairCaseAt < 0 ? '' : model.slice(chairCaseAt, model.indexOf("case '", chairCaseAt + 8));
const sofaSvgAt = svg.indexOf("case 'livesofa'");
const sofaSvg = sofaSvgAt < 0 ? '' : svg.slice(sofaSvgAt, svg.indexOf("case '", sofaSvgAt + 8));
const chairSvgAt = svg.indexOf("case 'hyggechair'");
const chairSvg = chairSvgAt < 0 ? '' : svg.slice(chairSvgAt, svg.indexOf("case '", chairSvgAt + 8));
if (!sofaCase.includes('sofaPillowN = 3')) fail('沙发上应放 3 个抱枕');
else ok('沙发抱枕为 3 个');
if (!sofaCase.includes("sofaPillowLinen = '#d4cdc4'") || !sofaCase.includes("sofaPillowBalcony = '#a0785c'")) fail('靠阳台的沙发抱枕应用单人椅肉桂棕，另外两个用浅亚麻米灰');
else ok('沙发抱枕颜色已区分');
if (!sofaCase.includes('sofaPillowBalconyX') || !/sofaPillowBalconyX\s*=\s*\.78/.test(sofaCase)) fail('肉桂棕抱枕应放在沙发靠阳台的南端');
else ok('肉桂棕抱枕在沙发南端');
if (sofaCase.includes('fabSoft') || sofaCase.includes('fabAlt')) fail('沙发不应再保留原来那两个同色系抱枕');
else if (sofaCase) ok('沙发旧抱枕已替换');
if (!chairCase.includes("hyggePillow = '#d4cdc4'") || !chairCase.includes('hyggePillow')) fail('单人椅上的抱枕应用沙发另外两个抱枕的浅亚麻米灰');
else ok('单人椅抱枕为浅亚麻米灰');
if (!sofaSvg.includes('sofaPillowN') || !sofaSvg.includes('#a0785c') || !sofaSvg.includes('#d4cdc4')) fail('平面图沙发应画出 3 个抱枕，南端为肉桂棕');
else ok('平面图沙发有三个抱枕');
if (!chairSvg.includes('#d4cdc4')) fail('平面图单人椅应画出浅亚麻抱枕');
else ok('平面图单人椅有抱枕');

const rattan = body.match(/F\('rattanpouf','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const tea = body.match(/F\('balctea','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const linen = body.match(/F\('linenpouf','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!rattan || rattan[1] !== '藤编墩' || +rattan[4] !== 400 || +rattan[5] !== 400 || rattan[7] !== '#8a7968') fail('休闲阳台应有直径 40cm 的灰褐藤编墩');
else ok('藤编墩尺寸与灰褐色');
if (!tea || tea[1] !== '茶桌' || +tea[4] !== 450 || +tea[5] !== 450 || tea[7] !== '#4a3428') fail('休闲阳台应有 45×45 深胡桃茶桌');
else ok('阳台茶桌尺寸与深胡桃色');
if (!linen || linen[1] !== '亚麻蒲团' || +linen[4] !== 400 || +linen[5] !== 400 || linen[7] !== '#d5c8b4') fail('休闲阳台应有直径 40cm 的燕麦色亚麻蒲团');
else ok('亚麻蒲团尺寸与燕麦色');
if (rattan && tea && linen) {
  const eastWin = 8900, southSill = 8900;
  const rattanEast = +rattan[2] + +rattan[4] / 2, rattanSouth = +rattan[3] + +rattan[5] / 2;
  const teaEast = +tea[2] + +tea[4] / 2, teaWest = +tea[2] - +tea[4] / 2, teaSouth = +tea[3] + +tea[5] / 2;
  const linenEast = +linen[2] + +linen[4] / 2, linenSouth = +linen[3] + +linen[5] / 2;
  if (Math.abs(eastWin - rattanEast - 1200) > 1) fail(`藤编墩应距东面窗 1.2m，实际 ${eastWin - rattanEast}`);
  else ok('藤编墩距东面窗 1.2m');
  if (+rattan[3] !== 8400 || +tea[3] !== 8375 || +linen[3] !== 8400) fail('茶席应整体向南平移 10cm');
  else ok('茶席整体向南 10cm');
  if (Math.abs(southSill - rattanSouth - 300) > 1 || Math.abs(southSill - teaSouth - 300) > 1 || Math.abs(southSill - linenSouth - 300) > 1) fail('向南 10cm 后，茶席南沿应距南面窗台 30cm');
  else ok('茶席距南面窗台 30cm');
  if (Math.abs((+rattan[2] - +rattan[4] / 2) - teaEast - 150) > 1) fail('藤编墩与茶桌之间应留 15cm');
  else ok('藤编墩与茶桌留 15cm');
  if (Math.abs(teaWest - linenEast - 150) > 1) fail('茶桌与亚麻蒲团之间应留 15cm');
  else ok('茶桌与亚麻蒲团留 15cm');
  if (!(+linen[2] < +tea[2] && +tea[2] < +rattan[2])) fail('茶席应从东到西为藤编墩、茶桌、亚麻蒲团');
  else ok('茶席横向自东向西排列');
}
if (!model.includes("case 'rattanpouf'") || !model.includes('poufH = .22') || !model.includes("rattanTone = '#8a7968'")) fail('藤编墩应高 22cm，灰褐藤编');
else ok('藤编墩高 22cm 且灰褐藤编');
if (!model.includes("case 'linenpouf'") || !model.includes("linenTone = '#d5c8b4'")) fail('亚麻蒲团应为燕麦色，高 22cm');
else ok('亚麻蒲团燕麦色');
if (!model.includes("case 'balctea'") || !model.includes('teaH = .42') || !model.includes('teaTop = .02') || !model.includes("teaWood = '#4a3428'") || !model.includes("teaSkirt = 'none'")) fail('阳台茶桌应高 42cm、台面约 2cm、深胡桃、无厚裙边');
else ok('阳台茶桌高 42cm 薄台面无裙边');
if (!svg.includes("case 'rattanpouf'") || !svg.includes("case 'linenpouf'") || !svg.includes("case 'balctea'")) fail('平面图缺少阳台茶席图例');
else ok('平面图有阳台茶席图例');
const mizhu = body.match(/F\('mizhu','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!mizhu || mizhu[1] !== '米竹' || +mizhu[2] !== 6925 || +mizhu[3] !== 8375 || +mizhu[4] !== 150 || +mizhu[5] !== 100 || mizhu[7] !== '#8eaea0') fail('米竹应放在茶桌中心，浅盆长边 12cm，青瓷');
else ok('米竹落在茶桌中心');
if (mizhu && tea && (+mizhu[2] !== +tea[2] || +mizhu[3] !== +tea[3])) fail('米竹应与茶桌同心');
else if (mizhu && tea) ok('米竹与茶桌同心');
if (!model.includes("case 'mizhu'") || !model.includes('teaTop = .42') || !model.includes('plantH = .25') || !model.includes('potD = .12') || !model.includes('stemN = 4') || !model.includes("potShape = 'rect'") || !model.includes("trayShape = 'rect'") || !model.includes("celadon = '#8eaea0'")) fail('米竹应是青瓷小长方浅盆带托盘，盆径 12cm，含盆总高 25cm，3 到 5 枝疏朗细秆');
else ok('米竹浅盆、总高与细秆');
if (!svg.includes("case 'mizhu'")) fail('平面图缺少米竹图例');
else ok('平面图有米竹图例');

const stand = body.match(/F\('flowerstand','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const liveVase = body.match(/F\('songvase','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const jar = body.match(/F\('teajar','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
const liveLamp = body.match(/F\('livinglamp','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!stand || stand[1] !== '花几' || +stand[2] !== 3640 || +stand[3] !== 7260 || +stand[4] !== 320 || +stand[5] !== 320 || stand[7] !== '#4a3428') fail('花几应放在电视柜南边的客厅西南角，面径 32cm，深胡桃');
else ok('花几落在客厅西南角');
if (!liveVase || liveVase[1] !== '青瓷敦瓶' || +liveVase[2] !== 3640 || +liveVase[3] !== 7260 || +liveVase[4] !== 180 || +liveVase[5] !== 180 || liveVase[7] !== '#8eaea0') fail('青瓷敦瓶应放在花几上，腹径 18cm');
else ok('青瓷敦瓶落在花几上');
if (!jar || jar[1] !== '茶末陶罐' || +jar[2] !== 3600 || +jar[3] !== 4900 || +jar[4] !== 220 || +jar[5] !== 220 || jar[7] !== '#6f765f') fail('茶末陶罐应居中放在电视柜最靠北一组，径 22cm');
else ok('茶末陶罐落在电视柜北组中心');
if (!liveLamp || liveLamp[1] !== '宋式落地灯' || +liveLamp[2] !== 8660 || +liveLamp[3] !== 7260 || +liveLamp[4] !== 300 || +liveLamp[5] !== 300 || liveLamp[7] !== '#4a3428') fail('宋式落地灯应放在沙发后的客厅东南角，与花几相对');
else ok('宋式落地灯落在客厅东南角');
if (stand && tv && +stand[3] - +stand[5] / 2 < +tv[3] + +tv[4] / 2) fail('花几应在电视柜南边，不压住电视柜');
else if (stand && tv) ok('花几在电视柜南边');
if (!model.includes("case 'flowerstand'") || !model.includes('standH = .65') || !model.includes('standD = .32') || !model.includes("standWood = '#4a3428'") || !model.includes('standInset = .028')) fail('花几应高 65cm、面径 32cm、细直腿微内收、哑光深胡桃');
else ok('花几高度、面径与深胡桃细腿');
if (!model.includes("case 'songvase'") || !model.includes('standTop = .65') || !model.includes('vaseH = .22') || !model.includes('bellyD = .18') || !model.includes('branchN = 3')) fail('花几上的青瓷应高 22cm、腹径 18cm，并插 3 根枯枝');
else ok('青瓷敦瓶尺寸与枯枝');
if (!model.includes("case 'teajar'") || !model.includes('jarH = .18') || !model.includes('jarD = .22') || !model.includes('tvCabTop = .35') || !model.includes("teaDust = '#6f765f'")) fail('陶罐应高 18cm、径 22cm、茶末釉，放在 35cm 电视柜上');
else ok('茶末陶罐尺寸与釉色');
if (!model.includes("case 'livinglamp'") || !model.includes('lampH = 1.2') || !model.includes('shadeSides = 6') || !model.includes("artFrame = '#4a3428'")) fail('东南角落地灯应接近玄关宋式宫灯，总高 1.2m');
else ok('客厅落地灯为 1.2m 宋式宫灯');
if (!svg.includes("case 'flowerstand'") || !svg.includes("case 'songvase'") || !svg.includes("case 'teajar'") || !svg.includes("case 'livinglamp'")) fail('平面图缺少花几、青瓷、陶罐或落地灯图例');
else ok('平面图有客厅角落陈设图例');
const ciArt = body.match(/F\('ciart','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!ciArt || ciArt[1] !== '绢本山水挂轴' || +ciArt[2] !== 8882 || +ciArt[3] !== 5025 || +ciArt[4] !== 450 || +ciArt[5] !== 36 || +ciArt[6] !== 90 || ciArt[7] !== '#4a3428') fail('挂轴应贴客厅东墙偏北，宽 45cm，朝西');
else ok('挂轴落在客厅东墙偏北');
if (ciArt && Math.abs((+ciArt[3] - +ciArt[4] / 2) - 4200 - 600) > 1) fail('挂轴北沿应距东墙北端 60cm');
else if (ciArt) ok('挂轴北沿距东墙北端 60cm');
if (!model.includes("case 'ciart'") || !model.includes('artW = .45') || !model.includes('artH = 1.15') || !model.includes('artBottom = 1.05') || !model.includes('coreW = .35') || !model.includes('frameW = .016') || !model.includes("artFrame = '#4a3428'") || !model.includes("mount = '#f3efe6'") || !model.includes('artRough = .96') || !model.includes("silkCore = 'landscape'")) fail('挂轴应高 115cm、画底离地 105cm、画芯净宽 35cm、深胡桃窄框、米白装裱、哑光，画芯为绢本山水');
else ok('挂轴尺寸、高度、画芯与装裱');
if (model.includes('colN = 6') || html.includes('沁园春')) fail('挂轴画芯不应再是书法分列');
else ok('挂轴画芯已去掉书法');
const ciTexStart = html.indexOf('function ciArtTex()');
const ciTex = ciTexStart < 0 ? '' : html.slice(ciTexStart, html.indexOf('\nfunction ', ciTexStart + 10));
if (!ciTex.includes("silk = '#d4cbbd'") || !ciTex.includes("mount = '#f3efe6'") || !ciTex.includes('coreW = .35') || !ciTex.includes('wash(') || !ciTex.includes('绢本')) fail('挂轴画芯应为米白装裱中的绢本宋式竖幅山水');
else ok('挂轴画芯为绢本山水');
if (!svg.includes("case 'ciart'") || !svg.includes('#d4cbbd')) fail('平面图挂轴图例应画出绢本画芯');
else ok('平面图有绢本挂轴图例');
const livePend = body.match(/F\('livepend','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!livePend || livePend[1] !== '客厅主灯' || +livePend[2] !== 6300 || +livePend[3] !== 5800 || +livePend[4] !== 850 || +livePend[5] !== 650 || +livePend[6] !== 90) fail('客厅主灯应在沙发前方 50cm 正上方，并旋转 90°，长轴改为南北向');
else ok('客厅主灯落在沙发前方 50cm 并旋转 90°');
if (sofa && livePend) {
  const sofaFront = +sofa[2] - +sofa[5] / 2;
  if (+sofa[6] !== 90 || Math.abs(sofaFront - +livePend[2] - 500) > 1 || +livePend[3] !== +sofa[3]) fail('主灯应与沙发同轴，并在沙发正面西侧 50cm');
  else ok('主灯与沙发同轴且距正面 50cm');
}
const pendCaseAt = model.indexOf("case 'livepend'");
const pendCase = pendCaseAt < 0 ? '' : model.slice(pendCaseAt, model.indexOf("case '", pendCaseAt + 8));
if (!pendCase.includes('livePendEW = .85') || !pendCase.includes('livePendNS = .65') || !pendCase.includes('livePendShadeH = .18') || !pendCase.includes('livePendTotal = .25') || !pendCase.includes('livePendRodR = .004') || !pendCase.includes("livePendPaper = '#f4efe4'") || !pendCase.includes("livePendRod = '#1c1c1c'") || !pendCase.includes('livePendRa = 95') || !pendCase.includes("livePendWatt = '30-45'") || !pendCase.includes('LIGHT_3000K') || !pendCase.includes('livePendHotspot = 0')) fail('主灯罩局部仍应为长轴 85cm、短轴 65cm、灯体 18cm、总高 25cm 的仿羊皮纸短杆吊灯，3000K、Ra≥95，且无可见灯珠');
else ok('主灯尺寸、羊皮纸与 3000K');
if (!pendCase.includes('geometry.scale') || pendCase.includes('livePendD = .65') || pendCase.includes('g.scale')) fail('主灯罩应为椭圆，短杆保持圆形');
else if (pendCase) ok('主灯罩为椭圆');
if (pendCase.includes('blob(') || /金|银|#d4af37|#c0c0c0/.test(pendCase)) fail('主灯不应露出灯珠，也不应有金边或亮银');
else if (pendCase) ok('主灯无灯珠、无金边亮银');
const pendSvgAt = svg.indexOf("case 'livepend'");
const pendSvg = pendSvgAt < 0 ? '' : svg.slice(pendSvgAt, svg.indexOf("case '", pendSvgAt + 8));
if (!pendSvg.includes('ec(0, 0, w / 2, d / 2') || pendSvg.includes('Math.min(w, d) / 2')) fail('平面图主灯应为随旋转转向的椭圆');
else ok('平面图有客厅主灯椭圆图例');

const roomsFn = html.slice(html.indexOf('function renderRooms'), html.indexOf('function renderFurn'));
if (!/4600,\s*-300,\s*6200,\s*-100/.test(roomsFn) || !roomsFn.includes('state.rooms.dining.mat')) fail('拆掉的餐阳洞口平面地面应铺餐厅同款地板');
else ok('平面餐阳洞口地面跟餐厅同色');
if (/SLIDES\.forEach\(d => s \+= sill/.test(roomsFn) && /OPENS\.forEach\(d => s \+= sill/.test(roomsFn)) fail('打通洞口不应再画推拉门门槛色');
else ok('打通洞口不画门槛');

const archFn = html.slice(html.indexOf('function buildArch'), html.indexOf('function buildFurn()'));
if (!archFn.includes('fl.position.y = -.45')) fail('生活阳台楼板顶面应降到与餐厅地面齐平，避免拆门处露出另一截地面');
else ok('生活阳台地面与餐厅齐平');
if (!/4600,\s*-300,\s*6200,\s*-100/.test(archFn) || !archFn.includes('floorMat(state.rooms.dining.mat)')) fail('拆掉的餐阳洞口三维地面应铺餐厅同款地板');
else ok('三维餐阳洞口地面跟餐厅同色');
if (archFn.includes("#d8d0c0") && /OPENS[\s\S]{0,180}#d8d0c0/.test(archFn)) fail('打通洞口三维地面不应使用门槛色');
else ok('三维洞口地面不用门槛色');

if (!/id:'foyer'[^\n]*at:\[1800,3550\]/.test(html)) fail('玄关应保留房间标注坐标，不能连标注一起去掉');
else ok('玄关保留房间标注坐标');
if (!/id:'dining'[^\n]*at:\[5500,1300\]/.test(html)) fail('餐厅应保留房间标注坐标，不能连标注一起去掉');
else ok('餐厅保留房间标注坐标');
if (!/id:'living'[^\n]*at:\[6900,5550\]/.test(html)) fail('客厅应保留房间标注坐标');
else ok('客厅保留房间标注坐标');
const labels2d = html.slice(html.indexOf('function renderLabels'), html.indexOf('function renderDims'));
const labels3d = html.slice(html.indexOf('function buildLabels'), html.indexOf('function buildLabels') + 700);
if (!labels2d.includes('ROOMS.filter(r => r.at)') || !labels3d.includes('ROOMS.filter(r => r.at)')) fail('平面和三维房间标注应继续使用 r.at');
else ok('房间标注仍使用 r.at');
const ceilAt = archFn.indexOf('CylinderGeometry(.22, .22, .02, 32)');
const ceilLoop = archFn.indexOf("r.at && r.id !== 'foyer'");
const ceilGuard = ceilLoop < 0 ? '' : archFn.slice(ceilLoop, ceilLoop + 220);
if (ceilAt < 0 || !ceilGuard.includes('r.at')) fail('其他房间的吸顶灯应仍按有标注的房间生成');
else ok('其他房间吸顶灯仍按房间标注生成');
if (!ceilGuard.includes("'foyer'") || !ceilGuard.includes("'dining'")) fail('玄关和餐厅上方的吸顶灯应去掉');
else ok('玄关和餐厅上方吸顶灯已去掉');
if (!ceilGuard.includes("'living'")) fail('客厅上方的小圆吸顶灯应去掉');
else ok('客厅小圆吸顶灯已去掉');
const elderCeilAt = archFn.indexOf("r.id === 'elder'");
const elderCeilEnd = elderCeilAt < 0 ? -1 : archFn.indexOf('} else {', elderCeilAt);
const elderCeil = elderCeilAt < 0 || elderCeilEnd < 0 ? '' : archFn.slice(elderCeilAt, elderCeilEnd);
if (!elderCeil.includes('elderCeilSide = .40') || !elderCeil.includes('BoxGeometry(elderCeilSide, elderCeilH, elderCeilSide)')) fail('老人房吸顶灯应换成边长 40cm 的正方形');
else ok('老人房吸顶灯是 40cm 正方形');
if (elderCeilAt < 0 || elderCeil.includes('CylinderGeometry') || elderCeil.includes('elderCeilHotspot = 1')) fail('老人房吸顶灯不应再是小圆灯，也不应露出灯珠');
else ok('老人房吸顶灯不是小圆灯，且无灯珠');
if (!elderCeil.includes("elderCeilPaper = '#f4efe4'") || !elderCeil.includes('LIGHT_3000K') || !elderCeil.includes('elderCeilRa = 95') || !elderCeil.includes('elderCeilHotspot = 0') || !elderCeil.includes('roughness:.96')) fail('老人房吸顶灯的罩色、色温和匀光应参考客厅主灯：仿羊皮纸 #f4efe4、3000K、Ra≥95');
else ok('老人房吸顶灯颜色和色温参考客厅主灯');
if (!elderCeil.includes('wx(r.at[0])') || !elderCeil.includes('wz(r.at[1])') || !/id:'elder'[^\n]*at:\[1850,6600\]/.test(html)) fail('老人房吸顶灯应仍落在房间标注位置');
else ok('老人房吸顶灯仍在房间标注位置');
if (!html.includes("elderCeilDay = .32") || !html.includes('o.userData.elderCeil')) fail('老人房吸顶灯白天匀光应与客厅主灯一样为 0.32');
else ok('老人房吸顶灯白天匀光跟客厅主灯一致');
if (!html.includes('o.userData.elderCeil ? .32 : (opt.night ? 2.2 : .3)')) fail('老人房吸顶灯夜间匀光也应保持客厅主灯的 0.32，避免灯面过曝');
else ok('老人房吸顶灯夜间匀光跟客厅主灯一致');
if (!html.includes('elderCeilNight = 1.1') || !html.includes('o.userData.elderCeil ? elderCeilNight') || !html.includes('H - 1.15')) fail('老人房吸顶灯夜间点光应下移并压低，避免灯面和天花过曝');
else ok('老人房夜间点光已下移并压低');
if (!body.includes("F('livepend'") || !model.includes("case 'livepend'")) fail('客厅主灯应保留');
else ok('客厅主灯保留');
if (!body.includes("F('paperlamp'") || !body.includes("F('dinepend'")) fail('玄关宫灯和餐厅长条吊灯应保留');
else ok('玄关宫灯和餐厅吊灯保留');

const endTables = [...body.matchAll(/F\('endtable','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/g)];
const northEnd = endTables.find(t => t[1] === '北侧边几');
const southEnd = endTables.find(t => t[1] === '南侧边几');
if (!northEnd || +northEnd[2] !== 7175 || +northEnd[3] !== 4325 || +northEnd[4] !== 350 || +northEnd[5] !== 350 || +northEnd[6] !== 0 || northEnd[7] !== '#b39674') fail('北边边几应为 35×35×50，哑光浅胡桃，贴在沙发北端并贴着地毯');
else ok('北边边几落在沙发北端');
if (!southEnd || +southEnd[2] !== 7250 || +southEnd[3] !== 7275 || +southEnd[4] !== 350 || +southEnd[5] !== 500 || +southEnd[6] !== 90 || southEnd[7] !== '#b39674') fail('南边边几应为 35×50×50，深 50 沿沙发进深，贴在沙发南端并贴着地毯');
else ok('南边边几落在沙发南端');
const planSpan = item => {
  const cx = +item[2], cy = +item[3], w = +item[4], d = +item[5], rot = +item[6] % 180;
  const ew = rot === 0 ? w : d, ns = rot === 0 ? d : w;
  return {west: cx - ew / 2, east: cx + ew / 2, north: cy - ns / 2, south: cy + ns / 2};
};
const hits = (a, b) => a.west < b.east - 0.5 && a.east > b.west + 0.5 && a.north < b.south - 0.5 && a.south > b.north + 0.5;
if (rug && sofa && northEnd && southEnd) {
  const rugSpan = planSpan(rug), sofaSpan = planSpan(sofa), northSpan = planSpan(northEnd), southSpan = planSpan(southEnd);
  if (hits(northSpan, rugSpan) || hits(southSpan, rugSpan)) fail('沙发边几不应压住地毯');
  else ok('南北边几都不压地毯');
  if (hits(northSpan, sofaSpan) || hits(southSpan, sofaSpan)) fail('沙发边几不应压住沙发');
  else ok('南北边几都不压沙发');
  if (Math.abs(northSpan.south - sofaSpan.north) > 1 || Math.abs(southSpan.north - sofaSpan.south) > 1) fail('边几应分别贴在沙发南北两端');
  else ok('边几贴在沙发南北两端');
  const yTouch = (a, b) => Math.min(a.south, b.south) - Math.max(a.north, b.north) > 0.5;
  if (Math.abs(northSpan.west - rugSpan.east) > 1 || Math.abs(southSpan.west - rugSpan.east) > 1) fail('边几西沿应贴着地毯东沿');
  else if (!yTouch(northSpan, rugSpan) || !yTouch(southSpan, rugSpan)) fail('边几应与地毯东沿有贴合段');
  else ok('边几西沿贴着地毯');
  if (northSpan.north < 3000 || southSpan.south > 7500 || northSpan.east > 8900 || southSpan.west < 3400) fail('边几应留在客厅内');
  else ok('边几留在客厅内');
}
const endCaseAt = model.indexOf("case 'endtable'");
const endCase = endCaseAt < 0 ? '' : model.slice(endCaseAt, model.indexOf("case '", endCaseAt + 8));
if (!endCase.includes('endH = .50') || !endCase.includes('endTop = .018') || !endCase.includes("endWood = '#b39674'") || !endCase.includes('endRough = .93') || !endCase.includes("endSkirt = 'none'") || !endCase.includes('endLeg = .016') || !endCase.includes('endRound = .012')) fail('边几应高 50cm、台面 1.8cm、微圆角、细直腿、无厚裙边，哑光 #b39674');
else ok('边几高度、薄台面与哑光浅胡桃');
if (/drawer|抽屉|裙边厚|box\(w, endH/.test(endCase)) fail('边几不应做抽屉或箱体');
else if (endCase) ok('边几无抽屉无箱体');
const endSvgAt = svg.indexOf("case 'endtable'");
const endSvg = endSvgAt < 0 ? '' : svg.slice(endSvgAt, svg.indexOf("case '", endSvgAt + 8));
if (!endSvg.includes('#b39674') || !endSvg.includes('rx=')) fail('平面图边几应为微圆角浅胡桃色块');
else ok('平面图有沙发边几图例');

const washer = body.match(/F\('washer','([^']+)',\s*(-?\d+),\s*(-?\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!washer || washer[1] !== '滚筒洗衣机' || +washer[2] !== 6600 || +washer[3] !== -600 || +washer[4] !== 600 || +washer[5] !== 600 || +washer[6] !== 90 || washer[7] !== '#e6ebee') fail('生活阳台应有 600×600 滚筒洗衣机，面朝西、背靠东');
else ok('滚筒洗衣机面朝西');
if (washer) {
  const east = +washer[2] + 300, south = +washer[3] + 300, west = +washer[2] - 300, north = +washer[3] - 300;
  if (Math.abs(east - 6900) > 1 || Math.abs(south - (-300)) > 1) fail('滚筒洗衣机应紧靠生活阳台东南角，背靠东墙');
  else ok('滚筒洗衣机背靠东墙并紧靠东南角');
  if (west < 4200 || north < -1400 || east > 6901 || south > -299) fail('滚筒洗衣机应留在生活阳台内');
  else ok('滚筒洗衣机留在生活阳台内');
}
if (!model.includes("case 'washer'") || !svg.includes("case 'washer'")) fail('滚筒洗衣机应有平面和三维模型');
else ok('滚筒洗衣机已有平面和三维模型');

const curtainRuns = [...html.matchAll(/\{room:'(balcony|balcony_n)',\s*side:'(south|east|north)',\s*seg:(\d+),\s*axis:'([xy])',\s*a0:(-?\d+),\s*a1:(-?\d+),\s*fixed:(-?\d+),\s*layers:(\d+),\s*sheer:'([^']+)',\s*cloth:'([^']*)',\s*fade:(true|false),\s*gather:'([^']+)'\}/g)];
const leisureCurtains = curtainRuns.filter(r => r[1] === 'balcony');
const lifeCurtains = curtainRuns.filter(r => r[1] === 'balcony_n');
if (leisureCurtains.length !== 3 || leisureCurtains.filter(r => r[2] === 'east').length !== 1 || leisureCurtains.filter(r => r[2] === 'south').length !== 2) fail('休闲阳台窗帘应分成东侧一段、南侧两段');
else ok('休闲阳台窗帘为东一段、南两段');
if (lifeCurtains.length !== 2) fail('生活阳台窗帘应分成两段');
else ok('生活阳台窗帘为两段');
if (!leisureCurtains.every(r => +r[8] === 2 && r[9] === 'cottonlinen' && r[10] === 'linen' && r[12] === 'sides')) fail('休闲阳台应是棉麻柔光纱加亚麻半遮光布帘，白天布帘收两侧');
else ok('休闲阳台双层窗帘且布帘白天收两侧');
if (!leisureCurtains.filter(r => r[2] === 'south').every(r => r[11] === 'true')) fail('休闲阳台南向窗帘应防褪色');
else ok('休闲阳台南向窗帘防褪色');
if (!lifeCurtains.every(r => +r[8] === 1 && r[9] === 'polyester' && r[10] === '' && r[12] === 'none')) fail('生活阳台应只做一层仿麻聚酯柔光纱');
else ok('生活阳台只做一层柔光纱');
const curtainFnAt = html.indexOf('function buildCurtains');
const curtainFn = curtainFnAt < 0 ? '' : html.slice(curtainFnAt, html.indexOf('\nfunction ', curtainFnAt + 10));
if (!curtainFn.includes("curtainSheer = '#d6cbb8'") || !curtainFn.includes('curtainSheerRough = .94') || !curtainFn.includes('curtainSheerOpacity = .46') || !curtainFn.includes('curtainSheerMetal = 0') || !curtainFn.includes("curtainCloth = '#e2d5c2'") || !curtainFn.includes('curtainClothRough = .9') || !curtainFn.includes("curtainBlackout = '60%'") || !curtainFn.includes('curtainSouthFade = true') || !curtainFn.includes('curtainGloss = false') || !curtainFn.includes('curtainPrint = false') || !curtainFn.includes('curtainChiffon = false') || !curtainFn.includes('curtainSilver = false') || !curtainFn.includes('curtainBlackCloth = false') || !curtainFn.includes('curtainHead = 2.68') || !curtainFn.includes('curtainDualTrack = true')) fail('窗帘应为燕麦色哑光柔光纱和浅燕麦半遮光布帘，双轨在同一轨道盒内，南向防褪色');
else ok('窗帘面料、遮光和双轨轨道盒');
if (!curtainFn.includes('transparent:true') || !curtainFn.includes('roughness:curtainSheerRough') || curtainFn.includes('metalness:curtainSheerMetal') === false) fail('柔光纱应透光、哑光');
else ok('柔光纱透光且哑光');
if (!archFn.includes('buildCurtains()')) fail('三维应挂上阳台窗帘');
else ok('三维已挂阳台窗帘');
const openFn = html.slice(html.indexOf('function renderOpenings'), html.indexOf('function renderLabels'));
if (!openFn.includes('CURTAIN_RUNS') || !openFn.includes('#d6cbb8')) fail('平面图应画出阳台窗帘');
else ok('平面图有阳台窗帘');

const elderLowOne = [...body.matchAll(/F\('dinecab','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/g)].find(m => m[1] === '老人房矮柜');
const elderTall = [...body.matchAll(/F\('foyertall','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/g)].find(m => m[1] === '老人房高柜');
if (!elderLowOne || +elderLowOne[2] !== 1850 || +elderLowOne[3] !== 5100 || +elderLowOne[4] !== 700 || +elderLowOne[5] !== 600 || +elderLowOne[6] !== 0 || elderLowOne[7] !== '#b39674') {
  fail('老人房矮柜应贴北墙西段，700×600，朝南，做法与餐边柜一致，哑光浅胡桃 #b39674');
} else ok('老人房矮柜落在北墙西段');
if (!elderTall || +elderTall[2] !== 2700 || +elderTall[3] !== 5100 || +elderTall[4] !== 1000 || +elderTall[5] !== 600 || +elderTall[6] !== 0 || elderTall[7] !== '#f6f1e9') {
  fail('老人房高柜应贴北墙东段，1000×600，朝南，做法与玄关满墙柜一致，哑光米白 #f6f1e9');
} else ok('老人房高柜落在北墙东段');
if (elderLowOne && elderTall) {
  const lowWest = +elderLowOne[2] - +elderLowOne[4] / 2, lowEast = +elderLowOne[2] + +elderLowOne[4] / 2;
  const lowNorth = +elderLowOne[3] - +elderLowOne[5] / 2, lowSouth = +elderLowOne[3] + +elderLowOne[5] / 2;
  const tallWest = +elderTall[2] - +elderTall[4] / 2, tallEast = +elderTall[2] + +elderTall[4] / 2;
  const tallNorth = +elderTall[3] - +elderTall[5] / 2, tallSouth = +elderTall[3] + +elderTall[5] / 2;
  if (Math.abs(lowWest - 1500) > 1 || Math.abs(tallEast - 3200) > 1 || Math.abs(lowEast - tallWest) > 1) fail('老人房柜组应自西向东排满北墙净宽，西起 1500、东止 3200');
  else ok('老人房柜组排满北墙 1700');
  if (Math.abs(lowNorth - 4800) > 1 || Math.abs(tallNorth - 4800) > 1) fail('老人房柜组背面应贴北墙内皮 y=4800');
  else ok('老人房柜组背面贴北墙');
  if (Math.abs(+elderLowOne[5] - 600) > 1 || Math.abs(+elderTall[5] - 600) > 1 || Math.abs(lowSouth - tallSouth) > 1) fail('老人房矮柜和满墙柜进深应统一为 0.6m，正面齐平');
  else ok('老人房柜组进深统一 0.6m');
  if (lowWest < 1500 || tallEast > 3200 || lowSouth > 8900 || tallSouth > 8900 || lowNorth < 4800) fail('老人房柜组应留在北墙净宽内，不进入门斗');
  else ok('老人房柜组不进入门斗');
  if (!(lowEast <= tallWest + 1 && +elderLowOne[4] + +elderTall[4] === 1700)) fail('老人房矮柜应在西、满墙柜应在东');
  else ok('老人房矮柜在西、满墙柜在东');
}
if (body.match(/F\('dinecab'/g)?.length !== 2) fail('餐边矮柜做法应只用于餐厅餐边柜和老人房矮柜');
else ok('老人房矮柜沿用餐边柜做法');

const elderBed = body.match(/F\('songbed','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!elderBed || elderBed[1] !== '老人房床' || +elderBed[2] !== 2200 || +elderBed[3] !== 6850 || +elderBed[4] !== 1500 || +elderBed[5] !== 2000 || +elderBed[6] !== 90 || elderBed[7] !== '#4a3428') {
  fail('老人房床应为 1500×2000 宋式平板床，床头紧靠东墙，并较原位向南 15cm，深胡桃 #4a3428');
} else ok('老人房床头紧靠东墙并向南 15cm');
if (elderBed && elderTall) {
  const bedEast = +elderBed[2] + +elderBed[5] / 2, bedWest = +elderBed[2] - +elderBed[5] / 2;
  const bedNorth = +elderBed[3] - +elderBed[4] / 2, bedSouth = +elderBed[3] + +elderBed[4] / 2;
  const wardrobeSouth = +elderTall[3] + +elderTall[5] / 2;
  if (Math.abs(bedEast - 3200) > 1) fail(`床头应紧靠东墙内皮 x=3200，实际 ${bedEast}`);
  else ok('床头贴东墙');
  if (Math.abs(bedNorth - wardrobeSouth - 700) > 1) fail(`柜深改为 60cm 后，床北边应距高柜 70cm，实际 ${bedNorth - wardrobeSouth}`);
  else ok('柜深 60cm 后床北边距高柜 70cm');
  if (bedWest < 300 || bedSouth > 8900 || bedNorth < 4800) fail('老人房床应留在房间内');
  else ok('老人房床留在房间内');
}
if (!model.includes("case 'songbed'")) fail('buildFurniture 缺少宋式平板床');
else ok('宋式平板床已建模');
if (!model.includes('songBedTop = .45') || !model.includes('songBedMattH = .23') || !model.includes('songBedRail = .06')) fail('床垫应厚 0.23m，顶面离地 0.45m，侧板厚约 0.06m');
else ok('床垫厚度、床面高度与侧板厚度');
if (!model.includes('songBedLift = .07') || !model.includes('songBedPlinth = 1') || !model.includes('songBedInset = .045')) fail('床底应有内收底座，离地约 0.07m，并留内凹阴影槽');
else ok('内收底座离地并留阴影槽');
if (!model.includes('songBedFootH = .30') || !model.includes('songBedFootPanels = 2') || model.includes('songBedFoot = 0')) fail('床尾应是约 0.30m 的低床尾板，左右两段内凹分格，不能做成高床尾');
else ok('低床尾板带左右双分格');
if (!model.includes("songBedWalnut = '#4a3428'") || !model.includes("songBedLinen = '#d4cdc4'") || !model.includes("songBedOat = '#d5c8b4'") || !model.includes('songBedRough = .93')) fail('宋式床应为哑光深胡桃框、亚麻米灰薄软包、燕麦色床品');
else ok('宋式床深胡桃、亚麻软包与燕麦床品');
if (!model.includes('songBedPad = .04') || !model.includes('songBedPadSplit = 2') || !model.includes('songBedHeadFrame = .04') || !model.includes('songBedSupport = 1') || !model.includes('songBedTassel = 0') || !model.includes("songBedPillow = '#d4cdc4'")) fail('床头应是窄木框，内嵌左右两段约 0.04m 薄软包，枕套米灰素色且无长流苏');
else ok('床头窄框双软包，枕套素色无流苏');
const songBedModel = model.slice(model.indexOf("case 'songbed'"), model.indexOf("case 'sofa'"));
if (!model.includes('songBedHeadJoin = 1') || !model.includes('songBedHeadY = songBedLift') || !model.includes('songBedHeadRound = .028') || !model.includes('songBedPillowSoft = 1') || !songBedModel.includes('blob(') || model.includes('songBedPillowPuff')) fail('床头应接到床架，上沿微圆角，枕头要软，不要方枕');
else ok('床头接到床架，枕头是软枕');
if (songBedModel.includes('rbox(pw, songBedPillowH') || songBedModel.includes('songBedClosed = 1') || songBedModel.includes('box(w, baseH, d')) fail('宋式床仍是落地封闭床箱或方枕');
else ok('宋式床不是落地床箱，枕头不是方块');
if (!svg.includes("case 'songbed'")) fail('平面图缺少宋式平板床图例');
else ok('平面图有宋式平板床图例');

const poemArt = body.match(/F\('poemart','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!poemArt || poemArt[1] !== '行书横幅' || +poemArt[2] !== 318 || +poemArt[3] !== 6850 || +poemArt[4] !== 700 || +poemArt[5] !== 36 || +poemArt[6] !== 270 || poemArt[7] !== '#4a3428') {
  fail('行书横幅应挂在老人房西墙、床尾对面，700×36，朝东，深胡桃框');
} else ok('行书横幅落在床尾对面西墙');
if (poemArt && elderBed && Math.abs(+poemArt[3] - +elderBed[3]) > 1) fail('行书横幅应与床的南北中心对齐');
else if (poemArt && elderBed) ok('行书横幅与床中心对齐');
if (poemArt && Math.abs((+poemArt[2] - +poemArt[5] / 2) - 300) > 1) fail('行书横幅背面应贴老人房西墙内皮 x=300');
else if (poemArt) ok('行书横幅贴西墙');
if (poemArt && (+poemArt[3] - +poemArt[4] / 2 < 4200 || +poemArt[3] + +poemArt[4] / 2 > 8900)) fail('行书横幅应留在西墙净长内');
else if (poemArt) ok('行书横幅留在西墙内');
const poemModel = model.slice(model.indexOf("case 'poemart'"), model.indexOf("case 'poemart'") + 900);
if (!model.includes("case 'poemart'") || !poemModel.includes('poemArtW = .70') || !poemModel.includes('poemArtH = .35') || !poemModel.includes('poemArtBottom = 1.45')) fail('行书横幅应为 70×35cm，画框下边距地 1.45m');
else ok('行书横幅尺寸与下边高度');
if (!poemModel.includes("artFrame = '#4a3428'") || !poemModel.includes('roughness:.9') || !poemModel.includes('fw = .028') || !poemModel.includes("silk = '#d7cfc2'")) fail('行书横幅的画框和绢色应与玄关画一致');
else ok('行书横幅画框与玄关画一致');
const poemTexStart = html.indexOf('function poemArtTex()');
const poemTex = poemTexStart < 0 ? '' : html.slice(poemTexStart, html.indexOf('\nfunction ', poemTexStart + 10));
if (!poemTex.includes('行到水穷处') || !poemTex.includes('坐看云起时') || !poemTex.includes('ZhiMangXing') || !poemTex.includes("silk = '#d7cfc2'")) fail('横幅内容应为清雅行书「行到水穷处，坐看云起时」，绢色与玄关画一致');
else ok('横幅为行书对句');
if (!poemTex.includes("poemTop = '行到水穷处'") || !poemTex.includes("poemBot = '坐看云起时'") || !poemTex.includes('poemRows = 2') || !poemTex.includes('fillText(poemTop') || !poemTex.includes('fillText(poemBot') || poemTex.includes('poemRight') || poemTex.includes('68 + i * 86')) fail('横幅文字应横着写成上下两行，上行「行到水穷处」，下行「坐看云起时」');
else ok('横幅文字横排两行');
const poemTopX = poemTex.match(/poemTopX = (\d+)/);
const poemBotX = poemTex.match(/poemBotX = (\d+)/);
if (!poemTopX || !poemBotX || +poemTopX[1] >= +poemBotX[1] || poemTex.includes("textAlign = 'center'") || !poemTex.includes('fillText(poemTop, poemTopX') || !poemTex.includes('fillText(poemBot, poemBotX')) fail('横幅上行应偏左、下行应偏右，两行不要完全居中');
else ok('横幅上行偏左、下行偏右');
const poemCase = (svg.match(/case 'poemart': return [^;]+/) || [''])[0];
const poemTopStroke = poemCase.match(/ln\(x\+w\*\.(\d+),y\+d\*\.38/);
const poemBotStroke = poemCase.match(/ln\(x\+w\*\.(\d+),y\+d\*\.62/);
if (!svg.includes("case 'poemart'") || svg.includes("x+w*.38,y+8,x+w*.38,y+d-8") || !poemTopStroke || !poemBotStroke || +poemTopStroke[1] >= +poemBotStroke[1] || poemCase.includes('x+w*.18,y+d*.38,x+w*.82,y+d*.38') || poemCase.includes('x+w*.18,y+d*.62,x+w*.82,y+d*.62')) fail('平面图横幅图例应画成上行偏左、下行偏右的横排两行');
else ok('平面图横幅图例上行偏左、下行偏右');
if (!html.includes('fonts/ZhiMangXing-Regular.ttf') || !html.includes('ZhiMangXing')) fail('行书应使用本地志莽行书字体');
else ok('行书字体已接入');
if (!svg.includes("case 'poemart'")) fail('平面图缺少行书横幅图例');
else ok('平面图有行书横幅图例');
if (html.includes('沁园春')) fail('挂轴画芯不应再是书法分列');
else ok('场景未写入沁园春');

const wallLamp = body.match(/F\('walllamp','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!wallLamp || wallLamp[1] !== '圆罩壁灯' || +wallLamp[4] !== 220 || +wallLamp[5] !== 300 || +wallLamp[6] !== 90 || wallLamp[7] !== '#1c1c1c') {
  fail('圆罩壁灯应为 220×300，贴东墙朝西，哑光黑');
} else ok('圆罩壁灯贴东墙朝西');
if (wallLamp && elderBed) {
  const bedSouth = +elderBed[3] + +elderBed[4] / 2;
  const lampEast = +wallLamp[2] + +wallLamp[5] / 2;
  if (Math.abs(+wallLamp[3] - (bedSouth + 250)) > 1) fail(`壁灯应在床靠窗侧，灯心距床侧 25cm，实际 ${+wallLamp[3] - bedSouth}`);
  else ok('壁灯在床靠窗侧并距床侧 25cm');
  if (Math.abs(lampEast - 3200) > 1) fail(`壁灯背面应贴老人房东墙内皮 x=3200，实际 ${lampEast}`);
  else ok('壁灯贴东墙');
  if (+wallLamp[3] < 7600 || +wallLamp[3] > 8600) fail('壁灯应留在床南侧、南窗以北的东墙上');
  else ok('壁灯留在东墙窗侧');
} else fail('壁灯位置应相对老人房床靠窗侧计算');
const wallLampModel = model.slice(model.indexOf("case 'walllamp'"), model.indexOf("case 'walllamp'") + 1400);
if (!model.includes("case 'walllamp'") || !wallLampModel.includes('wallLampBottom = 1.10') || !wallLampModel.includes('wallLampH = .35') || !wallLampModel.includes('wallShadeD = .22')) fail('壁灯灯底应离地 1.10m，总高约 35cm，圆形灯罩直径 22cm');
else ok('壁灯高度、灯底与圆形灯罩');
if (!wallLampModel.includes("wallRod = '#1c1c1c'") || !wallLampModel.includes('wallRodR = .005') || !wallLampModel.includes('roughness:.9') || !wallLampModel.includes('metalness:0')) fail('壁灯应为哑光黑细杆');
else ok('壁灯为哑光黑细杆');
if (!wallLampModel.includes("shadePaper = '#f4efe4'") || !wallLampModel.includes('LIGHT_3000K') || !wallLampModel.includes('shadeSides = 32')) fail('壁灯纸罩、色温和圆罩做法应与餐厅台灯一致');
else ok('壁灯纸罩与餐厅台灯一致');
if (!svg.includes("case 'walllamp'")) fail('平面图缺少圆罩壁灯图例');
else ok('平面图有圆罩壁灯图例');

const songChair = body.match(/F\('songchair','([^']+)',\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*'([^']+)'/);
if (!songChair || songChair[1] !== '宋式休闲椅' || +songChair[2] !== 669 || +songChair[3] !== 8371 || +songChair[4] !== 480 || +songChair[5] !== 450 || +songChair[6] !== 225 || songChair[7] !== '#b39674') {
  fail('宋式休闲椅应为 480×450，斜向 225°，木框与老人房矮柜同色 #b39674，重新靠回西南角');
} else ok('宋式休闲椅落在老人房西南角');
if (songChair) {
  const rot = +songChair[6] * Math.PI / 180;
  const hw = +songChair[4] / 2 * Math.abs(Math.cos(rot)) + +songChair[5] / 2 * Math.abs(Math.sin(rot));
  const hh = +songChair[4] / 2 * Math.abs(Math.sin(rot)) + +songChair[5] / 2 * Math.abs(Math.cos(rot));
  const west = +songChair[2] - hw, south = +songChair[3] + hh, north = +songChair[3] - hh, east = +songChair[2] + hw;
  const yaw = -+songChair[6] * Math.PI / 180;
  const faceX = Math.sin(yaw), faceY = Math.cos(yaw);
  if (Math.abs(+songChair[6] - 225) > 0.1 || faceX < 0.6 || faceY > -0.6) fail('宋式休闲椅应斜向 45°，背靠西南墙角，朝室内东北');
  else ok('宋式休闲椅背靠西南墙角并朝室内');
  if (Math.abs((8900 - south) - 200) > 8) fail(`宋式休闲椅南沿应离南窗 20cm，实际 ${Math.round(8900 - south)}mm`);
  else ok('宋式休闲椅离南窗 20cm');
  if (west < 320 || west > 360) fail(`宋式休闲椅西沿应靠近西墙并留出间隙，实际西沿 ${Math.round(west)}`);
  else ok('宋式休闲椅西沿靠近西墙');
  if (west < 300 || south > 8900 || east > 3200 || north < 4200) fail('宋式休闲椅应留在老人房内');
  else ok('宋式休闲椅留在老人房内');
  if (elderBed && north < +elderBed[3] + +elderBed[4] / 2 + 80) fail('宋式休闲椅应与床尾南侧留出通行距离');
  else if (elderBed) ok('宋式休闲椅不压床');
} else fail('宋式休闲椅位置应按西南角和南窗间距计算');
const songChairModel = model.slice(model.indexOf("case 'songchair'"), model.indexOf("case 'songchair'") + 2800);
if (!model.includes("case 'songchair'") || !songChairModel.includes('songChairSeat = .42') || !songChairModel.includes('songChairCushion = .03')) fail('宋式休闲椅座高应为 42cm，并含 3cm 薄坐垫');
else ok('宋式休闲椅座高与薄坐垫');
if (!songChairModel.includes("songChairWood = '#b39674'") || !songChairModel.includes('songChairRough = .93') || !songChairModel.includes('songChairLeg = .028')) fail('宋式休闲椅应为细木框，木色与矮柜同为哑光 #b39674');
else ok('宋式休闲椅细木框与矮柜同色');
if (!songChairModel.includes('rattanWeaveMat') || !songChairModel.includes("songChairRattan = '#b7a48a'") || !songChairModel.includes('songChairRattanBack = 1') || !songChairModel.includes('songChairRattanSeat = 1')) fail('宋式休闲椅靠背和坐面应为藤编');
else ok('宋式休闲椅藤编靠背与坐面');
if (!songChairModel.includes('songChairArm = 1') || !songChairModel.includes('songChairArmWood = 1') || !songChairModel.includes('songChairArmRound = .016') || !songChairModel.includes('songChairArmW = .046') || !songChairModel.includes('songChairArmT = .028') || !songChairModel.includes('songChairArmTop = .64')) fail('宋式休闲椅应有实木圆角扶手，宽厚可借力，不能只靠细藤编');
else ok('宋式休闲椅实木圆角扶手');
if (!songChairModel.includes("songChairLinen = '#d4cdc4'") || !songChairModel.includes('songChairLumbar = 1') || !songChairModel.includes('songChairThickPad = 0') || !songChairModel.includes('songChairTassel = 0') || !songChairModel.includes('songChairPile = 0')) fail('宋式休闲椅应配亚麻米灰薄坐垫和同色小腰靠，不要厚软包、流苏、长毛');
else ok('宋式休闲椅亚麻坐垫与小腰靠');
if (!songChairModel.includes("songChairThrow = '#d5c8b4'") || !songChairModel.includes('songChairThrowFold = 1') || !songChairModel.includes('songChairThrowBottom = .62')) fail('宋式休闲椅应搭燕麦色薄盖毯，叠在扶手或靠背，不要拖地');
else ok('宋式休闲椅燕麦盖毯不拖地');
if (!svg.includes("case 'songchair'")) fail('平面图缺少宋式休闲椅图例');
else ok('平面图有宋式休闲椅图例');
const songChairSvg = (svg.match(/case 'songchair':[\s\S]*?(?=\n    case |\n    default:)/) || [''])[0];
if (!songChairSvg.includes('#b39674') || !songChairSvg.includes('#b7a48a') || !songChairSvg.includes('#d4cdc4') || !songChairSvg.includes('#d5c8b4')) fail('平面图宋式休闲椅应画出木框、藤编、米灰坐垫和燕麦盖毯');
else ok('平面图宋式休闲椅图例含木框藤编与织物');

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nAll default-layout checks passed');
