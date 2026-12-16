// A wish can be edited directly on the unfolded sheet.
const letter=q('.letter'),page=q('.red-sheet'),packet=q('.packet'),leaves=q('.leaves'),hinge=q('.hinge');
const paperLine=q('.paper-message'),speakButton=q('.dictate'),letterHandle=q('.carry-letter');
const paper={state:'open',size:0,y:0,dx:0,dy:0,progress:0,part:-1,grip:null,lift:0,slide:-1};
const paperIntro='轻点纸上的字，写下自己的心愿';
const makePage=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Two tone-on-tone corner frets. Use the same printed sheet for the fold animation.
function printCorners(c){
 function fret(){
  c.beginPath();
  c.moveTo(0,158);c.lineTo(0,0);c.lineTo(158,0);
  c.moveTo(110,49);c.lineTo(86,49);c.lineTo(86,73);c.lineTo(134,73);
  c.lineTo(134,25);c.lineTo(25,25);c.lineTo(25,134);c.lineTo(73,134);
  c.lineTo(73,86);c.lineTo(49,86);c.lineTo(49,110);
  c.stroke();
  for(const [x,y] of [[0,181],[181,0]]){
   c.beginPath();c.moveTo(x,y-9);c.lineTo(x+9,y);c.lineTo(x,y+9);c.lineTo(x-9,y);c.closePath();c.fill();
  }
 }
 c.save();
 c.lineWidth=5.4;c.lineCap='square';
 for(const side of [1,-1]){
  c.save();
  if(side<0){c.translate(page.width,page.height);c.rotate(Math.PI)}
  c.translate(54,54);
  c.strokeStyle=c.fillStyle='rgba(150,38,42,.42)';fret();
  c.restore();
 }
 c.restore();
}
// Keep a little tooth in the paper and in the printed corners.
function tintPaper(){
 const c=page.getContext('2d'),side=page.width;
 c.fillStyle=paperRed;c.fillRect(0,0,side,side);printCorners(c);
 const pixels=c.getImageData(0,0,side,side),data=pixels.data;
 let seed=133;
 for(let i=0;i<data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const n=((seed>>>24)-127)*.108;
  data[i]+=n;data[i+1]+=n;data[i+2]+=n;
 }
 c.putImageData(pixels,0,0);
}

