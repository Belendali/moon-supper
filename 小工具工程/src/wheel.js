// Arc length is measured in dishes, so crossing the seam never resets the drag.
const wheelOrder=[2,3,1,0,4,5, 8,10,6,7,9,11, 14,12,15,16,13,17, 22,19,18,20,21,23];
const wrapIndex=i=>((i%wheelOrder.length)+wheelOrder.length)%wheelOrder.length;
const arcDistance=(a,b)=>wrapIndex(a-b+12)-12;
function startDish(text,kind){
 if(kind>=0)return kind*6+2;
 const preset=lang.wishes.findIndex(lines=>lines.includes(text));
 if(preset>=0)return preset*6+2;
 if(/\b(exams?|grades?|test|stud(y|ies)|school|thesis|college|university|graduate|learn|class)\b/i.test(text))return 20;
 if(/\b(family|parents?|mother|father|m[ou]m|dad|kids?|children|health\w*|safe\w*|sleep|loved ones|home|heal\w*)\b/i.test(text))return 14;
 if(/\b(love|marry|marriage|wedding|romance|partner|date|relationship|soulmate)\b/i.test(text))return 8;
 if(/\b(money|income|work|career|rent|pay|job|shop|business|wealth|debt|rich|raise|salary)\b/i.test(text))return 2;
 if(/考|读书|上岸|答辩|学|录取|成绩|分数|毕业|功课|论文/.test(text))return 20;
 if(/家人|爸爸|妈妈|爸妈|爷爷|奶奶|父母|小孩|孩子|外婆|外公|家里|全家|健康|平安|安康|身体|长寿|好梦|康复/.test(text))return 14;
 if(/婚|恋|爱|相遇|喜欢|对象|姻缘|在一起|脱单|桃花/.test(text))return 8;
 if(/财|钱|收入|工作|升职|工资|存款|还债|富有|生意|发财|暴富|赚钱/.test(text))return 2;
 return 14;
}
class OfferingWheel{
 constructor(){this.reset(14)}
 reset(index){
  this.position=this.target=this.start=wrapIndex(index);
  this.pressed=false;this.velocity=0;this.age=0;
 }
 get id(){return wheelOrder[wrapIndex(Math.round(this.position))]}
 grab(stamp){
  this.pressed=true;this.origin=this.position;this.stamp=stamp;this.velocity=0;
 }
 pull(distance,stamp){
  const next=this.origin+distance;
  const ms=Math.max(8,stamp-this.stamp);
  if(this.position!==next){
   this.velocity=.32*this.velocity+.68*Math.max(-14,Math.min(14,(next-this.position)*1000/ms));
   this.stamp=stamp;this.position=next;
  }
 }
 release(stamp,cancel=false){
  const travel=this.position-this.origin;
  const fly=cancel?0:this.velocity*Math.max(0,1-(stamp-this.stamp)/100)*.108;
  let target=Math.round(this.position+fly*Math.min(1,Math.abs(travel)*.72));
  if(!cancel&&Math.abs(travel)>.18&&target===Math.round(this.origin))target+=Math.sign(travel);
  this.seek(target);
 }
 seek(index){
  this.pressed=false;this.start=this.position;this.target=index;this.age=0;
  this.time=Math.min(.53,.228+Math.abs(index-this.position)*.073);
 }
 aim(id){
  this.seek(this.position+arcDistance(wheelOrder.indexOf(id),this.position));
  this.target=Math.round(this.target);
 }
 advance(dt,reduce){
  if(this.pressed||this.position===this.target)return false;
  this.age+=dt;
  const u=reduce?1:Math.min(1,this.age/this.time);
  this.position=this.target+(this.start-this.target)*(1-u)**3;
  if(u===1)this.reset(this.target);
  return true;
 }
}
// Only the illustrations turn. One stationary caption follows the front dish.
const catalog=q('.catalog'),wheelCaption=q('.wheel-caption'),wheel=new OfferingWheel();
let wheelWidth=0,frontDish=null,following=true,focusWheel=false;
function describeDish(id){
 explainedId=null;setMoon(lang.diet[id][1],lang.captions[id]);
}
function drawWheel(){
 if(step!==1||!wheelWidth)return;
 const id=wheel.id,dish=lang.diet[id],changed=dish!==frontDish;
 const limit=tr(2.59,1.57),angle=tr(.473,.665);
 if(changed){
  frontDish=dish;
  wheelCaption.firstElementChild.textContent=dish[0];
  wheelCaption.lastElementChild.textContent=dish[1];
 }
 for(let i=0;i<wheelOrder.length;i++){
  const n=wheelOrder[i],b=picks[n],d=arcDistance(i,wheel.position),dist=Math.abs(d);
  if(dist>=limit){if(!b.hidden)b.hidden=true;continue}
  b.hidden=false;
  const theta=d*angle,depth=1-Math.cos(theta),r=wheelWidth*tr(.529,.55);
  const focus=wheelWidth*3.2,z=-r*depth,perspective=focus/(focus-z);
  const x=r*Math.sin(theta)*perspective;
  const center=Math.max(0,1-dist);
  const size=(1-.138*Math.min(1,dist)-.08*Math.max(0,dist-1))*perspective;
  const opacity=Math.min(1,(limit-dist)/.56)*(1-.055*dist);
  b.style.zIndex=String(30-Math.round(dist*10));
  b.style.opacity=String(opacity);
  b.style.pointerEvents=dist>limit-.29?'none':'auto';
  b.style.transform='translate(-50%,-50%) translate('+Math.round(x)+'px,'+Math.round(-depth*16)+'px)';
  b.firstChild.style.transform='perspective(330px) translateY('+(6*(1-center)).toFixed(1)+'px) rotateY('+(theta*.78).toFixed(3)+'rad) scale('+size.toFixed(3)+')';
  b.tabIndex=n===id?0:-1;
 }
 if(following&&changed)describeDish(id);
 if(focusWheel&&!wheel.pressed&&wheel.target===wheel.position){
  focusWheel=false;picks[id].focus({preventScroll:true});
 }
}
function placeWheel(){
 if(step!==1)return;
 wheelWidth=catalog.clientWidth;
 drawWheel();
}
function showDish(id){
 following=false;focusWheel=false;wheel.aim(id);
}
function browse(){
 following=true;focusWheel=false;markPlate(-1);describeDish(wheel.id);
}
function turnBy(n,focus=false){
 if(step!==1||carrying)return;
 browse();focusWheel=focus;
 wheel.seek(Math.round(wheel.target)+n);
}
function moveWheel(dt){
 if(step===1&&wheel.advance(dt,reduced))drawWheel();
}
q('.previous-food').addEventListener('click',()=>turnBy(-1));
q('.next-food').addEventListener('click',()=>turnBy(1));
let rolling=0,rolledAt=-1000;
catalog.addEventListener('wheel',e=>{
 if(step!==1||carrying||e.ctrlKey)return;
 const raw=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(!raw)return;
 e.preventDefault();
 if(e.timeStamp-rolledAt>155||Math.sign(raw)!==Math.sign(rolling))rolling=0;
 rolledAt=e.timeStamp;
 rolling+=e.deltaMode?Math.sign(raw)*78:raw;
 if(Math.abs(rolling)>=58){turnBy(Math.sign(rolling));rolling=0}
},{passive:false});
