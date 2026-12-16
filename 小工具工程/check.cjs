const esbuild=require('esbuild'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const data=['layout','ritual','altar','batch','food','world'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const file=path.resolve('node_modules/.moon-budget.cjs');
esbuild.buildSync({stdin:{contents:data+'\nmodule.exports={createTable,Rite,incensePaths,T}',resolveDir:process.cwd()},platform:'node',target:'node18',format:'cjs',bundle:true,outfile:file});
const {createTable:create,Rite,incensePaths,T}=require(file);
const idle=new Rite().frame(),trial=new Rite();
trial.reset(true);trial.advance(1,false);
const ready=trial.frame();
const camera=new T.PerspectiveCamera(42.5,9/16,.08,60);
camera.position.set(0,5.65,13.5);camera.lookAt(0,2.60,0);camera.updateMatrixWorld();
for(const side of [-1,1])for(const reduced of [false,true]){
 const cycle=new Rite();
 assert.equal(cycle.begin(),false);
 cycle.reset(true);cycle.advance(1,reduced);
 const run=()=>{
  const events=[];let deepest=0,previousAngle=cycle.frame(reduced).moonAngle;
  assert.equal(cycle.begin(side),true);
  assert.equal(cycle.begin(side),false,'ignore double taps during a motion');
  for(let i=0;i<260&&cycle.busy;i++){
   const event=cycle.advance(1/60,reduced);
   const frame=cycle.frame(reduced);
   if(event)events.push(event);
   assert.ok(frame.moonAngle>=previousAngle,'the moon never rolls back between bows');
   if(reduced||frame.phase!=='bowing'){
    assert.equal(frame.moonAngle,reduced?0:cycle.count*Math.PI/9);
    assert.equal(frame.moonPulse,0);
   }else{
    assert.ok(frame.moonAngle<=(cycle.count+1)*Math.PI/9);
    if(event==='dip')assert.ok(frame.moonPulse>.9,'halo is bright at the bottom of the bow');
   }
   previousAngle=frame.moonAngle;
   const paths=incensePaths(camera,frame,0,true);
   for(const p of paths)assert.ok(Math.abs(p.foot.distanceTo(p.tip)-2.045)<.00001,'stick length');
   if(event==='fire'){
    const target=new T.Vector3(side*2.07,4.19,-3.58).project(camera),actual=paths[1].tip.clone().project(camera);
    assert.ok(Math.hypot(actual.x-target.x,actual.y-target.y)<.005,'tip meets flame');
   }
   if(frame.heat===0)assert.ok(paths.every(p=>!p.ember));
   if(cycle.count<3)assert.equal(frame.plant,0);
   if(frame.bow>0)deepest=Math.max(deepest,(1-paths[1].tip.clone().project(camera).y)*.5);
  }
  if(events.includes('dip'))assert.ok(deepest>(reduced?.395:.66),'visible bow');
  return events;
 };
 assert.deepEqual(run(),['fire','burning']);
 for(let i=1;i<=3;i++){
  cycle.preview=.63;
  assert.equal(cycle.frame(reduced).moonAngle,reduced?0:(i-1)*Math.PI/9,'a tentative swipe does not turn the moon');
  cycle.preview=0;
  assert.equal(cycle.phase,'bow');assert.deepEqual(run(),['dip','risen']);assert.equal(cycle.count,i);
 }
 assert.equal(cycle.phase,'offer');assert.deepEqual(run(),['ash','settled']);
 assert.equal(cycle.phase,'done');assert.equal(cycle.begin(),false);
 for(const path of incensePaths(camera,cycle.frame(),0,true)){
  assert.ok(path.foot.y<2.75&&Math.abs(path.foot.z+3.03)<.01&&path.ember===1);
 }
 cycle.reset();assert.equal(cycle.frame().active,false);assert.equal(cycle.frame().moonAngle,0);
}
trial.begin();trial.advance(3,false);
for(let i=0;i<4;i++){trial.begin();trial.advance(3,false)}
const final=trial.frame();
fs.unlinkSync(file);
const fake={setRenderTarget(){},setSize(){},setClearColor(){},render(){}};
global.window={devicePixelRatio:3};
const all=Array.from({length:24},(_,i)=>i);
let over=false;
for(const lite of [false,true]){
 const world=create(fake,lite);
 world.resize(375,674,666);
 world.arrange([],0);
 world.draw(1,0,0,idle,false);
 const before=world.estimate();
 world.draw(1,0,0,idle,false,{lift:0,slide:-1});
 assert.equal(world.estimate().calls,before.calls-1,'paper stays out of the bowl during writing');
 world.draw(1,0,0,idle,false,{lift:1,slide:0});
 assert.equal(world.estimate().calls,before.calls,'one folded square enters');
 world.draw(1.2,0,0,ready,false);
 const withSticks=world.estimate();
 world.draw(1.75,0,0,final,false);
 const withSmoke=world.estimate();
 assert.ok(before.calls<withSticks.calls && withSticks.calls<withSmoke.calls);
 world.draw(2,0,0,final,false);
 const base=world.estimate();
 console.log(lite?'Low':'Standard',base);
 // At each level of detail, replace one of the plates to find the most expensive combination.
 for(const n of [3,8,24]){
  const costs=[];
  const used=all.slice(0,n);
  function faces(ids){
   world.arrange(ids,0);world.draw(2,0,0,final,false);return world.estimate().triangles;
  }
  if(n<24){
   const count=faces(used);
   for(const id of all){
    const change=used.includes(id)?count-faces(used.map(j=>j===id?n:j)):faces([id,...used.slice(1)])-count;
    costs.push(change);
   }
   const adjustment=costs[0];
   for(let i=n;i<24;i++)costs[i]+=adjustment;
  }
  const heavy=all.slice().sort((a,b)=>costs[b]-costs[a]).slice(0,n);
  faces(heavy);
  const {calls,triangles}=world.estimate();
  console.log(n,'plates:',calls,'draws,',triangles,'faces',n===24?'':heavy);
  if(calls>(lite?50:100)||triangles>(lite?50000:100000))over=true;
 }
 for(const [w,h] of [[320,388],[390,638],[1280,522],[375,715]]){
  world.resize(w,h,Math.min(h,w*16/9));
  for(let n=0;n<=24;n++){
   const ids=all.slice(0,n);
   world.arrange(ids,0);
   world.draw(1,0,0,idle,false);
   assert.equal(world.estimate().calls,before.calls+n);
   for(const dx of [-1,0,1]){
    const points=world.draw(3,dx,.9*dx,idle,false);
    assert.ok(points.slice(0,6+2*n).every((x,i)=>Number.isFinite(x)&&(!(i%2)||x>0&&x<100)),'position at '+n);
    for(const id of ids){
     const x=points[6+2*id],r=points[54+id]/2;
     assert.ok(Math.abs(x-50)+r<50*w/Math.min(w,h*9/16)+1,'clipping '+n+' at '+w);
    }
   }
  }
 }
 world.arrange([],0);world.draw(3,0,0,final,false);
 assert.deepEqual(world.estimate(),base);
 world.draw(4,0,0,idle,false);
 assert.deepEqual(world.estimate(),before);
 // A plate returns to its old place when another is moved or the camera changes.
 world.resize(390,624,624);
 const table=world.space;
 // Nearby drops in open space must stay distinct, even after the next plate is added.
 for(const [x,z] of [[.34,.62],[.39,.63],[-1.48,2.23],[1.44,2.36]]){
  world.arrange([15],0,new Map());
  table.preview(15,{x,z});
  const saved=table.drop();
  world.arrange([15,16],1,saved);
  const placed=table.items.get(15);
  assert.ok(Math.hypot(x-placed.x,z-placed.z)<.0001,'free placement without snapping');
 }
 let pins=new Map([[15,{x:-1.63,z:.8}],[16,{x:1.76,z:1.87}]]);
 world.arrange([15,16],0,pins);
 for(const dx of [-1,0,1]){
  const coords=world.draw(4,dx,.2,idle,true);
  for(const [id,point] of table.items){
   const u=.5+(coords[6+id*2]*.01-.5)*(624*9/16)/390,v=coords[7+id*2]*.01;
   const hit=world.locate(u,v,point.size);
   assert.ok(Math.hypot(hit.x-point.x,hit.z-point.z)<.0001,'round-trip from the camera');
  }
 }
 const p0={...table.items.get(15)},p1={...table.items.get(16)};
 assert.equal(table.preview(15,p1).swap,16);
 pins=table.drop();
 world.arrange([15,16],4,pins);
 assert.deepEqual(table.items.get(16),p0);assert.deepEqual(table.items.get(15),p1);
 table.preview(16,{x:-.65,z:-.35});pins=table.drop();
 world.arrange([15,16,18],4,pins);
 assert.equal(table.items.get(16).z,-.35);
 assert.ok(Math.abs(table.items.get(16).x+.65)<.00001);
 assert.deepEqual(table.items.get(15),p1);
 // Both front corners are available even with the largest first serving on a phone.
 world.resize(390,737,390*16/9);
 for(const side of [-1,1]){
  world.arrange([15],0,new Map());
  table.preview(15,{x:side*1.5,z:3.48});
  const pin=table.drop();
  world.arrange([15,16],0,pin);
  const p=table.items.get(15);
  assert.ok(p.z>3.4&&p.x*side>1.38,'room beside the bowl');
  const frame=world.draw(4,0,0,idle,true);
  const x=frame[6+2*15]*3.9,y=737-(100-frame[7+2*15])*390*16/900;
  assert.ok(Math.abs(x-(195+side*123))<10&&Math.abs(y-626)<10,'projection beside the bowl '+x+','+y);
 }
 for(const [w,h] of [[375,712],[320,390],[1280,522]]){
  world.resize(w,h,Math.min(h,w*16/9));
  for(const n of [1,2,4,9,16,24]){
   const ids=all.slice(0,n);
   world.arrange(ids,0,pins);
   for(const [x,z] of [[-100,5],[99,3],[0,3.55],[0,-4],[.97,-.55]]){
    table.preview(0,{x,z});pins=table.drop();world.arrange(ids,2,pins);
    for(const [id,p] of table.items){
     const r=.77*p.size;
     assert.ok(Math.hypot(p.x/(.74+r),(p.z-3.55)/(1.03+r))>=.9999,'clear of water');
     for(const [j,q] of table.items)if(id!==j)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.76*(p.size+q.size),'separate plates');
    }
    for(const dx of [-1,1]){
     const pose=world.draw(5,dx,.9*dx,idle,true),extent=w/Math.min(w,h*9/16)*50;
     for(const id of ids){
      const edge=Math.abs(pose[6+2*id]-50)+pose[54+id]*.5;
      assert.ok(edge<extent+1,'edge at width '+w+', count '+n+', id '+id+': '+edge+' / '+extent);
     }
    }
   }
  }
 }
 world.disposal();
}
assert.ok(!over,'rendering budget');
const vm=require('node:vm');
const text=fs.readFileSync('src/text.js','utf8');
const contents=vm.runInNewContext(text+'\n({ ...zh, en, zh, replyFor:(value,kind)=>replyFor(chooseReply(value,kind)), pairing, chooseReply, read:replyFor, switchTo:v=>{lang=v} })');
for(const array of [contents.diet,contents.captions])assert.equal(array.length,24);
const expectedTopics=[
 [/辛苦/,/花香/,/客人/],[/望/,/喜欢你/,/听完/],
 [/家人.*平安/,/睡/,/爸妈.*一桌/],[/读过的书/,/那道题/,/答辩/]
];
const personalNotes=new Set();
function shortLine(s){
 assert.match(s,/^[^。！？\n]{1,15}。$/u);
}
contents.wishes.forEach((group,i)=>group.forEach((wish,j)=>{
 const reply=contents.replyFor(wish,i);
 shortLine(reply);
 assert.match(reply,expectedTopics[i][j]);
 personalNotes.add(reply);
}));
assert.equal(personalNotes.size,12);
const generalNotes=new Set(contents.openNotes);
assert.ok(generalNotes.size>=4);
for(const s of generalNotes){shortLine(s);assert.equal(personalNotes.has(s),false)}
// Typing even a verbatim preset must stay on the general path.
const handwritten=['愿家人平安','考试顺利','做个好梦','想赚钱','求姻缘','工作顺利'];
const sequence=handwritten.map(text=>contents.replyFor(text,-1));
assert.deepEqual(new Set(sequence),generalNotes);
assert.equal(contents.replyFor('任意一句',-1),sequence[0]);
assert.ok(generalNotes.has(contents.replyFor('改写的愿望',2)));
const friends=new Map([[15,{x:0,z:0,size:1}],[16,{x:1.85,z:.2,size:1}]]);
assert.equal(contents.pairing(15,friends).title,'事事平安');
friends.get(16).x=3.12;assert.equal(contents.pairing(15,friends),null);
const code=fs.readFileSync('src/controls.js','utf8');
const dial=fs.readFileSync('src/wheel.js','utf8');
const selection=dial.slice(0,dial.indexOf('const catalog='));
const samples=code.slice(code.indexOf('const cleanWish='),code.indexOf('function meaning('))+
 code.slice(code.indexOf('function sampleWish('),code.indexOf('function note('));
const order=code.match(/wishOrder=\[[^\]]+\]/)[0];
const app=vm.runInNewContext(text+'\n'+selection+'\nconst '+order+',words={}; let category,sample;'+samples+
 '\n({wheelOrder, startDish, OfferingWheel, cleanWish, english:on=>{lang=on?en:zh}, pick(i){sampleWish(i);return words.value}})',{syncText(){}});
