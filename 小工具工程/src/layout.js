// Fill the space from the censer towards the water, sharing the plan with the 2D view.
function seats(count,aspect=1){
 if(!count)return [];
 const wide=Math.min(1.52,Math.max(1,aspect));
 const rows=count<=3?1:count<=8?2:count<=15?3:4;
 const depths=[[],[1.14],[-.08,1.94],[-.89,.59,1.94],[-1.24,-.18,.88,1.94]][rows];
 const plan=[];
 for(let r=0;r<rows;r++){
  const n=Math.floor(count/rows)+(r<count%rows?1:0),z=depths[r];
  const span=(13.5-z)*.4*wide;
  const size=Math.min(count===1?1.32:count<=3?1.16:rows===2?1.02:rows===3?.806:.666,span/(n*1.69));
  const spacing=size*(n===2?1.92:1.69);
  for(let col=0;col<n;col++){
   const x=(col-(n-1)*.5)*spacing;
   // Bow the outer columns forward and leave the bowl a clear line of sight.
   const curve=rows>1?.56*Math.min(1,Math.max(0,(Math.abs(x)-.65)/1.15))*(r+1)/rows:0;
   plan.push({x,z:z+curve,size});
  }
 }
 return plan;
}

// Save x relative to the current field of view. Depth stays in table coordinates.
// A dish can go anywhere inside the table, including either side of the water.
function manualSize(n){
 return n===1?1.20:n<=3?1.035:n<=6?.9:n<=8?.79:n<=12?.7:n<=16?.62:n<=20?.55:.5;
}
// The near end of the table narrows in perspective. On a phone, ease the
// plate down to the space beside the bowl instead of pushing it to the back.
function fitPlate(size,wide,z){
 const besideBowl=.84+1.35*(wide-1);
 return Math.min(size,besideBowl+.23*Math.max(0,3.27-z));
}
function onTable(x,z,size,wide){
 size=fitPlate(size,wide,z);
 const r=.77*size;
 z=Math.max(-1.72+r,Math.min(4.14-r,z));
 const half=(.207*(13.5-z)+.13)*wide-r-.12;
 x=Math.max(-half,Math.min(half,x));
 const rx=.74+r,rz=1.03+r;
 if(Math.abs(x)<rx){
  // Guide a plate around the lip instead of letting it pass through the water.
  const depth=Math.max(0,3.55-z)/rz,d=Math.hypot(x/rx,depth);
  if(d<1){
   x=Math.sign(x)*Math.min(half,rx,Math.abs(x)/Math.max(.56,d));
   z=Math.min(z,3.55-rz*Math.sqrt(Math.max(0,1-(x/rx)**2)));
  }
 }
 return {x,z,size};
}
function nearby(point,others,ignore=-1,depthFactor=1){
 let nearest=-1,ratio=Infinity;
 for(const [id,p] of others){
  if(id===ignore)continue;
  const k=Math.hypot(p.x-point.x,(p.z-point.z)*depthFactor)/(.768*(p.size+point.size));
  if(k<ratio){ratio=k;nearest=id}
 }
 return {nearest,ratio};
}
function vacancy(goal,occupied,wide,empty){
 const depthFactor=empty?.77:1;
 if(nearby(goal,occupied,-1,depthFactor).ratio>=1)return goal;
 // For a newly tapped dish, prefer an unused place in a regular row to a
 // tight gap in front of a hand-placed dish. Preserve all deliberate moves.
 if(empty)for(const seat of empty){
  const place=onTable(seat.x,seat.z,goal.size,wide);
  if(nearby(place,occupied,-1,depthFactor).ratio>=1)return place;
 }
 // Search outwards in small rings, preserving every earlier placement.
 for(let r=.12;r<9;r+=.12){
  const count=Math.ceil(34*r);
  let best=null,dist=Infinity;
  for(let j=0;j<count;j++){
   const a=2*Math.PI*j/count;
   const p=onTable(goal.x+r*Math.cos(a),goal.z+r*Math.sin(a),goal.size,wide);
   const d=Math.hypot(p.x-goal.x,p.z-goal.z);
   if(d<dist&&nearby(p,occupied,-1,depthFactor).ratio>=1){best=p;dist=d}
  }
  if(best)return best;
 }
 return null;
}
class TableSpace{
 constructor(){this.wide=1;this.items=new Map();this.held=null;this.pins=new Map()}
 layout(ids,pins){
  this.held=null;
  this.pins=pins||new Map();
  this.items.clear();
  const n=ids.length,defaults=seats(n,this.wide);
  if(!n)return;
  const pinned=[...this.pins.keys()].filter(id=>ids.includes(id));
  if(!pinned.length){
   ids.forEach((id,i)=>this.items.set(id,defaults[i]));
   return;
  }
  const order=pinned.concat(ids.filter(id=>!this.pins.has(id)));
  const normal=manualSize(n),empty=pinned.map(id=>defaults[ids.indexOf(id)]);
  // Scale the table setting only when a tightly packed arrangement needs more room.
  for(let scale=1;;scale*=.9){
   this.items.clear();
   const size=normal*scale;
   for(const id of order){
    const saved=this.pins.get(id),seat=defaults[ids.indexOf(id)];
    const target=onTable(saved?saved.x*this.wide:seat.x,saved?saved.z:seat.z,size,this.wide);
    const place=vacancy(target,this.items,this.wide,saved?null:empty);
    if(!place)break;
    this.items.set(id,place);
   }
   if(this.items.size===n)return;
  }
 }
 anchor(p){return {x:p.x/this.wide,z:p.z}}
 snapshot(){
  const result=new Map();
  for(const [id,p] of this.items)result.set(id,this.anchor(p));
  return result;
 }
 preview(id,point){
  const size=manualSize(this.items.size);
  const p=onTable(point.x,point.z,size,this.wide);
  const {nearest,ratio}=nearby(p,this.items,id);
  this.held={id,point:p,swap:ratio<.61?nearest:-1};
  return this.held;
 }
 drop(){
  const {id,point,swap}=this.held,pins=this.snapshot();
  const first=new Map([[id,swap<0?this.anchor(point):pins.get(swap)]]);
  if(swap>=0)first.set(swap,pins.get(id));
  for(const [key,p] of pins)if(!first.has(key))first.set(key,p);
  this.held=null;
  return first;
 }
}
