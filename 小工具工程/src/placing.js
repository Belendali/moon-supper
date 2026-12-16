// Both the shelf and the 3D dishes support drag. Tapping a dish and an empty
// point is equivalent, and a focused plate can be nudged with the arrow keys.
const ghost=q('.carried'),cue=q('.sky-line');
let carrying=null,ignoreClick=false,incenseDrag=null;
function cueLine(){
 let line='';

 if(step===1){
  if(carrying&&carrying.live&&!carrying.spin){
   const held=view.space.held;
   line=held?(held.swap>=0?'松手交换位置':'松手，轻轻放下'):'拖到桌上喜欢的位置';
  }else if(focused>=0)line='轻点桌面空处，挪动供碟';
  else if(chosen.length)line=chosen.length===diet.length?'满满一桌心意':'拖动供碟，随心摆放';
 }
 if(cue.textContent!==line)cue.textContent=line;
 cue.classList.toggle('instruction',step===1&&(focused>=0||!!chosen.length));
}
function markPlate(id){
 focused=id;
 root.classList.toggle('aiming',id>=0);
 dishesButtons.forEach((b,i)=>{
  b.classList.toggle('picked',i===id);
  b.setAttribute('aria-pressed',String(i===id));
 });
 cueLine();
}
function tablePoint(x,y,id){
 const r=stage.getBoundingClientRect();
 const h=(y-r.bottom)/artHeight+1;
 if(h<.555||h>.96||x<r.left||x>r.right)return null;
 const space=view.space;
 if(!space.items.has(id))return null;
 const u=(x-r.left)/r.width,v=(y-r.top)/r.height,normal=manualSize(space.items.size);
 let size=normal,p=view.locate(u,v,size);
 // Changing the height of the plate also changes where the pointer ray hits it.
 for(let i=0;i<3;i++){
  const fit=fitPlate(normal,space.wide,p.z);
  if(Math.abs(size-fit)<.001)break;
  size=fit;p=view.locate(u,v,size);
 }
 return p;
}
function selectPlate(id){
 if(step!==1||!chosen.includes(id)||mode)return;
 markPlate(focused===id?-1:id);showDish(id);note(id);
 tone(notes[id%6],0,.33);
}
function plant(id){
 const held=view.space.held;
 if(!held)return;
 const fresh=!chosen.includes(id);
 pins=view.space.drop();
 if(fresh)chosen.push(id);
 view.arrange(chosen,t,pins);view.ripple(false);
 syncFood();markPlate(-1);showDish(id);note(id);
 tone(notes[id%6],0,.51);tap();glimmer(id);
}
function nudge(id,dx,dz){
 const p=view.space.items.get(id);
 if(!p)return;
 view.space.preview(id,{x:p.x+dx,z:p.z+dz});
 plant(id);markPlate(id);
}
function stopCarrying(commit=false,stamp=0){
 if(!carrying)return;
 const {id,live,spin,shelf}=carrying;
 carrying=null;
 if(spin){
  catalog.classList.remove('turning');
  wheel.release(stamp,!commit);cueLine();return;
 }
 if(shelf&&wheel.pressed)wheel.release(stamp,true);
 ghost.hidden=true;root.classList.remove('moving-plate');
 if(!live)return;
 dishesButtons[id].classList.remove('holding');
 if(commit&&view.space.held)plant(id);
 else{
  view.arrange(chosen,t,pins);syncFood();markPlate(-1);describeDish(wheel.id);
 }
 cueLine();
}
function pickUp(c){
 markPlate(c.id);describeDish(c.id);
 root.classList.add('moving-plate');
 dishesButtons[c.id].classList.add('holding');
 ghost.style.backgroundPosition=picks[c.id].firstChild.style.backgroundPosition;
}
function carryMove(e){
 const c=carrying;
 if(!c||c.pointer!==e.pointerId)return;
 if(!c.live){
  const ax=Math.abs(e.clientX-c.x),ay=Math.abs(e.clientY-c.y);
  if(Math.hypot(ax,ay)<(c.shelf?8:5))return;
  c.live=true;ignoreClick=true;drag=null;moved=true;
  // Leave room for a diagonal reach from the far side of the wheel.
  c.spin=c.shelf&&(ax>ay*1.72||c.id<0);
  const capture=c.spin?catalog:c.source;
  try{capture.setPointerCapture(c.pointer)}catch(err){}
  if(c.spin){
   browse();catalog.classList.add('turning');
  }else pickUp(c);
 }
 if(c.spin&&c.id>=0&&e.clientY<c.y-70&&e.clientY<stage.getBoundingClientRect().bottom-artHeight*.045){
  // A swipe lifted clearly onto the tabletop is a placement of the original dish.
  catalog.classList.remove('turning');c.spin=false;
  wheel.position=wheel.origin;drawWheel();
  pickUp(c);
 }
 if(c.spin){
  wheel.pull((c.x-e.clientX)/Math.max(1,wheelWidth*.236),e.timeStamp);
  drawWheel();return;
 }
 const x=e.clientX-c.dx,y=e.clientY-c.dy;
 const pos=(y-stage.getBoundingClientRect().bottom)/artHeight+1;
 if(pos>=.555&&pos<=.96&&!view.space.items.has(c.id)){
  // Keep a shelf drag provisional until the pointer reaches the table.
  view.arrange([...chosen,c.id],t-.5,view.space.snapshot());
 }
 const point=tablePoint(x,y,c.id);
 if(point){
  view.space.preview(c.id,point);
  dishesButtons[c.id].hidden=false;ghost.hidden=true;
 }else{
  if(view.space.held){
   view.arrange(chosen,t,pins);
   dishesButtons[c.id].hidden=!chosen.includes(c.id);
  }
  const r=root.getBoundingClientRect();
  ghost.style.left=(e.clientX-r.left)+'px';ghost.style.top=(e.clientY-r.top)+'px';ghost.hidden=false;
 }
 cueLine();
}
function handleIncense(e){
 if(!incenseDrag||incenseDrag.id!==e.pointerId)return;
 const dx=(e.clientX-incenseDrag.x)/artWidth,dy=(e.clientY-incenseDrag.y)/artHeight;
 if(!moved&&Math.abs(dx)+Math.abs(dy)<.022)return;
 moved=true;ignoreClick=true;
 if(rite.phase==='ready'){
  const lateral=(e.clientX-stage.getBoundingClientRect().left-visualWidth*.5)/artWidth;
  rite.preview=clamp(lateral/.279,-1,1);
  incenseDrag.side=lateral<0?-1:1;
  incenseDrag.ok=Math.abs(lateral)>=.155;
 }else if(rite.phase==='bow'){
  rite.preview=clamp(dy*3.9,0,.82);
  incenseDrag.ok=dy>.066;
 }else if(rite.phase==='offer'){
  rite.preview=clamp(-dy*2.25,0,.55);
  incenseDrag.ok=dy<-.061;
 }
}
root.addEventListener('pointerdown',e=>{
 if(carrying||drag||incenseDrag)return;
 ignoreClick=false;moved=false;
 if(mode||e.button>0||!e.isPrimary)return;
 if(step===2&&!finished&&stage.contains(e.target)&&!e.target.closest('.tools')){
  if(rite.busy||!e.target.closest('.held-sticks,.incense'))return;
  incenseDrag={id:e.pointerId,x:e.clientX,y:e.clientY,side:-1,ok:false};
  try{e.target.setPointerCapture(e.pointerId)}catch(err){}
  return;
 }
 if(praying||step===0)return;
 const source=e.target.closest('.dish,.pick,.catalog');
 if(step===1&&source){
  const shelf=catalog.contains(source);
  const id=(shelf?picks:dishesButtons).indexOf(source),b=source.getBoundingClientRect();
  if(id<0&&!shelf)return;
  if(shelf)wheel.grab(e.timeStamp);
  carrying={id,shelf,source,pointer:e.pointerId,live:false,x:e.clientX,y:e.clientY,
    dx:shelf?0:e.clientX-(b.left+b.width/2),dy:shelf?0:e.clientY-(b.top+b.height/2)};
  return;
 }
 if(!stage.contains(e.target)||e.target.closest('.tools'))return;
 drag={x:e.clientX,y:e.clientY,a:viewX,b:viewY,id:e.pointerId};
},true);
root.addEventListener('click',e=>{
 if(ignoreClick&&e.detail){ignoreClick=false;e.preventDefault();e.stopImmediatePropagation()}
},true);
function slide(x,y){
 if(!drag)return;
 const dx=x-drag.x,dy=y-drag.y;
 if(!moved&&Math.abs(dx)+Math.abs(dy)<6)return;
 moved=true;
 viewX=clamp(drag.a-dx*1.56/artWidth,-1,1);
 viewY=clamp(drag.b+dy*1.40/artWidth,-.9,.9);
}
window.addEventListener('pointermove',e=>{
 if(incenseDrag){handleIncense(e);return}
 if(carrying){carryMove(e);return}
 if(!drag||e.pointerId!==drag.id)return;
 slide(e.clientX,e.clientY);
 if(moved&&stage.setPointerCapture&&e.buttons)try{stage.setPointerCapture(e.pointerId)}catch(err){}
});
window.addEventListener('pointerup',e=>{
 if(incenseDrag&&incenseDrag.id===e.pointerId){
  handleIncense(e);
  const {side,ok}=incenseDrag;
  incenseDrag=null;
  if(ok)activate(side);else rite.preview=0;
  return;
 }
 if(carrying&&carrying.pointer===e.pointerId){
  carryMove(e);stopCarrying(true,e.timeStamp);return;
 }
 if(!drag||drag.id!==e.pointerId)return;
 slide(e.clientX,e.clientY);drag=null;
});
function cancelMovement(){
 drag=null;paper.grip=null;
 if(incenseDrag){incenseDrag=null;rite.preview=0;moved=true}
 if(carrying){moved=true;stopCarrying()}
}
window.addEventListener('pointercancel',cancelMovement);
window.addEventListener('blur',cancelMovement);
stage.addEventListener('click',e=>{
 if(mode||praying||step===0||step===2&&!finished||moved||e.target.closest('button'))return;
 if(step===1&&focused>=0){
  const p=tablePoint(e.clientX,e.clientY,focused);
  if(p){view.space.preview(focused,p);plant(focused)}
  else markPlate(-1);
  return;
 }
 const side=(e.clientX-visualWidth/2)/artWidth;
 viewX=Math.abs(side)<.23?0:Math.sign(side)*.83;viewY=0;
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){
  if(mode)closeSheet();else if(incenseDrag)cancelMovement();else if(carrying||focused>=0){cancelMovement();markPlate(-1)}
  else if(document.activeElement===words)words.blur();else viewX=viewY=0;
  return;
 }
 if(mode){
  if(e.key==='Tab'){
   const buttons=all('.sheet button:not(:disabled)').filter(el=>el.offsetWidth>0);
   const edge=e.shiftKey?0:buttons.length-1;
   if(document.activeElement===buttons[edge]){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus()}
  }
  return;
 }
 if(document.activeElement===words||step===0||step===2&&!finished)return;
 if(step===1&&(e.key==='ArrowRight'||e.key==='ArrowLeft')&&
     (catalog.contains(document.activeElement)||document.activeElement===document.body)){
  e.preventDefault();turnBy(e.key==='ArrowRight'?1:-1,true);return;
 }
 const id=dishesButtons.indexOf(document.activeElement);
 if(step===1&&id>=0){
  const amount=e.shiftKey?.48:.2;
  const move={ArrowLeft:[-amount,0],ArrowRight:[amount,0],ArrowUp:[0,-amount],ArrowDown:[0,amount]}[e.key];
  if(move){e.preventDefault();nudge(id,...move);return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();toggleDish(id);return}
 }
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')viewX=clamp(viewX+(e.key==='ArrowRight'?.32:-.32),-1,1);
});
sampleWish(0);syncFood();updateRitual();
