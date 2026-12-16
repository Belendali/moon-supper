const platterAtlas='./food.webp';
const root=document.getElementById('supper'),q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
const stage=q('.stage'),screen3d=q('.world'),focal=q('.focal');
const dishesButtons=[],wish=q('.wish'),label=q('.wish-line'),bowl=q('.water'),censer=q('.incense'),words=q('textarea');
const bundle=q('.held-sticks'),lamps=all('.lamp'),rite=new Rite();
const spots=[wish,bowl,censer],hint=q('.message'),reduced=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
root.style.setProperty('--dishes','url("'+platterAtlas+'")');
const chosen=[],wishOrder=[2,0,1,3];
let focused=-1,pins=new Map(),replyAt=-10,moonNote=null,explainedId=null;
let category=2,sample=0,step=0,view=null,finished=false;
let t=0,praying=false,viewX=0,viewY=0,gaze=0,lift=0,drag=null,moved=false;
let visualWidth=0,visualHeight=0,artHeight=0,artWidth=0,screenTop=0,ac=null,heard=true;
let clientVersion=0,lastFeedback=-1;
const native=window.xhs&&window.xhs.miniTool;
const clamp=(x,low,high)=>Math.max(low,Math.min(high,x));
let saying=0;
function say(s){
 clearTimeout(saying);
 hint.hidden=false;hint.textContent=s;
 saying=setTimeout(()=>{hint.hidden=true},2300);
}
function nativeWindow(){
 if(!native||clientVersion<9490||typeof native.getWindowInfo!=='function')return;
 try{
  native.getWindowInfo({success:info=>{
   const buttons=info.menuButtons||{};
   let bottom=0;
   [buttons.back,buttons.me,buttons.share,clientVersion>=9550&&buttons.capsule].forEach(r=>{
    if(r&&r.width&&r.height)bottom=Math.max(bottom,Number(r.bottom)||Number(r.top)+Number(r.height)||0);
   });
   if(bottom>0&&bottom<innerHeight*.3){screenTop=bottom+6;q('.tools').style.top=screenTop+'px';q('.mark').style.top=screenTop+'px';}
   if(info.safeArea&&info.windowHeight&&info.safeArea.bottom){
    const edge=info.windowHeight+(info.screenTop||0)-info.safeArea.bottom;
    if(edge>=1&&edge<=48)root.style.setProperty('--bt',edge+'px');
   }
   resizeApp();
  },fail:()=>{}});
 }catch(err){}
}
function connect(){
 if(!native)return;
 const apply=launch=>{
  clientVersion=Math.floor(Number(launch&&launch.miniToolEnv&&launch.miniToolEnv.buildVersion||0)/1000);
  nativeWindow();
 };
 if(window.xhs.launchOptions)apply(window.xhs.launchOptions);
 if(!clientVersion&&typeof native.getLaunchOptions==='function')try{native.getLaunchOptions({success:apply,fail:()=>{}})}catch(err){}
}
function tap(){
 if(!native||clientVersion<9500||typeof native.vibrateShort!=='function'||t-lastFeedback<.32)return;
 try{native.vibrateShort({type:'light',success:()=>{},fail:()=>{}});lastFeedback=t}catch(err){}
}
const notes=[392,440,493.88,587.33,659.25,784];
function tone(f,delay=0,strength=.68){
 if(!heard||document.hidden)return;
 try{
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C()}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  const start=ac.currentTime+delay;
  [1,2.008,3.027,4.09].forEach((partial,i)=>{
    const osc=ac.createOscillator(),env=ac.createGain(),end=start+2.9/(1+i*.77);
    osc.frequency.value=f*partial;
    env.gain.setValueAtTime(.00001,start);
    env.gain.exponentialRampToValueAtTime(strength*[.084,.022,.009,.004][i],start+.021);
    env.gain.exponentialRampToValueAtTime(.00001,end);
    osc.connect(env);env.connect(ac.destination);
    osc.onended=()=>{osc.disconnect();env.disconnect()};osc.start(start);osc.stop(end+.02);
  });
 }catch(err){}
}
function turnSound(){
 heard=!heard;
 q('.sound').setAttribute('aria-pressed',String(heard));
 soundLabel();
 if(heard)tone(587.33);
 else if(ac){try{ac.close().catch(()=>{})}catch(err){}ac=null}
}
const picks=[],next=q('.next'),serve=q('.serve'),ritual=q('.ritual'),prayerButton=q('.pray'),back=q('.return');
// Preset line breaks only affect the writing on paper, not the reply.
const cleanWish=()=>words.value.replace(/\n/g,'').trim().replace(/\s+/g,' ');
function meaning(id){
 const pair=pairing(id,view.space.items);
 if(pair)return pair.line;
 if((id===0||id===17)&&chosen.includes(0)&&chosen.includes(17))return tr('愿有余钱，也有闲，能安心喝碗热粥。','May you have money to spare and time to eat.');
 if((id===6||id===15)&&chosen.includes(6)&&chosen.includes(15))return tr('愿你遇见一个让自己安心的人。','May you meet someone who feels like home.');
 return lang.captions[id];
}
function onSpot(button,fn){button.addEventListener('click',e=>{if(!moved||e.detail===0)fn()})}
function setMoon(line='',small=''){
 label.textContent=line;
 wish.lastElementChild.textContent=small;
 label.classList.toggle('long',Array.from(line).length>8);
}
function syncText(){
 const text=cleanWish();
 next.disabled=!text;
 fitWriting();
 writeInk(true,category>=0&&sample===0);
}
function sampleWish(index){
 sample=index%12;category=wishOrder[sample%4];
 words.value=lang.wishes[category][Math.floor(sample/4)].replace('，','，\n');
 words.scrollTop=0;syncText();
}
function note(id,removed=false){
 const pair=id!=null&&!removed?pairing(id,view.space.items):null;
 if(id==null)describeDish(wheel.id);
 else if(removed)describeDish(id);
 else{explainedId=id;setMoon(pair?pair.title:lang.diet[id][1],meaning(id))}
}
function syncFood(){
 picks.forEach((b,id)=>{
  const selected=chosen.includes(id);
  if(step!==1)b.hidden=true;
  b.setAttribute('aria-pressed',String(selected));
  dishesButtons[id].hidden=!(step===1&&selected);
 });
 serve.hidden=serve.disabled=!chosen.length;
 q('.wheel-tip').hidden=!!chosen.length;
}
function toggleDish(id){
 if(step!==1)return;
 const index=chosen.indexOf(id),removed=index!==-1;
 if(removed){
  chosen.splice(index,1);pins.delete(id);
 }else chosen.push(id);
 view.arrange(chosen,t,pins);view.ripple(false);
 syncFood();markPlate(-1);showDish(id);note(id,removed);
 if(!removed)glimmer(id);
 tone(removed?329.63:notes[id%6],0,removed?.38:.61);tap();
}
const bows=[
 ['第一拜','First bow','谢谢一路上扶过我的人。','Thank you to all who helped me along the way.'],
 ['第二拜','Second bow','愿我惦念的人，岁岁平安。','May those I love be safe, year after year.'],
 ['第三拜','Third bow','也愿我能安心走自己的路。','May I walk my own path in peace.']
];
function updateRitual(){
 const verse=q('.ritual .verse');
 const phase=rite.phase,awaiting=phase==='ready',bowing=phase==='bow'||phase==='bowing';
 const planting=phase==='offer'||phase==='planting';
 root.classList.toggle('answered',finished);
 root.classList.toggle('praying',praying);
 root.classList.toggle('in-rite',step===2&&!finished);
 root.classList.toggle('receiving',awaiting);
 let action=tr('借火点香','Light incense');
 if(finished){
  verse.textContent=replyFor(moonNote);
  action=tr('再许一个愿','Make another wish');
 }else if(bowing){
  const [name,enName,words,enWords]=bows[rite.count];
  action=tr(name,enName);
  const gesture=tr('向月三拜 · 轻点香或向下划','Tap the incense or swipe down to bow');
  // In reduced motion each bow lasts only 290 ms. Keep its verse up while waiting.
  verse.textContent=phase==='bowing'||reduced?tr(words,enWords):gesture;
  bundle.setAttribute('aria-description',gesture);
 }else if(planting){
  verse.textContent=phase==='planting'&&!reduced?tr('香入炉，愿随烟起。','Let your wish rise with the smoke.'):
   tr('三拜礼成 · 轻点香炉或向上送香','Tap the burner or slide the incense up');
  action=tr('插香入炉','Place incense');
 }else{
  verse.textContent=phase==='lighting'&&!reduced?tr('借一缕烛火，照亮心愿。','Borrow a flame to light your wish.'):
   tr('轻点任一烛火，或把香移过去','Tap a flame or drag the incense to it');
 }
 if(!bowing)bundle.removeAttribute('aria-description');
 cueLine();
 prayerButton.querySelector('span').textContent=action;
 prayerButton.querySelector('svg').style.display=finished||bowing?'none':'';
 prayerButton.disabled=rite.busy;
 q('.postmark').hidden=!finished;
 censer.hidden=phase!=='offer';
 lamps.forEach(b=>b.hidden=!awaiting);
 bundle.hidden=step!==2||finished;
 bundle.disabled=rite.busy;
 const heldLabel=awaiting?tr('拖向左烛或右烛','drag to either candle'):phase==='lighting'?(rite.side<0?tr('正在向左烛取火','lighting at the left candle'):tr('正在向右烛取火','lighting at the right candle')):action;
 bundle.setAttribute('aria-label',tr('持香，','Incense, ')+heldLabel);
 bowl.setAttribute('aria-label',step===0?tr('轻点碗沿，压好心愿','Tuck your wish under the bowl'):tr('轻点水碗，请月亮吃饭','Tap the bowl to invite the Moon to dinner'));
 bowl.disabled=step===0&&paper.state!=='folded'||step===2&&!finished;
 back.hidden=praying||finished||(step===0&&paper.state!=='folded');
 back.setAttribute('aria-label',step===2?tr('回到摆供','Back to offerings'):tr('重新写心愿','Edit your wish'));
 if(finished){
  const previous=visualHeight;
  resizeApp();
  const rise=previous-visualHeight;
  if(rise>0&&!reduced){
   root.style.setProperty('--rise',rise+'px');
   root.style.setProperty('--pullback',String(previous/visualHeight));
  }
 }
}

