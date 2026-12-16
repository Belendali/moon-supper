let width=1,height=1,field=1;
const vector=V(), projection=new Float32Array(82);
function projectSlot(i,x,y,z) {
 vector.set(x,y,z).project(cam);
 projection[i]=(vector.x*width/(field*.5625)+1)*50;
 projection[i+1]=100-(vector.y+1)*height/field*50;
}
function resize(w,h,hh){
 width=w;height=h;field=hh;
 const wide=w/(hh*.5625);
 if(abs(wide-space.wide)>.001){space.wide=wide;arrange(arrangement,-10,space.pins)}
 const dpr=min(window.devicePixelRatio||1,lite?1:1.5,sqrt((lite?1e6:2e6)/(w*h)));
 renderer.setSize(max(1,Math.floor(w*dpr)),max(1,Math.floor(h*dpr)),false);
 screen.value.set(w,h,hh);
 cam.setViewOffset(hh*.5625,hh,(hh*.5625-w)*.5,hh-h,w,h);
}
// Map the actual pointer ray through the camera, including the user's look angle.
function locate(u,v,size){
 const ray=V(2*u-1,1-2*v,.35).unproject(cam).sub(cam.position).normalize();
 const k=(cam.position.y-.52*size)/max(.02,-ray.y);
 return {x:cam.position.x+k*ray.x,z:cam.position.z+k*ray.z};
}
function ripple(taste){
 waveTime.value=clock.value;
 reflectionStart.value=clock.value;
 mealStart.value=taste?clock.value:100000;
}
const upright=V(0,1,0);
function draw(t,gaze,lift,pose,reduce,paper){
 const slip=paper?paper.slide:1;
 wBowl.position.y=paper ? .69*paper.lift : 0;
 card.visible=slip>=0;
 card.position.z=3.75+.30*(1-slip);
 const {active,heat,bow,plant,flare,side}=pose;
 sunset.value=heat;
 clock.value=t;
 const nod=reduce?0:bow;
 prayer.value=heat*(.31+.69*bow);
 lunar.value.set(pose.moonAngle,pose.raise);
 cam.position.set(.94*gaze,5.65+lift*.35-.22*nod,13.5-abs(gaze)*.052-.27*nod);
 cam.lookAt(.048*gaze,2.60+lift*.012-.50*nod,0);cam.updateMatrixWorld();
 // Keep the entire rotating halo in frame as the viewer bows.
 focus.value.set(.5+.088*gaze*.5625*field/width,.156+.012*lift);
 waterMotion.value=-.093*gaze;
 projection[0]=50+8.8*gaze;projection[1]=100*focus.value.y;
 projectSlot(2,0,.339,3.55);
 projectSlot(4,0,1.56,altarZ+.85);
 updateTable(t,reduce);
 projectSlot(78,-lampX,lampY,lampZ);projectSlot(80,lampX,lampY,lampZ);
 const paths=active?incensePaths(cam,pose,t,reduce):null;
 for(let n=0;n<3;n++){
  const {stem,tip,plume,halo}=incenseModels[n];
  stem.visible=active;tip.visible=active&&paths[n].ember>0;
  if(!active)continue;
  const path=paths[n];
  stem.position.copy(path.foot);
  stem.quaternion.setFromUnitVectors(upright,path.direction);
  if(!tip.visible)continue;
  tip.position.copy(path.tip);
  halo.material.uniforms.o.value=.88+.6*flare;
  halo.scale.setScalar(1+flare*.45);
  // Smoke stays vertical while the shafts lean. It follows the glow at the tip.
  const height=(.315+.685*plant)*path.ember;
  plume.scale.set((.315+.685*plant)*(.92+bow*.32),height,1);
  plume.position.set(0,.93*height,0);
 }
 for(const fire of flameRefs){
  const a=reduce?0:t,s=fire.s;
  fire.fl.rotation.z=.032*sin(a*4+s)+.014*sin(a*7.9+.3*s);
  const flash=side===s?flare:0;
  fire.fl.scale.set(1+.58*flash,1+.036*sin(5.8*a+s)+.031*sin(9.1*a)+.24*flash,1+.5*flash);
  fire.n.scale.setScalar(1+flash*.68);
  fire.n.material.uniforms.o.value=.68+.072*sin(a*7.64+s);
 }
 renderer.render(scene,cam);
 return projection;
}
function disposal(){
 if(reflectionAtlas)reflectionAtlas.onload=null;
 const bin=new Set([reflectionTexture,mergedMaterial,...mats.values()]);
 const clean=m=>{if(m.isMesh){bin.add(m.geometry);bin.add(m.material)}};
 scene.traverse(clean);
 for(const item of bin) item.dispose();
 rack.clear();
}
function estimate(){
 let calls=0,triangles=0;
 const tally=m=>{if(m.isMesh){calls++;triangles+=(m.geometry.index||m.geometry.attributes.position).count/3}};
 scene.traverseVisible(tally);

 return {calls,triangles};
}
return {resize,arrange,space,locate,draw,ripple,disposal,estimate};
}
