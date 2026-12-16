// A veil of light, tied to the projected moon, water and serving dishes.
const lightLayer=q('.moonlight'),light=lightLayer.getContext('2d'),glints=[];
const TAU_LIGHT=Math.PI*2;
let glowDpr=1,lastGlow=-1;
function fitGlow(){
 glowDpr=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1100000/(visualWidth*visualHeight)));
 lightLayer.width=Math.floor(visualWidth*glowDpr);lightLayer.height=Math.floor(visualHeight*glowDpr);
 lastGlow=-1;
}
function glimmer(id){
 if(reduced)return;
 const pair=pairing(id,view.space.items);
 glints.push({id,start:t,pair});
 if(pair)tone(987.77,.19,.23);
 if(glints.length>3)glints.shift();
}
function sparkle(x,y,r,alpha){
 if(alpha<.02)return;
 light.globalAlpha=alpha;light.fillStyle='#fffbdd';
 light.beginPath();light.moveTo(x,y-r*1.32);
 light.quadraticCurveTo(x+r*.13,y-r*.1,x+r,y);
 light.quadraticCurveTo(x+r*.15,y+r*.12,x,y+r*1.32);
 light.quadraticCurveTo(x-r*.15,y+r*.12,x-r,y);
 light.quadraticCurveTo(x-r*.15,y-r*.1,x,y-r*1.32);
 light.fill();
}
function cassia(x,y,size,angle,opacity,peach){
 if(opacity<.02)return;
 light.save();light.translate(x,y);light.rotate(angle);light.scale(size,size*(.72+.28*Math.cos(angle)));
 light.globalAlpha=opacity;
 const petal=peach?'#ffe2d4':'#fff4c0';
 for(let i=0;i<4;i++){
  light.rotate(Math.PI*.5);
  light.beginPath();light.moveTo(0,0);
  light.bezierCurveTo(-.96,-1.23,.85,-1.44,0,0);
  light.fillStyle=i%2?'#fffbe6':petal;light.fill();
 }
 light.fillStyle='#ffbc58';light.beginPath();light.arc(0,0,.21,0,TAU_LIGHT);light.fill();
 light.restore();
}
function lightFrame(points){
 if(!light||!artHeight||reduced&&lastGlow===t)return;
 if(t-lastGlow<(tier===2?.067:.037)&&lastGlow>=0&&!carrying)return;
 lastGlow=t;
 const w=visualWidth,h=visualHeight,H=artHeight,W=artWidth,zero=h-H;
 const X=i=>w*.5+(points[i]-50)*W*.01,Y=i=>zero+points[i]*H*.01;
 const mx=X(0),my=Y(1),a=reduced?0:t,s=Math.max(.72,Math.min(1.45,H/625));
 const after=finished?(reduced?1:clamp((t-replyAt-.14)*.56,0,1)):0;
 const motion=rite.frame(reduced);
 const warm=after+motion.heat*(1-after);
 light.setTransform(glowDpr,0,0,glowDpr,0,0);
 light.clearRect(0,0,w,h);
 light.globalCompositeOperation='source-over';light.globalAlpha=1;
 // The gold arcs and their stars travel with the moon, even in the 2D view.
 const {moonAngle,moonPulse}=motion;
 const radius=H*(.138+warm*.005+.0018*Math.sin(a*.85)+.003*moonPulse);
 if(moonPulse>.001){
  const halo=light.createRadialGradient(mx,my,0,mx,my,radius*1.36);
  halo.addColorStop(0,'rgba(255,252,220,.20)');
  halo.addColorStop(.62,'rgba(255,244,201,.34)');
  halo.addColorStop(.73,'rgba(255,235,160,.48)');
  halo.addColorStop(1,'rgba(255,229,167,0)');
  light.globalAlpha=moonPulse;light.fillStyle=halo;
  light.fillRect(mx-1.36*radius,my-1.36*radius,2.72*radius,2.72*radius);
 }
 light.lineWidth=(.72+.54*moonPulse)*s;
 light.strokeStyle='#fff7c7';light.globalAlpha=.58+moonPulse*.39;
 for(const side of [0,Math.PI]){
  const start=side+moonAngle;
  light.beginPath();light.arc(mx,my,radius,start-.98,start+1.03);light.stroke();
 }
 for(const side of [0,Math.PI]){
  const alpha=.56+.25*Math.cos(a*1.7);
  const angle=side+moonAngle+(.35-.28*motion.raise)*Math.sin(a*.37);
  sparkle(mx+radius*Math.cos(angle),my+radius*Math.sin(angle),(5.1+3*moonPulse)*s,Math.min(1,alpha+.15+.48*moonPulse));
 }
 for(let i=0;i<Math.min(100,Math.ceil(36*w/H)+14);i++){
  const x=w*((i*.618034+.017)%1);
  const y=zero+H*(.045+((i*.3217+.326)%1)*.51+Math.sin(a*.26+i*2.14)*.008);
  if(Math.hypot(x-mx,y-my)<radius*1.08||Math.abs(x-w*.5)<W*.315&&y>zero+.3*H)continue;
  const o=.19+.46*Math.pow(.5+.5*Math.sin(i*3.7+a*(.69+(i%3)*.26)),2);
  if(i%5===1)sparkle(x,y,s*(1.9+i%4),o+.21);
  else{
   light.fillStyle='#fff8d9';light.globalAlpha=o;
   light.beginPath();light.arc(x,y,s*(.72+.38*(i%3)),0,TAU_LIGHT);light.fill();
  }
 }
 // A few osmanthus flowers cross the edge of the frame at different depths.
 for(let i=0;i<(tier===0?10:6);i++){
  const n=(.146*i+.041+a*(.017+.005*(i%4)))%1;
  const side=i%2===0?-1:1;
  const offset=Math.min(w*.438,W*(.362+.19*((i*.811)%1)+.044*Math.sin(7*n+i)));
  const x=w*.5+side*offset+Math.sin(n*11+i)*.027*W,y=zero+(.09+n*.615)*H;
  if(y>zero+.565*H&&Math.abs(x-w*.5)<W*.46)continue;
  cassia(x,y,(2.5+2*(i%3))*s,2*i+n*6.7,.73*Math.sin(Math.PI*n),i%3===1);
 }
 for(let j=glints.length-1;j>=0;j--){
  const {id,start,pair}=glints[j],p=(t-start)/(pair?2.95:1.36);
  if(p>=1||!chosen.includes(id)){glints.splice(j,1);continue}
  const x=X(6+2*id),y=Y(7+2*id),r=points[54+id]*.005*W;
  if(pair&&chosen.includes(pair.a)&&chosen.includes(pair.b)){
   const other=id===pair.a?pair.b:pair.a,xx=X(6+2*other),yy=Y(7+2*other);
   const alpha=Math.sin(p*Math.PI);
   light.globalAlpha=alpha*.89;
   light.lineWidth=1.25*s;light.strokeStyle='#ffe59e';
   light.beginPath();light.moveTo(x,y-.19*r);
   light.quadraticCurveTo((x+xx)/2,(y+yy)/2-1.68*r,xx,yy-.19*r);light.stroke();
   for(let n=1;n<8;n++){
    const q=n/8;
    const ax=x*(1-q)+xx*q,ay=y*(1-q)+yy*q-r*(.19+2.98*q*(1-q));
    if(n===4)cassia(ax,ay,s*9,p*3,.98*alpha,false);
    else sparkle(ax,ay,2.5*s,alpha);
   }
  }
  for(let i=0;i<9;i++){
   const ang=TAU_LIGHT*i/9+.6*p;
   sparkle(x+r*Math.cos(ang)*(1+p*.38),y+r*Math.sin(ang)*.62-p*p*r*.95,s*(1.55+i%4),.93*Math.sin(Math.PI*p));
  }
 }
 if(motion.flare>0&&!reduced){
  const j=motion.side===-1?78:80,fx=X(j),fy=Y(j),r=s*(10+37*Math.max(0,rite.elapsed-.33)*3);
  for(let i=0;i<10;i++){
   const a=i*TAU_LIGHT/10;
   sparkle(fx+r*Math.cos(a),fy+r*Math.sin(a)-r*.44,(i%3+1.2)*s,motion.flare*.92);
  }
 }
 // Threads of reflected light leave the gifts, circle the altar and meet the moon.
 if(!reduced&&(praying||finished)){
  const alpha=finished?1-clamp((t-replyAt-2.1)/1.8,0,1):motion.heat*(.24+.49*motion.bow+.55*motion.plant);
  const count=tier===0?44:22;
  for(let i=0;i<count&&alpha>.01;i++){
   const id=chosen[i%chosen.length],side=i%2===1?1:-1;
   const phase=(a*(.17+.04*(i%3))+i*.647)%1;
   const u=phase*phase*(3-2*phase),bend=Math.sin(phase*Math.PI);
   const startX=X(6+2*id),startY=Y(7+2*id);
   const endX=mx+side*radius*(1.+.16*Math.sin(7*i)),endY=my+radius*.18;
   const ox=(startX*(1-u)+endX*u);
   const edge=w*.5+side*W*(.34+.056*Math.sin(9*phase+i));
   const x=ox*(1-bend)+edge*bend,y=startY+(endY-startY)*u;
   if(i%5===1)cassia(x,y,s*(3+i%4),phase*5+2*i,alpha*bend,i%2===1);
   else sparkle(x,y,s*(1.4+i%4),alpha*bend);
  }
 }
 light.globalAlpha=1;
}