function goStep(i){
 if(praying||finished||i===step)return;
 if(i>0&&!cleanWish()||i===2&&(!chosen.length||step!==1))return;
 cancelMovement();words.blur();step=i;markPlate(-1);
 rite.reset(step===2);hint.hidden=true;
 q('.stationery').hidden=i!==0;
 q('.write').hidden=i!==0;q('.offerings').hidden=i!==1;ritual.hidden=i!==2;
 root.classList.toggle('writing',i===0);
 root.classList.toggle('laying',i===1);
 if(i===0)unfoldPaper();
 if(i===1)note(null);
 else setMoon();
 syncFood();updateRitual();
 if(i!==1){viewX=viewY=0;glints.length=0}
 resizeApp();
 tone([440,587.33,659.25][i],0,.55);
}
function activate(side=-1){
 if(step!==2||!chosen.length||rite.busy||incenseDrag)return;
 if(finished){restart();return}
 if(!rite.begin(side))return;
 praying=true;drag=null;viewX=viewY=0;tap();
 updateRitual();
}
function tickRite(dt){
 const signal=rite.advance(dt,reduced);
 if(!signal)return;
 if(signal==='fire'){tone(784,0,.37);tone(1174.66,.12,.18)}
 if(signal==='dip'){view.ripple(false);tone([392,440,523.25][rite.count],0,.6)}
 if(signal==='ash'){view.ripple(true);tone(587.33,0,.52);tap()}
 if(signal==='settled'){
  moonNote=chooseReply(cleanWish(),category);
  praying=false;finished=true;replyAt=t;tone(392,.06,.31);tone(587.33,.6,.4);tone(784,1.12,.29);
 }
 if(!rite.busy)updateRitual();
}
function restart(){
 if(!finished)return;
 finished=false;viewX=viewY=0;replyAt=-10;glints.length=0;
 chosen.length=0;pins.clear();moonNote=null;view.arrange(chosen,-10,pins);hint.hidden=true;
 sampleWish(0);
 goStep(0);
}

