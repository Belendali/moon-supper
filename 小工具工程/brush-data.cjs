// Build an offline stroke font. Only the current line of text is decoded at run time.
const fs=require('node:fs'),path=require('node:path');
const source=path.dirname(require.resolve('hanzi-writer-data/package.json'));
const read=name=>fs.readFileSync(path.join(source,name),'utf8');
const controls=fs.readFileSync('src/controls.js','utf8');
const samples=controls.slice(controls.indexOf('const wishes='),controls.indexOf('const chosen='));
// Keep the full calligraphy contours on the paper's presets and common blessings.
// Other characters use a variable-width brush on the original stroke trajectories.
const full=new Set(Array.from(samples+
 '希望愿望平安健康康健幸福快乐开心顺遂喜乐常在无忧万事如意大吉大利长寿圆满好运来天天快乐恭喜发财财源广进富贵有钱自由暴富收入翻倍努力付出回报工作顺利升职加薪生意兴隆事业成功梦想成真一切都会好起来' +
 '考上理想大学金榜题名早日上岸前程似锦加油学业有成进步考试通过顺顺利利毕业录取遇见喜欢爱的人两情相悦姻缘美满永远在一起长久久岁岁年年朝暮团圆家人身体爸爸妈妈父母孩子宝宝朋友小猫狗身体安好新年祝福你我的自己被温柔以待勇敢明天今天世界每个月亮谢谢请吃饭有人陪伴花开春暖一路向阳时光' +
 '願愛運錢樂順發財學業夢實現萬歲圓滿體與親媽氣緣開無'));
const letters='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
// Each two-letter point is an (x, y) in a 64-unit square, origin at the top left.
// Drop only nearly collinear samples. Retain short hooks, corners and dot strokes.
function simplify(points){
 if(points.length<3)return points;
 const [x,y]=points[0],last=points[points.length-1],dx=last[0]-x,dy=last[1]-y;
 let far=11,split=0;
 for(let i=1;i<points.length-1;i++){
  const u=points[i][0]-x,v=points[i][1]-y;
  const t=Math.max(0,Math.min(1,(dx*u+dy*v)/(dx*dx+dy*dy||1)));
  const d=Math.hypot(u-t*dx,v-t*dy);
  if(d>far){far=d;split=i}
 }
 if(!split)return [points[0],last];
 return simplify(points.slice(0,split+1)).slice(0,-1).concat(simplify(points.slice(split)));
}
function digit(i){return letters[Math.max(0,Math.min(63,Math.round(i/16)))]}
function centerline(points){return simplify(points).map(([x,y])=>digit(x)+digit(900-y)).join('')}
function outline(str){
 return str.replace(/(-?\d+) (-?\d+)/g,(_,x,y)=>Math.round(x/4)+' '+Math.round((900-y)/4)).replace(/ *([MLCQZ]) */g,'$1');
}
module.exports=function compileInk(){
 const paths={},forms={};
 for(const name of fs.readdirSync(source).sort()){
  if(!/^[\u3400-\u9fff]\.json$/.test(name))continue;
  const ch=name[0],item=JSON.parse(read(name));
  if(!item.medians.length||item.strokes.length!==item.medians.length)continue;
  paths[ch]=item.medians.map(centerline).join(' ');
  if(full.has(ch))forms[ch]=item.strokes.map(outline);
 }
 for(const c of samples)if(/[\u3400-\u9fff]/.test(c)&&!forms[c])throw Error('missing preset glyph '+c);
 const notice='/* Moon Supper stroke font · 2026-12-16\n'+
  'Adapted from hanzi-writer-data 2.0.1 (David Chanin), Make Me a Hanzi and Arphic Technology.\n'+
  'Changes: selected glyphs, rescaled contours and simplified centerlines. This font and its\n'+
  'modified data below are freely redistributable and modifiable under the Arphic Public License.\n'+
  'Centerlines: pairs of xy coordinates in a 64-unit square, one space between strokes.\n'+
  'Digits: '+letters+'. Outlines: SVG paths in a 256-unit square.\n'+
  'ARPHICPL.TXT\n'+read('ARPHICPL.TXT')+'\n*/\n';
 const literal=dict=>JSON.stringify(dict).replace(/,"([\u3400-\u9fff])":/g,',\n"$1":');
 return notice+'const moonLines='+literal(paths)+';\nconst moonShapes='+literal(forms)+';\n';
};
