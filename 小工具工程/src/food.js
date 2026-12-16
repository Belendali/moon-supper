function blossom(p,x,y,z,r,color,n=5){
 const b=group(p,x,y,z);let leaf;
 for(let i=0;i<n;i++){
  let a=TAU*i/n;
  leaf=ball(b,.57*r*cos(a),0,.57*r*sin(a),r*.3,r*.12,r*.48,color);
  leaf.rotation.order='YXZ';leaf.rotation.y=PI/2-a;leaf.rotation.x=-.27;
 }
 ball(b,0,r*.085,0,r*.23,r*.22,r*.23,'#ffd03f');return b;
}
function leaf(p,x,y,z,d,s=1,col='#4cb441'){
 const g=group(p,x,y,z);g.scale.set(s*d,s,s);
 let l=ball(g,.23,.08,0,.29,.055,.129,col);
 l.rotation.set(.76,0,.36);
 l=rod(g,[0,.07,.04],[.438,.221,.035],.006,'#bbd849');return g;
}
function sweetPeach(p,x,y,z,r,spin){
 const g=new T.SphereGeometry(1,[28,23,15,10][density],[17,14,10,7][density]),v=g.attributes.position;
 for(let i=0;i<v.count;i++){
  const y=v.getY(i),x=v.getX(i),z=v.getZ(i);
  const swell=1.-.24*y-.15*ease((y-.3)/.67);
  const groove=.111*exp(-pow((x-.065*sin(y*2.8))*9,2))*max(0,z);
  v.setXYZ(i,x*swell,y*.97+.247*pow(max(0,y),11),z*swell-groove);
 }
 g.computeVertexNormals();let m=mesh(p,g,coat('#ff688e',2),x,y,z);m.scale.setScalar(r);m.rotation.y=spin;m.rotation.z=-spin*.39;
}
function pastry(p,x,y,z,r,c,h=.239,flowers=true){
 const g=group(p,x,y,z);
 plate(g,[[.001,0],[r*.826,0],[r*.969,.018],[r,.056],[r,h-.04],[r*.942,h-.009],[r*.875,h],[.001,h]],c,0,114,(a,rad)=>[1+.061*cos(a*13),0]);
 hoop(g,0,h,0,r*.745,.008,'#ffe7a2');
 if(flowers){
  for(let j=0;j<(density>=3?1:density===2?2:4);j++)blossom(g,cos(j*2.4)*(.064+.009*j),h+.018,sin(j*2.4)*(.082+.012*j),.055,j%2?'#ffb319':'#ffe785',4);
 }else blossom(g,0,h+.009,0,r*.68,'#f9bfa0',6);
}
function citrus(p,x,y,z,r,type=0){
 const g=group(p,x,y,z);g.scale.setScalar(r);
 ball(g,0,0,0,1,type===2?.729:type===1?1:.924,1,['#ff8b0c','#f13345','#ff611d'][type]);
 const t=type===2?.665:type===1?.947:.888;
 rod(g,[0,t-.15,0],[.127,t+.234,0],.051,'#62492a',0,.078);
 if(type===2){for(let i=0;i<4;i++)leaf(g,0,t+.05,0,1,1.33,'#6e8924').rotation.set(.21,i*1.57+.4,-.62)}
 else leaf(g,.1,t+.164,0,-Math.sign(x||1),2.16).rotation.z=(x>0?1:-1)*.15;
}
function cakeStack(p,id){
 const c=id===9?'#e04370':'#ffbb2f';
 pastry(p,-.25,-.009,.05,.297,c,.25,id===18);
 pastry(p,.276,0,.089,.292,c,.25,id===18);
 pastry(p,-.032,.248,.074,.284,c,.238,id===18);
 if(id===18)citrus(p,.36,.315,-.259,.246);
 else{for(let i=0;i<3;i++)ball(p,-.38+i*.11,.34,-.215,.104,.086,.075,'#ae1435')}
}
function dishes(p,id){
 if(id===12){
  sweetPeach(p,-.224,.306,-.16,.36,-.22);sweetPeach(p,.177,.322,.138,.344,.39);
  leaf(p,-.189,.088,.166,-1,.95);leaf(p,.185,.098,.364,-1,.773,'#64b643');leaf(p,.294,.145,.03,1,.836);
 }else if(id===18||id===9)cakeStack(p,id);
 else if(id===1||id===15||id===16){
  const k=id===1?0:id===15?1:2;
  citrus(p,-.25,.304,-.117,.344,k);citrus(p,.237,.292,.147,.346,k);
 }else if(id===0){
  for(let i=0;i<2;i++){
   const g=group(p,i?.16:-.144,.056+i*.06,i?.199:-.236);
   g.rotation.y=i?.21:-.25;
   const m=ball(g,0,.135,0,.462,.147,.242,'#eda410',1);
   ball(g,0,.22,0,.23,.169,.185,'#ffb40a');
   const pts=[];for(let j=0;j<46;j++){let a=TAU*j/46;pts.push([.391*cos(a),.185+.185*cos(a)**4,.202*sin(a)])}
   path3(g,pts,.038,'#ffdb48',0,true);
   for(const d of [-1,1]){let wing=ball(g,d*.315,.219,0,.116,.177,.168,'#ffc128');wing.rotation.z=-d*.46}
  }
 }else if(id===2){
  let g=group(p,-.14,.153,0);g.rotation.z=-.69;
  ball(g,0,.34,0,.343,.499,.348,'#a5ce48');
  const leaves=density>=3?6:10;
  for(let j=0;j<leaves;j++){
   let a=j*TAU/leaves,h=group(g,.206*cos(a),.069,.206*sin(a));h.rotation.y=-a;
   let l=ball(h,.056,.225,0,.09,.32,.151,'#faf9d7');l.rotation.z=-.28;
   l=ball(h,.124,.485,0,.122,.223,.19,j%2?'#5ab73e':'#94d13d');l.rotation.z=-.38;
   rod(h,[.126,.334,0],[.228,.61,0],.011,'#e1eb9c',0,.028);
  }
 }else if(id===3){
  ball(p,0,.219,0,.458,.228,.215,'#f94d17');
  for(const s of [-1,1]){let l=ball(p,.48,.202+s*.096,0,.144,.086,.062,'#ff7b32');l.rotation.z=s*.63}
  ball(p,-.263,.277,.174,.051,.051,.036,'#471c41');
  for(let k=0;k<2;k++)for(let j=0;j<4;j++){
   let a=mesh(p,new T.TorusGeometry(.055,.006,3,density>=3?5:9,PI),coat('#ffbc6c'),-.165+j*.105+k*.048,.184+k*.091,.209-.074*abs(j-1.7)/2);
   a.rotation.z=-PI/2;
  }
  leaf(p,-.046,.088,-.169,-1);
 }else if(id===4||id===7||id===8){
  for(let i=0;i<(id===7?2:1);i++){
   let b=group(p,id===7?(i-.5)*.495:0,.092+i*.17,i*-.131);
   if(id===7)b.scale.setScalar(.68);
   b.rotation.x=id===8?.553:.273;
   const petalCount=id===8?6:density>=3?5:density===2?7:9;
   for(let j=0;j<(id===8?1:density>=3?2:3);j++)for(let k=0;k<petalCount;k++){
    let a=k*TAU/petalCount+j*.337,r=.301-j*.053;
    const m=ball(b,r*cos(a),.122+j*.052,r*sin(a),.145-j*.016,.079,.29-j*.026,id===4?['#fc3079','#fa5691','#fd98ad','#f61a69'][j]:id===7?(j%2?'#fd94be':'#f84986'):'#fff8d8');
    m.rotation.order='YXZ';m.rotation.y=PI/2-a;m.rotation.x=-.36-j*.249;
   }
   ball(b,0,.245,0,.107,.1,.107,'#ffd320');
   if(id===8)for(let j=0;j<5;j++){
    let v=[.129*cos(j*1.31),.44+.075*cos(j*4),.129*sin(j*1.31)];
    rod(b,[0,.12,0],v,.009,'#af9e2b');ball(b,...v,.018,.044,.024,'#db8027')
   }
  }
  leaf(p,-.157,.016,.056,-1,.97);leaf(p,.183,.046,-.18,1);
 }else if(id===5||id===17||id===11||id===13){
  plate(p,[[0,0],[.24,.007],[.318,.086],[.439,.198],[.495,.362],[.491,.379],[.443,.36],[.377,.14],[.001,.119]],id===11?'#de3442':id===17?'#87cba4':'#64a6de');
  hoop(p,0,.36,0,.484,.017,'#ffebd4');
  ball(p,0,.286,0,.464,.079,.46,id===17?'#ffca4a':'#fcf6d7');
  const grains=[59,45,25,15][density];
  if(id===5||id===17)for(let k=0;k<grains;k++){
   const r=.429*sqrt(k/grains);
   ball(p,cos(k*2.4)*r,(id===5?.52-.81*r*r:.344)+.015*cos(k*1.18),sin(k*2.4)*r,.049,.04,.077,id===5?'#fff7de':'#ffe177').rotation.y=k*7.12;
  }
  if(id===11)for(let j=0;j<3;j++)ball(p,.217*cos(j*2.1),.362,.187*sin(j*2.1),.179,.177,.179,j===1?'#ff83a2':'#fff7dc');
  if(id===13){
   for(let i=0;i<2;i++)rod(p,[-.399,.854,i*.097],[.658,.956,i*.097],.022,'#cf3235',0,.013);
   for(let j=0;j<9;j+=density>=3?2:1){
    let x=-.177+.035*j;
    path3(p,[[x,.329,.19],[x+.043*cos(j),.548,.189],[x,.85,.152],[x,.9,.075],[x,.854,-.049],[x+.089*.1,.299,-.06]],.019,'#f9e2a5')
   }
  }
 }else if(id===6){
  plate(p,[[0,.001],[.189,.003],[.274,.099],[.29,.28],[.203,.4],[.106,.465],[.11,.522],[.077,.522]],'#62c9a3');
  for(let i=-1;i<2;i++){
   let a=[.414*i,.923+.164*cos(i*4),.025*i];rod(p,[0,.417,0],a,.015,'#733735');
   for(let j=0;j<(density>=3?2:3);j++){let f=blossom(p,a[0]*(1.-.224*j)+.068*sin(j*6.86+i),a[1]-.089*j,.08+.07*cos(j*1.67),.101+j*.023,j%2?'#ff6b99':'#ffacc0');f.rotation.x=.84+j*.35}
  }
 }else if(id===10){
  for(const s of [-1,1]){
   let a=group(p,.113*s,.209,.169*s);a.rotation.z=.36*s;
   ball(a,0,0,0,.276,.158,.161,s<0?'#fa1a34':'#ec5898');
   for(const i of [-1,1])rod(a,[.22*i,0,0],[.414*i,0,0],.136,s<0?'#ff4e4e':'#f67cb1',0,.036);
   hoop(a,0,0,0,.162,.024,'#ffcc62',1).rotation.z=PI/2;
  }
 }else if(id===14){
  for(let i=0;i<7;i++){
   let x=(i-3)*.15;
   path3(p,[[.13,.58,-.05],[.243*x+.07,.455,0],[x*.79,.339,.046],[x,.134+.07*cos(i*1.66),.129],[x+.03,.164+.07*cos(i*1.66),.25]],.081,'#ffcf14');
  }leaf(p,.087,.557,.058,-1);
 }else if(id===19){
  const a=group(p,-.151,.069,0);a.rotation.z=-.515;
  for(let j=-2;j<=2;j++){
   rod(a,[.094*j,0,0],[.089*j,.34,0],.047,'#f4f1db',0,.066);
   rod(a,[.09*j,.31,0],[.166*j,.886+.103*sin(j*3.71),0],.028,'#55c761',0,.054);
  }
  hoop(a,0,.371,0,.246,.031,'#f61731').scale.y=.4;
 }else{
  const n=id===20?7:id===22?3:6;
  for(let j=0;j<n;j++){
   const ang=j*1.978,r=j<3?.306:.143;
   let c=['#a31e31','#ef3862','#ae693b','#de9f4a'][id-20];
   const a=group(p,cos(ang)*r,.186+(j>2?.216:0),sin(ang)*r);a.rotation.z=.19*cos(j);
   ball(a,0,0,0,.218,id===20?.251:.214,.203,c,8);
   if(id===22){
    for(let i=0;i<11;i+=density>=3?2:1){let m=ball(a,.189*cos(i*.571),0,.183*sin(i*.571),.055,.191,.048,'#b97840');m.rotation.z=.114*sin(i)}
    hoop(a,0,0,0,.219,.016,'#dfac75').rotation.z=1.57;
   }
   if(id===21||id===23){
    if(j===4)ball(a,0,.066,.056,.197,.187,.198,'#fff1db');
    if(j===4&&id===23)ball(a,.03,.15,.209,.088,.079,.072,'#451c26');
   }
  }
  if(id!==22)leaf(p,.193,.458,0,-1,.91);
 }
}
// Each plate is a single draw call. Keep the current dishes, retiring the geometry
// only on removal or when the whole table moves to another level of detail.
const rack=new Map(),colors=['#89dfc2','#d2a6ee','#94c9fc','#ffacbd','#ffc992','#89dfda'];
const space=new TableSpace();
let arrangement=[];
const reflectionAtlas=typeof Image==='undefined'?null:new Image();
function bakeReflection(){
 if(!reflectionSurface||!reflectionAtlas||!reflectionAtlas.naturalWidth)return;
 const c=reflectionSurface.getContext('2d');
 if(!c)return;
 c.clearRect(0,0,256,256);
 const count=arrangement.length,size=Math.min(105,536/Math.max(1,count));
 arrangement.forEach((id,i)=>{
  const ang=TAU*i/count;
  c.drawImage(reflectionAtlas,id%6*256,Math.floor(id/6)*256,256,256,
    128+85*cos(ang)-size*.5,128+85*sin(ang)-size*.5,size,size);
 });
 reflectionTexture.needsUpdate=true;
}
if(reflectionAtlas){reflectionAtlas.onload=bakeReflection;reflectionAtlas.src=platterAtlas}
function buildServing(id,detail){
 density=detail;
 const g=group();
 try{
  const profile=detail>2?[[.001,.008],[.32,.008],[.22,.129],[.727,.34],[.721,.413],[.38,.28],[.001,.28]]:
    [[.001,.008],[.35,.008],[.374,.055],[.223,.14],[.459,.19],[.735,.355],[.741,.424],[.669,.411],[.46,.301],[.001,.28]];
  plate(g,profile,colors[id%6],0,detail===1?112:76,(a,r,y)=>[1+.023*cos(a*14)*min(1,2*r),.016*cos(a*14)*ease(y/.32)]);
  dishes(group(g,0,.312,0),id);
  const serving=batch(g);
  g.clear();g.add(serving);
  return g;
 }finally{density=0}
}
function retire(g){
 g.removeFromParent();
 g.children[0].geometry.dispose();
}
function arrange(ids,now,pins){
 space.layout(ids,pins);
 const detail=(ids.length<=3?1:2)+(lite?1:0);
 for(const [id,item] of rack){
  if(!ids.includes(id)){retire(item.g);rack.delete(id)}
 }
 ids.forEach((id,i)=>{
  const old=rack.get(id),to=space.items.get(id);
  const from=old?{x:old.g.position.x,z:old.g.position.z,size:old.g.scale.x}:to;
  const g=old&&old.detail===detail?old.g:buildServing(id,detail);
  if(old&&old.g!==g)retire(old.g);
  g.position.set(from.x,old?old.g.position.y:0,from.z);g.scale.setScalar(from.size);
  rack.set(id,{g,detail,to,from,at:now,added:old?old.added:now,height:old?old.g.position.y:0});
 });
 arrangement=ids.slice();bakeReflection();
}
function updateTable(t,reduce){
 let i=0;
 for(const [id,item] of rack){
  const {g,from,to}=item;
  const f=reduce?1:ease((t-item.at)/.36),drop=reduce?1:ease((t-item.added)/.4);
  const hand=space.held&&space.held.id===id?space.held.point:null;
  const x=hand?hand.x:from.x+(to.x-from.x)*f,z=hand?hand.z:from.z+(to.z-from.z)*f;
  const size=hand?hand.size:from.size+(to.size-from.size)*f;
  const raised=hand?.24*size:Math.max(item.height*(1-f),.48*(1-drop)*size);
  g.position.set(x,raised,z);g.scale.setScalar(size*(hand?1.03:.73+.27*drop));
  shadows.value[i++].set(x,z,size*(.79+.21*drop));
  projectSlot(6+2*id,x,g.position.y+.52*size,z);
  vector.set(x+.72*size,g.position.y+.52*size,z).project(cam);
  projection[54+id]=Math.abs((vector.x*width/(field*.5625)+1)*50-projection[6+2*id])*2;
 }
 if(i<24)shadows.value[i].z=0;
}