lang.diet.forEach((_,id)=>{
 const b=document.createElement('button'),thumb=document.createElement('i');
 b.type='button';b.className='pick';b.hidden=true;
 thumb.className='portrait';thumb.setAttribute('aria-hidden','true');
 thumb.style.backgroundPosition=(id%6*20)+'% '+(Math.floor(id/6)*100/3)+'%';
 b.append(thumb);
 b.addEventListener('click',()=>toggleDish(id));
 q('.catalog').appendChild(b);picks.push(b);
 const spot=document.createElement('button');spot.className='dish spot';spot.type='button';
 spot.hidden=true;focal.appendChild(spot);
 onSpot(spot,()=>selectPlate(id));
 dishesButtons.push(spot);spots.push(spot);
});

back.addEventListener('click',()=>{
 if(praying||finished)return;
 if(step===0){unfoldPaper();updateRitual()}
 else goStep(step-1);
});
serve.addEventListener('click',()=>goStep(2));
prayerButton.addEventListener('click',()=>activate());
lamps.forEach((lamp,i)=>onSpot(lamp,()=>activate(i===0?-1:1)));
onSpot(bundle,()=>activate());

onSpot(censer,()=>activate());
onSpot(bowl,()=>{
 if(praying)return;
 if(step===0){putAway();return}
 view.ripple(!!chosen.length);tone(784,0,.47);tap();
 if(chosen.length)say(tr('月亮尝了一口倒影。','The Moon tastes its reflection.'));
});
q('.sound').addEventListener('click',turnSound);