assert.equal(app.pick(0),'愿家人平安');
assert.equal(new Set(Array.from({length:12},(_,i)=>app.pick(i))).size,12);
assert.equal(app.pick(0),app.pick(12));
for(let i=0;i<12;i++){
 const preset=contents.wishes[[2,0,1,3][i%4]][Math.floor(i/4)];
 const paperText=app.pick(i);
 assert.equal(app.cleanWish(),preset,'preserve the wish used for the reply');
 if(preset.includes('，'))assert.match(paperText,/，\n/,'break a preset at its pause');
}
assert.deepEqual(Array.from(app.wheelOrder).sort((a,b)=>a-b),all);
for(const [text,i] of [['愿收入多一点',1],['想遇见心爱的人',6],['愿家人安康',15],['愿答辩顺利',18]])assert.equal(app.wheelOrder[app.startDish(text,-1)],i);
// A language change preserves both the selected wish and its exact reply.
const savedReply=contents.chooseReply('自写心愿',-1);
const original=contents.read(savedReply);
contents.switchTo(contents.en);
assert.equal(contents.read(savedReply),contents.en.openNotes[savedReply.index]);
for(const name of ['wishes','presetNotes','diet','captions','pairs','openNotes']){
 assert.equal(contents.en[name].length,contents.zh[name].length);
 assert.doesNotMatch(JSON.stringify(contents.en[name]),/[㐀-鿿]/);
}
app.english(true);
for(let i=0;i<12;i++){
 const kind=[2,0,1,3][i%4],index=Math.floor(i/4),preset=app.pick(i);
 assert.equal(preset,contents.en.wishes[kind][index]);
 assert.ok(preset.length<=48);
 assert.equal(contents.replyFor(app.cleanWish(),kind),contents.en.presetNotes[kind][index]);
 assert.ok(contents.en.openNotes.includes(contents.replyFor(preset,-1)));
 assert.equal(app.wheelOrder[app.startDish(preset,kind)],[1,6,15,18][kind]);
}
for(const [text,i] of [['A better job',1],['Find love',6],['My family',15],['My next exam',18]])assert.equal(app.wheelOrder[app.startDish(text,-1)],i);
friends.get(16).x=1.85;assert.equal(contents.pairing(16,friends).title,'Peace');
contents.switchTo(contents.zh);
assert.equal(contents.read(savedReply),original);
app.english(false);
const dialTest=new app.OfferingWheel();
for(const dir of [-1,1]){
 const seen=new Set();
 for(let i=0;i<24;i++){
  seen.add(dialTest.id);
  dialTest.grab(0);dialTest.pull(dir*.83,800);dialTest.release(1000);
  for(let j=0;j<30;j++)dialTest.advance(1/40,false);
  assert.equal(dialTest.position,dialTest.target);
 }
 assert.equal(seen.size,24);assert.equal(dialTest.id,15);
}
dialTest.reset(23);dialTest.aim(app.wheelOrder[0]);assert.equal(dialTest.target,24);
dialTest.advance(.01,true);assert.equal(dialTest.position,0);
dialTest.grab(0);dialTest.pull(-1.2,70);dialTest.release(72);dialTest.advance(1,false);
assert.ok(dialTest.position<23&&dialTest.position>=21,'momentum across seam');
for(const id of all){
 assert.ok(contents.diet[id][1].length&&contents.captions[id].length,'meaning and caption for '+id);
 dialTest.aim(id);dialTest.advance(1,false);assert.equal(dialTest.id,id);
}
console.log('12 wishes, paper and bowl, 24 offerings, both flames, three bows, insertion, reset, camera, plate movement, pairings and replies passed.');