// Text is editable in place, including when a phone keyboard supplies dictation.
let recognition=null,voiceTimer=0,canDictate=false,voiceText='',inkSize=0,inkWidth=.75;
const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Recognizer&&Recognizer.prototype&&typeof Recognizer.available==='function'&&'processLocally' in Recognizer.prototype){
 try{
  Recognizer.available({langs:['zh-CN'],processLocally:true}).then(status=>{canDictate=status==='available'}).catch(()=>{});
 }catch(err){}
}
function stopSpeaking(message){
 const s=recognition;
 recognition=null;clearTimeout(voiceTimer);
 if(s){
  try{s.abort()}catch(err){}
  syncText();
 }
 speakButton.classList.remove('listening');speakButton.lastElementChild.textContent='说一句';
 speakButton.setAttribute('aria-label','说一句心愿');
 if(paper.state==='open')paperLine.textContent=message||paperIntro;
}
function useKeyboard(){
 words.focus();words.select();
 paperLine.textContent='可用键盘上的麦克风听写，也可以打字';
}
function speakWish(){
 if(paper.state!=='open'||mode)return;
 if(recognition){stopSpeaking();return}
 if(!canDictate){useKeyboard();return}
 words.blur();
 const initial=words.value,initialKind=category;
 try{
  const s=new Recognizer();s.processLocally=true;
  if(!s.processLocally){useKeyboard();return}
  recognition=s;voiceText='';s.lang='zh-CN';s.interimResults=true;s.continuous=false;
  const failed=()=>{
   if(s!==recognition)return;
   words.value=initial;category=initialKind;syncText();
   stopSpeaking('这次没听清，试试键盘听写或打字');
  };
  s.onresult=e=>{
   if(s!==recognition)return;
   let transcript='';
   for(let i=0;i<e.results.length;i++)transcript+=e.results[i][0].transcript;
   if(!transcript.trim())return;
   voiceText=transcript.trim().replace(/[\r\n]/g,'').slice(0,24);words.value=voiceText;category=-1;syncText();
   if(e.results[e.results.length-1].isFinal)stopSpeaking('心愿已写好，轻点文字可以修改');
  };
  s.onend=()=>{if(s===recognition)voiceText?stopSpeaking():failed()};
  s.onerror=s.onnomatch=failed;
  s.start();voiceTimer=setTimeout(()=>{if(s===recognition)voiceText?stopSpeaking():failed()},15000);
  speakButton.classList.add('listening');speakButton.lastElementChild.textContent='说好了';
  speakButton.setAttribute('aria-label','停止听写');
  paperLine.textContent='月亮在听，慢慢说就好。';
 }catch(err){stopSpeaking();useKeyboard()}
}
function fitWriting(){
 const size=paper.size;if(size<=0||step!==0||letter.hidden)return;
 const parts=words.value.split('\n').map(line=>Array.from(line).length);
 const n=parts[0];
 // Keep the actual input at 16 px or larger for iOS. Scale its whole line
 // box if a compact screen needs smaller lettering.
 const rows=parts.length>1?parts.length:Math.max(1,Math.ceil(n/10));
 const columns=parts.length>1?Math.max(...parts):Math.max(1,Math.ceil(n/rows));
 inkSize=Math.min(38,size*(rows===1?.115:rows===2?.088:.083),size*.702/columns);
 // Narrow the line for longer wishes so the last character never sits alone.
 inkWidth=rows===1?.76:Math.min(.76,(columns+.35)*1.06*inkSize/size);
 for(let i=0;i<5;i++){
  const font=Math.max(16,inkSize),scale=inkSize/font;
  words.style.fontSize=font+'px';
  words.style.width=(inkWidth*100/scale)+'%';
  words.style.transform='scale('+scale+')';
  words.style.height='1px';
  const height=words.scrollHeight;
  words.style.height=(height+1)+'px';
  if(height<=font*1.4*rows+1)break;
  if(i<4)inkSize*=.944;
 }
 words.scrollTop=0;
}
function placePage(height,typing){
 const width=stage.clientWidth;
 const available=height-(parseFloat(getComputedStyle(root).getPropertyValue('--bt'))||0);
 const tight=typing||height<490;
 const size=Math.floor(Math.min(width*.666,Math.max(322,artHeight*.376),tight?Math.max(144,(available-85)*.90):artHeight*.436));
 paper.y=tight?Math.round((available-81)*.5):Math.round(visualHeight-artHeight*.703+size*.5);
 paper.size=size;
 root.style.setProperty('--paper',size+'px');
 root.style.setProperty('--paper-y',paper.y+'px');
 if(step===0)showInk();
 fitWriting();
}
function inkSnapshot(){
 // When a preset is folded early, the complete sentence still goes into the bowl.
 if(!letter.classList.contains('penned'))writeInk(false);
 inkTo(Infinity);
 const front=makePage(page.width,page.height),c=front.getContext('2d');
 c.drawImage(page,0,0);
 c.drawImage(brushLayer,0,(page.height-brushLayer.height)/2);
 return front;
}
const bed=q('.bed'),recto=q('.recto'),verso=q('.verso');
let signedFace=null;
function copyLeaf(dst,src,x,y,w,h){
 dst.width=w;dst.height=h;
 dst.getContext('2d').drawImage(src,x,y,w,h,0,0,w,h);
}
function foldAt(f){
 const phase=f<.5?0:1,angle=incenseEase(f*2-phase)*180;
 if(paper.part!==phase){
  paper.part=phase;
  leaves.classList.toggle('across',phase===1);
  if(phase===0){
   copyLeaf(bed,signedFace,480,0,480,960);
   copyLeaf(recto,signedFace,0,0,480,960);
   copyLeaf(verso,page,240,0,480,960);
  }else{
   copyLeaf(bed,page,240,480,480,480);
   copyLeaf(recto,page,240,0,480,480);
   copyLeaf(verso,page,0,0,480,480);
   paperLine.textContent='再一折，寄给月亮。';tone(659.25,0,.24);
  }
 }
 const press=incenseEase((f-.74)/.26);
 const x=phase?-25:-angle*25/180, y=phase?-angle*25/180:0;
 const shade=.21*Math.sin(angle*Math.PI/180);
 bed.style.filter='brightness('+(1-shade)+')';
 hinge.style.transform=phase?'rotateX('+(-angle)+'deg)':'rotateY('+angle+'deg)';
 leaves.style.transform='translate('+x+'%,'+y+'%)';
 packet.style.transform='rotate('+(press*45)+'deg) scale('+(1-press*.32)+')';
}
function beginFold(){
 if(paper.state!=='open'||!cleanWish()||mode)return;
 stopSpeaking();words.blur();
 if(brushRun&&brushRun.custom&&!brushRun.fold){
  brushRun.fold=true;
  paperLine.textContent='让墨迹慢慢落定。';
  return;
 }
 if(brushRun)brushRun.fold=false;
 signedFace=inkSnapshot();
 q('.again').hidden=speakButton.hidden=true;
 paper.state='folding';paper.progress=0;paper.part=-1;
 foldAt(0);letter.hidden=true;packet.hidden=false;
 next.disabled=true;next.hidden=true;
 paperLine.textContent='一折，收好心意。';tone(523.25,0,.32);tap();
}
function unfoldPaper(){
 stopSpeaking();
 Object.assign(paper,{state:'open',dx:0,dy:0,lift:0,slide:-1,grip:null,progress:0,part:-1});
 root.classList.remove('folded','tucking');
 plateFocus(false);
 letter.hidden=false;packet.hidden=true;letterHandle.hidden=true;
 q('.again').hidden=speakButton.hidden=false;
 next.hidden=false;next.querySelector('span').textContent='折好心愿';
 paperLine.textContent=paperIntro;
 syncText();
}
function plateFocus(on){bowl.classList.toggle('target',on)}
function putAway(){
 if(paper.state!=='folded'||mode)return;
 paper.state='placing';paper.progress=0;paper.grip=null;
 paperLine.textContent='让这一碗月光，替你收好。';
 root.classList.add('tucking');
 plateFocus(false);letterHandle.hidden=true;back.hidden=true;next.hidden=true;bowl.disabled=true;
 tap();tone(523.25,0,.31);
}
function movePacket(dx,dy,tilt,scale){
 packet.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotateX('+tilt+'deg) rotateZ(45deg) scale('+scale+')';
}
function turnPaper(dt){
 if(step!==0)return;
 const state=paper.state;
 if(state==='open')return;
 if(state==='folded'){
  if(!paper.grip){
   const damp=Math.exp(-dt*18);paper.dx*=damp;paper.dy*=damp;
   const pull=incenseEase(paper.dy/(artHeight*.34));
   movePacket(paper.dx,paper.dy+(reduced?0:Math.sin(t*2)*3),20*pull,.68-.24*pull);
  }
  return;
 }
 const duration=state==='folding'?1.53:1.36;
 const f=paper.progress=Math.min(1,paper.progress+dt/(reduced?.14:duration));
 if(state==='folding'){
  foldAt(f);
  if(f>=1){
   signedFace=null;paper.state='folded';letterHandle.hidden=false;
   root.classList.add('folded');plateFocus(true);updateRitual();
   paperLine.textContent='把红纸拖向水碗，或轻点碗沿';
   next.hidden=false;next.disabled=false;next.querySelector('span').textContent='压在碗底';
   tone(784,0,.33);tap();
  }
  return;
 }
 if(state!=='placing')return;
 const flight=incenseEase(f/.58),pull=incenseEase(paper.dy/(artHeight*.34));
 paper.lift=incenseEase((f-.19)/.33)*(1-incenseEase((f-.74)/.26));
 const dy=visualHeight-artHeight*.082-paper.y;
 movePacket(paper.dx*(1-flight),paper.dy*(1-flight)+dy*flight,20*pull*(1-flight)+60*flight,(.68-.24*pull)*(1-flight)+artWidth*.34/paper.size*flight);
 if(f>=.58){
  packet.hidden=true;paper.slide=incenseEase((f-.58)/.22);
 }
 if(f>=1){
  paper.state='tucked';paper.lift=0;paper.slide=1;
  root.classList.remove('folded','tucking');
  view.ripple(false);wheel.reset(startDish(cleanWish(),category));following=true;frontDish=-1;goStep(1);tap();
 }
}
letterHandle.addEventListener('pointerdown',e=>{
 if(paper.state!=='folded'||!e.isPrimary||e.button!==0)return;
 paper.grip={id:e.pointerId,x:e.clientX,y:e.clientY};
 try{letterHandle.setPointerCapture(e.pointerId)}catch(err){}
});
function pullPaper(e){
 const grip=paper.grip;
 if(!grip||grip.id!==e.pointerId)return;
 paper.dx=clamp(e.clientX-grip.x,-visualWidth*.38,visualWidth*.38);
 paper.dy=clamp(e.clientY-grip.y,-paper.size*.42,artHeight*.43);
 if(Math.hypot(paper.dx,paper.dy)>6)grip.moving=true;
 const u=incenseEase(paper.dy/(artHeight*.34));
 movePacket(paper.dx,paper.dy,20*u,.68-.24*u);
}
letterHandle.addEventListener('pointermove',pullPaper);
letterHandle.addEventListener('pointerup',e=>{
 if(!paper.grip||paper.grip.id!==e.pointerId)return;
 pullPaper(e);
 const moved=paper.grip.moving;paper.grip=null;
 if(moved)ignoreClick=true;
 if(moved&&paper.dy>artHeight*.167&&Math.abs(paper.dx)<artWidth*.34)putAway();
});
letterHandle.addEventListener('click',putAway);
for(const button of [next,speakButton,q('.again')])button.addEventListener('pointerdown',e=>{
 if(document.activeElement===words&&e.isPrimary)e.preventDefault();
});
next.addEventListener('click',()=>paper.state==='folded'?putAway():beginFold());
q('.again').addEventListener('click',()=>{words.blur();sampleWish(sample+1);tone(notes[category],0,.42)});
speakButton.addEventListener('click',speakWish);
words.addEventListener('input',()=>{
 stopSpeaking();category=-1;
 if(/[\r\n]/.test(words.value))words.value=words.value.replace(/[\r\n]/g,'');
 syncText();
});
words.addEventListener('blur',()=>{if(paper.state==='open'&&!step)writeInk(category<0)});
words.addEventListener('focus',()=>{
 stopSpeaking();leaveInk();
 if(category>=0){words.select();requestAnimationFrame(()=>{if(document.activeElement===words&&category>=0)words.select()})}
});
words.addEventListener('keydown',e=>{
 if(!e.isComposing&&e.keyCode!==229&&e.key==='Enter'){e.preventDefault();words.blur()}
});
letter.addEventListener('click',e=>{if(!e.target.closest('button,textarea')){words.focus();if(category>=0)words.select()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeaking()});
tintPaper();
