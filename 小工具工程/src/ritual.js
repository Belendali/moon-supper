// The same gesture sequence drives the WebGL scene, the quiet view and the controls.
const incenseEase=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const lampX=2.07,lampY=4.19,lampZ=-3.58,ashZ=-3.03,stickLength=2.045;
class Rite{
 constructor(){this.reset()}
 reset(holding=false){
  this.phase=holding?'ready':'idle';this.elapsed=0;this.count=0;
  this.side=0;this.preview=0;this.from=0;this.raised=0;
 }
 get busy(){return this.phase==='lighting'||this.phase==='bowing'||this.phase==='planting'}
 begin(side=-1){
  if(this.busy)return false;
  if(this.phase==='ready'){this.phase='lighting';this.side=side<0?-1:1}
  else if(this.phase==='bow'&&this.count<3)this.phase='bowing';
  else if(this.phase==='offer'&&this.count===3)this.phase='planting';
  else return false;
  this.from=this.preview;this.preview=0;this.elapsed=0;
  return true;
 }
 advance(dt,reduced){
  if(this.phase==='idle'||this.phase==='done')return;
  this.raised=reduced?1:Math.min(1,this.raised+dt/.59);
  if(!this.busy)return;
  const duration=this.phase==='lighting'?1.82:this.phase==='bowing'?1.22:1.74;
  const was=this.elapsed;
  this.elapsed=Math.min(1,was+dt/(reduced?.29:duration));
  if(this.elapsed>=1){
   this.elapsed=0;this.from=0;
   if(this.phase==='lighting'){this.phase='bow';return 'burning'}
   if(this.phase==='bowing'){
    this.count++;
    this.phase=this.count===3?'offer':'bow';
    return 'risen';
   }
   this.phase='done';return 'settled';
  }
  if(this.phase==='lighting'&&was<.37&&this.elapsed>=.37)return 'fire';
  if(this.phase==='bowing'&&was<.44&&this.elapsed>=.44)return 'dip';
  if(this.phase==='planting'&&was<.85&&this.elapsed>=.85)return 'ash';
 }
 frame(reduced=false){
  const e=this.elapsed,phase=this.phase;
  const light=phase==='lighting',active=phase!=='idle';
  const aim=phase==='ready'?this.preview:light?
   (this.from+(this.side-this.from)*incenseEase(e/.33))*(1-incenseEase((e-.63)/.37)):0;
  const heat=phase==='ready'||!active?0:light?incenseEase((e-.33)/.12):1;
  const flare=light?incenseEase((e-.28)/.1)*(1-incenseEase((e-.48)/.16)):0;
  let bow=phase==='bow'?this.preview:0;
  if(phase==='bowing')bow=(this.from+(1-this.from)*incenseEase(e/.44))*(1-incenseEase((e-.54)/.46));
  // Only a committed bow moves the moon. Each new turn starts where the last one ended.
  const turn=phase==='bowing'&&!reduced?incenseEase((e-.08)/.88):0;
  const moonAngle=reduced?0:(this.count+turn)*Math.PI/9;
  const moonPulse=Math.sin(Math.PI*turn);
  const plant=phase==='planting'?(this.from+(1-this.from)*incenseEase(e/.71)):
               phase==='offer'?this.preview:phase==='done'?1:0;
  const settle=phase==='planting'?incenseEase((e-.68)/.23):phase==='done'?1:0;
  return {active,aim,heat,flare,bow:bow*(reduced?.28:1),plant,settle,moonAngle,moonPulse,
          raise:incenseEase(this.raised),side:this.side,phase};
 }
}
// The grip sits just below the frame. At the candle align the three tips to the
// projected wick. Through the bows each rigid stick pivots away from the viewer.
function incensePaths(camera,pose,time,still){
 const {aim,raise,plant,settle,bow,heat}=pose;
 const reach=Math.abs(aim),fov=2*Math.tan(42.5*Math.PI/360);
 const flame=new T.Vector3(Math.sign(aim)*lampX,lampY,lampZ).applyMatrix4(camera.matrixWorldInverse);
 const sway=still?0:.009*Math.sin(time*1.82)*(1-reach)*(1-plant);
 const pitch=.028+1.218*bow;
 const result=[];
 for(let i=-1;i<=1;i++){
  const outer=Math.abs(i);
  const across=i*(.172-.091*reach);
  const gripX=i*.074+sway;
  const targetDepth=stickLength/Math.hypot(.542*fov+flame.y/-flame.z,flame.x/-flame.z);
  const d=(3.92+.18*bow)*(1-reach)+targetDepth*reach;
  const foot=new T.Vector3(gripX,-.542*fov*d-2.32*(1-raise)-.10*bow,-d);
  const tipX=(across+sway)*(1-reach)+(flame.x*d/-flame.z+across)*reach;
  const spread=tipX-gripX;
  const len=Math.sqrt(stickLength*stickLength-spread*spread);
  const tilt=pitch*(1-reach);
  const direction=new T.Vector3(spread,len*Math.cos(tilt),-len*Math.sin(tilt));
  foot.y-=outer*.045*(1-reach);
  foot.applyMatrix4(camera.matrixWorld);
  direction.transformDirection(camera.matrixWorld);
  if(plant>0){
   const seat=new T.Vector3(i*.233,3.075-settle*(.526+outer*.115),ashZ);
   const axis=new T.Vector3(.247*i,1,-.013).normalize();
   const k=plant*d/((1-plant)*16.7+plant*d);
   foot.lerp(seat,k);
   direction.lerp(axis,k).normalize();
  }
  const tip=foot.clone().addScaledVector(direction,stickLength);
  const ember=incenseEase((heat-outer*.21)/.78);
  result.push({foot,tip,direction,ember,index:i});
 }
 return result;
}