// Exercise the same generated stroke data and timing as the packaged page.
const strokeFile=require('./brush-data.cjs')();
assert.ok(strokeFile.includes(fs.readFileSync('node_modules/hanzi-writer-data/ARPHICPL.TXT','utf8')));
let finishedFold=0,shown=0,drawn=0;
const ctx={measureText(s){return {width:Array.from(s).length*48}},save(){},restore(){},translate(){},scale(){},stroke(){drawn++},fill(){drawn++},clip(){},beginPath(){},lineTo(){},moveTo(){},ellipse(){},fillText(){drawn++},clearRect(){},drawImage(){shown++}};
const canvas={getContext(){return ctx}};
const mock={q(){return canvas},document:{createElement(){return canvas}},window:{devicePixelRatio:2},
 Path2D:class {constructor(svg){this.svg=svg}},letter:{classList:{add(){},remove(){}}},words:{value:'愿家人平安'},
 beginFold(){finishedFold++},paper:{state:'open',size:259},step:0,reduced:false,category:2};
const pen=vm.runInNewContext(strokeFile+fs.readFileSync('src/brush.js','utf8')+
 '\n({planInk,inkRows,writeInk,leaveInk,inkTo,advanceInk,run:()=>brushRun,moonLines,moonShapes})',mock);
