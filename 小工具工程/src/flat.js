// A lightweight 2D composition preserves the ritual if the GPU is unavailable.
function flatTable(canvas){
 const c=canvas.getContext('2d'),background=q('.still'),images=new Image();
 images.src=platterAtlas;
 const space=new TableSpace();
 const lens=new T.PerspectiveCamera(42.5,9/16,.08,60);
 lens.position.set(0,5.65,13.5);lens.lookAt(0,2.60,0);lens.updateMatrixWorld();
 function pageXY(point){
  const p=point.clone().project(lens);
  return [p.x*450,(1-p.y)*800];
 }
 let lastSlip=-1,wasRaised=0,base=0,unit=1,midpoint=0,start=-12,taste=false,last='',dirty=true,ids=[];
 const points=new Float32Array(82);
 points.set([22.2,32.25,77.8,32.25],78);
 points.set([50,15.6,50,85,50,54]);
 function arrange(list,time,pins){
  ids=list.slice();space.layout(ids,pins);dirty=true;
 }
 function locate(u,v,size){
  const y=((v*canvas.height-base)/unit-800)/2057;
  const d=(5.65-.492*size-y*.226*5.65)/(.226+y);
  return {x:(u*canvas.width-midpoint)/unit*(d+.226*5.65)/2109,z:13.5-d};
 }
 images.onload=background.onload=()=>{dirty=true};
 function resize(w,h,hh){
  const d=Math.min(window.devicePixelRatio||1,1.45,Math.sqrt(1400000/(w*h)));
  canvas.width=Math.floor(w*d);canvas.height=Math.floor(h*d);
  unit=hh*d/1600;base=canvas.height-hh*d;midpoint=canvas.width*.5;
  space.wide=w/(hh*.5625);arrange(ids,0,space.pins);
 }
 function orb(x,y,w,h,col){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
 }
 function dish(id,x,y,size){
  if(!images.naturalWidth)return;
  c.drawImage(images,(id%6)*256,Math.floor(id/6)*256,256,256,x-size/2,y-size/2,size,size);
 }
 function draw(t,dx,dy,pose,reduce,paper){
  const folded=paper?paper.slide:1,raised=paper?paper.lift:0;
  const age=t-start;
  if(!dirty&&lastSlip===folded&&!raised&&!wasRaised&&!space.held&&!pose.active&&last===pose.phase&&(age<0||age>2.6||reduce))return points;
  dirty=false;last=pose.phase;lastSlip=folded;wasRaised=raised;
  const w=canvas.width,h=canvas.height,half=w*.5/unit;
  c.setTransform(1,0,0,1,0,0);
  const sky=c.createLinearGradient(0,base,0,h);
  sky.addColorStop(0,'#49a98a');sky.addColorStop(.34,'#69a2df');sky.addColorStop(.5,'#908ad2');sky.addColorStop(.61,'#fa6e8c');sky.addColorStop(.611,'#cbd7ea');sky.addColorStop(.93,'#cae4e7');sky.addColorStop(.94,'#87aed4');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.setTransform(unit,0,0,unit,midpoint,base);
  if(background.naturalWidth){
   if(base>0)c.drawImage(background,0,0,810,2,-half,-base/unit,2*half,base/unit+1);
   if(half>450){
    for(const s of [-1,1]){
     c.save();c.scale(s,1);
     c.drawImage(background,s===1?background.naturalWidth-49:27,0,22,background.naturalHeight,395,0,half-394,1600);
     c.restore();
    }
   }
   const margin=half>450?48:0;
   c.drawImage(background,margin*.9,0,background.naturalWidth-margin*1.8,background.naturalHeight,-450+margin,0,900-margin*2,1600);
  }else{
   orb(0,250,205,205,'#ffe9bd');orb(0,839,163,136,'#e35440');orb(0,700,121,23,'#f3ce8d');
   orb(0,1382,122,64,'#9dcebf');orb(0,1361,119,51,'#64a8d4');orb(0,1362,26,17,'#ffeda1');
  }
  if(background.naturalWidth){
   // Cover the static bowl with an adjacent piece of table before drawing
   // the moving bowl through its own outline.
   c.save();c.beginPath();c.ellipse(0,1392,147,109,0,0,Math.PI*2);c.clip();
   c.drawImage(background,139,1152,131,200,-148,1280,296,223);c.restore();
   orb(8,1421,139,39,'rgba(61,59,111,.13)');
   if(folded>=0){
    const y=1434+34*(1-folded);
    c.save();c.translate(0,y);c.scale(1,.538);c.rotate(Math.PI/4);
    c.fillStyle=paperRed;c.fillRect(-86,-86,172,172);c.restore();
   }
   c.save();c.translate(0,-81*raised);
   c.beginPath();c.moveTo(-122,1356);
   c.bezierCurveTo(-122,1276,110,1266,122,1353);
   c.bezierCurveTo(116,1485,-111,1486,-122,1356);c.clip();
   c.drawImage(background,-450,0,900,1600);
   c.restore();
  }
  const held=space.held;
  ids.slice().sort((a,b)=>held&&a===held.id?1:held&&b===held.id?-1:space.items.get(a).z-space.items.get(b).z).forEach(id=>{
   const raised=held&&held.id===id;
   const seat=raised?held.point:space.items.get(id),d=13.5-seat.z,depth=d+.226*5.65;
   const u=2109/depth*seat.size,x=2109*seat.x/depth;
   const groundY=800+2057*(5.65-.226*d)/depth,y=groundY-(raised?.24*u:0);
   orb(x+u*.11,groundY-u*.021,u*.74,u*.164,'rgba(52,48,104,.21)');
   orb(x,y-u*.056,u*.379,u*.124,'#a2a2c8');
   orb(x,y-u*.272,u*.728,u*.287,['#81cdb4','#d4a5de','#89bae7','#f9a3b7'][id%4]);
   orb(x,y-u*.348,u*.675,u*.189,'#fff3e5');
   dish(id,x,y-.605*u,1.30*u);
   points[6+2*id]=50+x/9;points[7+2*id]=(y-u*.48)/16;points[54+id]=1.43*u/9;
  });
  if(!reduce&&age<2.45){
   c.globalAlpha=Math.min(1,(2.45-age)*2);
   ids.forEach((id,i)=>{
    const a=i*6.283/ids.length,f=taste?1-Math.min(1,age*.75):1;
    dish(id,Math.cos(a)*68*f,1360+Math.sin(a)*22*f,Math.min(48,280/ids.length)*f);
   });
   c.globalAlpha=1;
  }
  if(pose.active){
   c.lineCap='round';
   for(const path of incensePaths(lens,pose,t,reduce)){
    const [x0,y0]=pageXY(path.foot),[x,y]=pageXY(path.tip);
    const diameter=151/Math.max(3.2,path.tip.distanceTo(lens.position));
    function part(a,b,width,color){
     c.lineWidth=diameter*width;c.strokeStyle=color;
     c.beginPath();c.moveTo(x0+(x-x0)*a,y0+(y-y0)*a);c.lineTo(x0+(x-x0)*b,y0+(y-y0)*b);c.stroke();
    }
    part(0,.23,.73,'#a63131');
    part(.153,.16,.78,'#ffd17c');part(.18,.187,.78,'#ffd17c');
    const reed=c.createLinearGradient(x0-diameter*.5,y0,x0+diameter*.5,y0);
    reed.addColorStop(0,'#a66840');reed.addColorStop(.4,'#f3ca8b');reed.addColorStop(1,'#aa673b');
    part(.212,.994,1,reed);part(.985,1,.87,'#653938');
    if(!path.ember)continue;
    const k=path.ember,scale=diameter*.53;
    const halo=c.createRadialGradient(x,y,0,x,y,diameter*(2.1+pose.flare));
    halo.addColorStop(0,'rgba(255,221,104,.94)');halo.addColorStop(.36,'rgba(255,97,30,.49)');halo.addColorStop(1,'rgba(255,96,30,0)');
    c.fillStyle=halo;c.fillRect(x-4*diameter,y-4*diameter,8*diameter,8*diameter);
    orb(x,y,scale,scale,'#f45a25');orb(x,y,scale*.68,scale*.68,'#fff5aa');
    const smoke=c.createLinearGradient(0,y,0,y-248*k);
    smoke.addColorStop(0,'rgba(255,248,230,.69)');smoke.addColorStop(1,'rgba(255,255,255,0)');
    c.strokeStyle=smoke;c.lineWidth=9;c.beginPath();c.moveTo(x,y-scale*.5);
    for(let j=1;j<29;j++)c.lineTo(x+Math.sin(j*.48+path.index+(reduce?0:t*1.8))*j*.94,y-scale*.5-j*9*k);
    c.stroke();
   }
  }
  return points;
 }
 return {resize,draw,space,locate,arrange,ripple(eat){dirty=true;start=t;taste=eat},disposal(){images.onload=null;background.onload=null}};
}
