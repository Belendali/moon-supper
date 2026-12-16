let renderer=null,shaderBroken=false,started=false,visible=true,rafId=0,lastFrame=0,streak=0,slow=0,tier=0,lossCount=0,lost=false;
const pose=new Float32Array(82);
function resizeApp(){
 if(carrying||incenseDrag||paper.grip)cancelMovement();
 const vv=window.visualViewport,typing=vv&&Math.abs(vv.scale-1)<.02&&vv.height<innerHeight-80;
 const height=Math.max(230,typing?Math.round(vv.height):innerHeight);
 root.classList.toggle('keyboard',!!typing);
 root.style.top=typing?Math.round(vv.offsetTop)+'px':'0';
 root.style.height=height+'px';
 visualWidth=stage.clientWidth;visualHeight=stage.clientHeight;
 // Give the altar a little more breathing room on tall phones while arranging dishes.
 const frameWidth=visualWidth*(step===1?.9:1);
 artHeight=Math.max(1,Math.min(frameWidth*16/9,visualHeight));artWidth=artHeight*9/16;
 focal.style.height=artHeight+'px';
 root.style.setProperty('--size',artWidth+'px');
 root.style.setProperty('--wish-font',clamp(artWidth*.052,12,29)+'px');
 root.style.setProperty('--long',clamp(artWidth*.037,10,19)+'px');
 root.style.setProperty('--poem-font',clamp(artWidth*.041,10,18)+'px');
 root.style.setProperty('--hint-font',clamp(artWidth*.038,10,16)+'px');
 root.style.setProperty('--pen',clamp(artWidth*.031,11,15)+'px');
 if(view)view.resize(visualWidth,visualHeight,artHeight);
 placePage(height,typing);placeWheel();pose.fill(-1);fitGlow();
 lastFrame=0;
}
function updateSpots(projection){
 lightFrame(projection);
 if(rite.phase==='ready'){
  lamps.forEach((lamp,i)=>{
   const j=78+i*2;
   if(Math.abs(pose[j]-projection[j])>.01||Math.abs(pose[j+1]-projection[j+1])>.01){
    lamp.style.left=(pose[j]=projection[j])+'%';
    lamp.style.top=(pose[j+1]=projection[j+1])+'%';
   }
  });
 }
 for(let i=0;i<spots.length*2;i+=2){
  const spot=spots[i/2];
  if(spot.hidden)continue;
  if(i>=6){
   const j=54+(i-6)/2;
   if(Math.abs(projection[j]-pose[j])>.06){
    pose[j]=projection[j];
    spot.style.width=pose[j]+'%';spot.style.height=pose[j]*.374+'%';
   }
   if(Math.round(pose[i+1])!==Math.round(projection[i+1]))spot.style.zIndex=String(Math.round(projection[i+1]));
  }
  if(Math.abs(projection[i]-pose[i])>.018){pose[i]=projection[i];spots[i/2].style.left=pose[i]+'%'}
  if(Math.abs(projection[i+1]-pose[i+1])>.018){pose[i+1]=projection[i+1];spots[i/2].style.top=pose[i+1]+'%'}
 }
}
function makeReady(){
 if(started)return;
 started=true;
 root.classList.remove('boot');root.classList.add('ready');root.setAttribute('aria-busy','false');
 q('.waiting').hidden=true;
 if(performance.mark)performance.mark('altar-interactive');
}
function changeTier(next){
 if(carrying||incenseDrag)cancelMovement();
 const old=view;view=null;
 if(old)old.disposal();
 tier=next;slow=0;streak=0;lastFrame=0;
 if(next<2){
  try{
   if(!renderer){
    const context=screen3d.getContext('webgl2',{antialias:true,powerPreference:'low-power',alpha:false});
    if(!context)throw Error('no-gl');
    renderer=new T.WebGLRenderer({context,canvas:screen3d,antialias:true,alpha:false});
    renderer.debug.onShaderError=(gl,p,v,f)=>{shaderBroken=true;console.warn(gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))};
   }
   view=createTable(renderer,next===1);
   if(shaderBroken)throw Error('shader');
  }catch(err){if(view)view.disposal();view=null;tier=2}
 }
 if(tier===2)view=flatTable(q('.simple'));
 q('.simple').hidden=tier!==2;screen3d.hidden=tier===2;
 root.classList.toggle('quiet',tier===2);
 view.arrange(chosen,-10,pins);
 resizeApp();
 updateSpots(view.draw(t,gaze,lift,rite.frame(reduced),reduced,paper));
 if(shaderBroken&&tier<2){changeTier(2);return}

 makeReady();
}
function animate(now){
 rafId=0;
 if(!visible||!view)return;
 rafId=requestAnimationFrame(animate);
 if(document.hidden){lastFrame=0;return}
 advanceInk(now);
 const span=tier===0?32:tier===1?38:40;
 if(lastFrame&&now-lastFrame<span-.6)return;
 const ms=lastFrame?now-lastFrame:33;
 lastFrame=now;
 const dt=Math.min(ms*.001,.085);
 t+=dt;
 const k=reduced?1:1-Math.exp(-dt*10);
 gaze+=(viewX-gaze)*k;lift+=(viewY-lift)*k;
 turnPaper(dt);moveWheel(dt);tickRite(dt);
 try{
  const projection=view.draw(t,gaze,lift,rite.frame(reduced),reduced,paper);
  if(shaderBroken&&tier<2){changeTier(2);return}
  updateSpots(projection);
 }catch(e){if(tier<2){changeTier(2);return}else throw e}
 if(tier<2&&ms<500){
  slow+=ms>(tier===0?58:84)?1:0;streak++;
  if(streak>=62){if(slow>36)changeTier(tier+1);streak=slow=0}
 }
}
function pageStatus(){
 visible=!document.hidden;
 if(rafId)cancelAnimationFrame(rafId);
 rafId=0;
 if(!visible){cancelMovement();lastFrame=0;if(ac)try{ac.suspend().catch(()=>{})}catch(e){}return}
 lastFrame=0;slow=0;streak=0;resizeApp();rafId=requestAnimationFrame(animate);
}
function surfacePaper(){
 try{
  const swatch=document.createElement('canvas');swatch.width=swatch.height=128;
  const c=swatch.getContext('2d'),img=c.createImageData(128,128);
  let a=3769;
  for(let i=0;i<img.data.length;i+=4){
   a=(Math.imul(a,1664525)+1013904223)>>>0;
   img.data[i]=img.data[i+1]=img.data[i+2]=a>>>24;img.data[i+3]=255;
  }
  c.putImageData(img,0,0);
  root.style.setProperty('--grain','url('+swatch.toDataURL()+')');
 }catch(err){}
}
function boot(){
 if(started)return;
 try{changeTier(0)}catch(err){
  try{changeTier(2)}catch(e){q('.waiting span').textContent=tr('未能摆好祭台，请重新打开。','Please reopen the page to try again.');return}
 }
 screen3d.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;lossCount++;
  if(rafId)cancelAnimationFrame(rafId);
  changeTier(2);pageStatus();
 });
 screen3d.addEventListener('webglcontextrestored',()=>{
  lost=false;if(lossCount>1)return;
  try{shaderBroken=false;changeTier(1);say(tr('月色回来了。','The moonlight is back.'))}catch(err){changeTier(2)}
 });
 window.addEventListener('resize',resizeApp);
 if(window.visualViewport){
  window.visualViewport.addEventListener('resize',resizeApp);
  window.visualViewport.addEventListener('scroll',()=>{if(root.classList.contains('keyboard'))resizeApp()});
 }
 document.addEventListener('visibilitychange',pageStatus);
 window.addEventListener('pageshow',pageStatus);
 window.addEventListener('pagehide',()=>{if(rafId)cancelAnimationFrame(rafId);rafId=0;lastFrame=0;cancelMovement()});
 connect();pageStatus();surfacePaper();
}
requestAnimationFrame(()=>setTimeout(boot,0));