for(let i=0;i<12;i++){
 const preset=app.pick(i);
 const line=pen.planInk(preset);
 assert.ok(line.steps.length>0);
 assert.ok(line.steps.every((s,j)=>!j||s.at>line.steps[j-1].at));
 assert.ok(line.steps.every(s=>s.ch==='，'||(s.form&&s.form.svg.startsWith('M')&&s.pts.length)));
 assert.equal(pen.inkRows(preset).flat().join(''),app.cleanWish());
}
for(let n=1;n<=24;n++){
 const sentence='月'.repeat(n);
 const line=pen.planInk(sentence);
 assert.equal(pen.inkRows(sentence).length,Math.ceil(n/10));
 assert.equal(pen.inkRows(sentence).flat().join(''),sentence);
 assert.ok(line.steps.every(s=>s.x>=0&&s.x+s.size<=960&&s.y>=0&&s.y+s.size<=320));
}
for(const phrase of [...contents.en.wishes.flat(),'May we share many quiet mornings together.','W'.repeat(48)]){
 const rows=pen.planInk(phrase).steps;
 assert.equal(rows.map(r=>r.ch).join('').replace(/ /g,''),phrase.replace(/ /g,''));
 assert.ok(rows.length<=3&&rows.every(s=>s.script&&s.x>=90&&s.x+s.w<=870&&s.size>0&&s.y>0&&s.y<320));
}
console.log('English presets, line breaks, topics, reply identity and bilingual copy passed.');
pen.writeInk(true,true);
assert.equal(pen.run().steps.length,37);
pen.advanceInk(1);pen.advanceInk(50);
assert.equal(drawn,0,'pause while the sheet appears');
for(let i=100;i<=800;i+=20)pen.advanceInk(i);
assert.ok(pen.run().cursor>0&&pen.run().cursor<37&&drawn>0&&shown>1);
mock.words.value='愿所学有成';
pen.writeInk(true);
assert.equal(pen.run().cursor,0);
pen.inkTo(Infinity);
assert.equal(pen.run(),null,'can complete an in-progress wish before folding');
mock.words.value='愿朝夕皆安，花开🌸2026';
pen.writeInk(true);pen.run().fold=true;
for(let i=0;i<220;i++)pen.advanceInk(16*i);
assert.equal(finishedFold,1);
pen.writeInk(true);pen.leaveInk();pen.advanceInk(5);
assert.equal(pen.run(),null,'typing cancels the current animation');
mock.reduced=true;pen.writeInk(true);
assert.equal(pen.run(),null,'reduced motion renders the finished wish');
console.log(Object.keys(pen.moonLines).length,'stroke guides,',Object.keys(pen.moonShapes).length,'contoured characters. Brush playback, interruption, line breaks and folding passed.');
