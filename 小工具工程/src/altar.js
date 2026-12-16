import * as T from 'three';

// A single shade of vermilion for the unfolded sheet, folds and tucked corner.
const paperRed='#d96760';
function createTable(renderer,lite=false){

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), PI=Math.PI,TAU=PI*2, {cos,sin,sqrt,exp,pow,max,min,abs}=Math;
const clamp=(a,b=0,c=1)=>min(c,max(a,b)), ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const sunset={value:0},clock={value:0},prayer={value:0},waterMotion={value:0},waveTime={value:-10},screen={value:new T.Vector3(1,1,1)},focus={value:new T.Vector2(.5,.16)};
const lunar={value:new T.Vector2()};
const rgb=h=>new T.Color(h).convertLinearToSRGB();
scene=new T.Scene();cam=new T.PerspectiveCamera(42.5,9/16,.08,60);scene.add(cam);
const group=(par=scene,x=0,y=0,z=0)=>{let o=new T.Group();par.add(o);o.position.set(x,y,z);return o};
const mesh=(par,geo,mat,x=0,y=0,z=0)=>{let m=new T.Mesh(geo,mat);m.position.set(x,y,z);par.add(m);return m};
const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*0.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float softNoise(vec2 p){vec2 a=floor(p), b=fract(p); b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);}
`;
const fullV=`varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,1.,1.);}`;
function screenFx(shader,after=false){
 let m=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:clock,pr:prayer,evening:sunset,screen,focus,lunar},vertexShader:fullV,fragmentShader:noise+`varying vec2 U;uniform float t,pr,evening;uniform vec3 screen;uniform vec2 focus; `+shader,transparent:after,depthWrite:false,depthTest:false}));
 m.renderOrder=after?4000:-500;m.frustumCulled=false;if(after&&lite)m.visible=false;
}
screenFx(`
uniform vec2 lunar;
// Warm, powdery markings on a turning sphere. The light stays above the altar.
vec3 moonSurface(vec2 p, vec3 base){
 vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
 vec3 axis=vec3(0.,.6,.8);
 float c=cos(lunar.x),s=sin(lunar.x);
 vec3 q=c*n-s*cross(axis,n)+(1.-c)*axis*dot(axis,n);
 vec2 uv=q.xy+vec2(.21,-.14)*q.z;
 float wash=softNoise(uv*2.7+2.3)*.62+softNoise(uv*6.4)*.27+softNoise(uv*19.)*.11;
 float sea=smoothstep(.39,.73,wash);
 float shade=smoothstep(-.65,.97,dot(n,vec3(.58,.79,-.17)));
 vec3 ochre=vec3(.045,.11,.155)*sea+vec3(.016,.084,.10)*shade;
 return base+lunar.y*(vec3(.028,.041,.057)-ochre);
}
void main(){
 vec2 uv=vec2(U.x,1.-U.y*screen.y/screen.z);
 float y=uv.y+.031*(softNoise(5.*uv)-.5)+.023*(softNoise(uv*vec2(6.,3.))-.5);
 vec3 col=mix(vec3(.211,.656,.511),vec3(.262,.644,.874),smoothstep(-.025,.315,y));
 col=mix(col,vec3(.535,.534,.832),smoothstep(.275,.503,y));
 col=mix(col,vec3(1.,.325,.488),smoothstep(.437,.713,y));
 vec2 d=(uv-focus)*vec2(screen.x/screen.z,1.);
 float dist=length(d);
 float w=abs(d.x);
 col+=.073*exp(-abs(y-.62)*12.)*vec3(1.,.41,.014);
 col-=smoothstep(.22,1.4,w)*vec3(.066,.073,.042);
 // Powdered clouds drift on two levels. Light warms as the incense arrives.
 float haze=softNoise(vec2(d.x*5.6+t*.023,y*23.))+softNoise(vec2(d.x*10.-t*.013,y*49.))*.48;
 float veil=smoothstep(.42,1.27,haze)*smoothstep(.185,.57,y);
 col=mix(col,vec3(1.,.845,.825),.27*veil);
 col+=vec3(.043,.025,.056)*exp(-abs(y-.48)*8.);
 col=mix(col,col*vec3(.91,.87,1.)+vec3(.086,.028,.022),evening);
 col+=evening*vec3(.167,.093,.015)*exp(-dist*dist*6.3);
 // Two distant motifs, visible only when the field of view is wide enough.
 if (w>.29 && screen.x>screen.z*.92) {
  vec2 mark=vec2(w-.454,y-(d.x>0.?.317:.405));
  float radius=length(mark);
  float line=abs(fract(radius*122.)-.5);
  float ring=(1.-smoothstep(.033,.15,line))*smoothstep(.005,.016,radius)*(1.-smoothstep(.065,.071,radius));
  float star=(1.-smoothstep(.05,.14,abs(fract(atan(mark.y,mark.x)*5.093)-.5)))*(1.-smoothstep(.046,.049,radius));
  col=mix(col,vec3(1.,.95,.77),(d.x>0.?star:ring)*.43*smoothstep(.92,1.29,screen.x/screen.z));
 }
 float r=.124+.003*pr;
 col+=vec3(.077,.06,.024)*(1.+.3*sin(t*.85))*exp(-abs(dist-r)*12.);
 float grain=hash(gl_FragCoord.xy);
 col+=vec3(.115,.083,.105)*exp(-dist*dist*7.);
 col=mix(col,vec3(1.,.907,.706),.36*exp(-abs(dist-r)*17.));
 col+=vec3(.195,.131,.091)*exp(-abs(dist-r)*75.);
 float edge=1.-smoothstep(r-.002,r+.0035,dist+(grain-.5)*.003);
 vec3 disk=mix(vec3(1.,.949,.821),vec3(1.,.874,.672),smoothstep(-r,r,d.y)*.63);
 disk+=(softNoise(d*43.)-.5)*.014;
 if(lunar.y>0.&&edge>0.)disk=moonSurface(d/r,disk);
 disk=mix(disk,vec3(1.,.989,.91),.35*smoothstep(r-.03,r,dist));
 gl_FragColor=vec4(mix(col,disk,edge),1.);
}`);
screenFx(`
void main(){
 vec2 p=vec2(min(U.x,1.-U.x)*screen.x/screen.z,1.-U.y)*1.7778;
 float d=min(p.x,p.y);
 float feather=.38*exp(-d*24.)+.21*exp(-d*69.)+.1*exp(-length(p)*9.);
 float n=(hash(gl_FragCoord.xy)-.5)+.55*(hash(floor(gl_FragCoord.xy*.53))-.5);
 float alpha=abs(n)*.121;
 vec3 dust=vec3(step(0.,n));
 float total=alpha+feather*(1.-alpha);
 gl_FragColor=vec4(mix(dust,vec3(1.,.99,.934),feather/max(.001,total)),total);
}`,true);
const vtx=`
varying vec3 vN,vP,vView,vWorld;varying vec2 vUv;
void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 vP=position;vWorld=(modelMatrix*vec4(position,1.)).xyz;
 vN=normalize(normalMatrix*normal);vView=-mv.xyz;vUv=uv;
 gl_Position=projectionMatrix*mv;
}`;
const surface=noise+`
varying vec3 vN,vP,vView,vWorld;varying vec2 vUv;
uniform vec3 seats[24];uniform sampler2D platter;uniform vec3 hue;uniform float kind,pr,t,wt,tm,meal,since;
void main(){
 vec3 n=normalize(vN); vec3 eye=normalize(vView);
 if(!gl_FrontFacing)n=-n;
 float fres=1.-clamp(dot(n,eye),0.,1.);
 vec3 key=normalize(vec3(-.77,.80,.5));
 vec3 h=normalize(eye+key);
 float a=dot(n,key);
 // Fused matte glaze. The fine dots stay still, while the coarser pigment follows the surface.
 float paper=hash(gl_FragCoord.xy)-.5;
 vec2 gritUV=(vWorld.xy+vWorld.z*vec2(.59,.81))*64.;
 float tooth=hash(floor(gritUV))-.5;
 float grain=paper*.75+tooth*.36;
 float chalk=softNoise(gritUV*.18)-.5;
 a+=grain*.083+chalk*.047;
 float shade=smoothstep(-.86,.61,a+grain*.071);
 float rim=pow(fres,2.);
 vec3 base=hue;
 float height=vP.y;
 if(kind==2.){
  base=mix(vec3(1.,.15,.517),vec3(1.,.956,.813),smoothstep(-.55,.91,-height-grain*.12));
  float dent=(1.-smoothstep(.0,.166,abs(vP.x+.065*sin(vP.y*2.8))))*smoothstep(-.72,.71,vP.z);
  base=mix(base,vec3(.83,.02,.184),dent*.38);
 }
 if(kind==3.){
  float v=hash(floor(vUv*vec2(54.,170.)));
  base*=.93+.10*v;
  if(v>.956)base*=.55;
  base=mix(vec3(.36,.089,.06),base,smoothstep(.0,.046,vUv.y+grain*.025));
  base=mix(base,vec3(.23,.105,.099),smoothstep(.947,1.,vUv.y+.032*grain));
 }
 if(kind==4.){
  vec2 p=vec2(vP.x,vP.y);
  float r=length(p);float w=t-wt;
  float ripples=sin(46.*r-5.*t)*.006+sin(60.*r-11.*w)*exp(-w*1.7)*.09;
  float wave=sin(97.*p.y-2.2*t+5.*p.x)*(.011+pr*.031)+ripples;
  float d=length(vec2(p.x-.035*sin(t*.9)-tm+wave,p.y*.57-.028));
  float s=1.-smoothstep(.154,.171,d+grain*.01);
  vec3 water=mix(vec3(.104,.468,.826),vec3(.602,.878,.926),.48+.31*p.y);
  water+=vec3(.22,.16,.105)*exp(-d*3.)+.065*wave;
  water*=1.-.29*smoothstep(.61,.77,r);
  water=mix(water,vec3(1.,.924,.68),s);
  water+=vec3(.22,.116,.047)*exp(-d*5.);
  water+=.081*pow(.5+.5*sin(118.*p.y+2.*sin(6.*p.x+t)),7.)*exp(-d*2.);
  water+=.33*pow(max(0.,cos(46.*r-11.*w)),5.)*exp(-w*1.5)*smoothstep(0.,.16,r);
  float age=t-since;
  float dissolve=smoothstep(.04,1.02,t-meal);
  float shimmer=.018*sin(p.y*81.+t*3.2)+wave*.64;
  float veil=smoothstep(.0,.21,age)*(1.-smoothstep(1.6,2.7,age));
  if(veil>.0){
   vec2 foodUV=vec2(p.x+shimmer,-p.y)*.687/max(.04,1.-dissolve*.95)+.5;
   if(foodUV.x>.001&&foodUV.x<.999&&foodUV.y>.001&&foodUV.y<.999){
    vec4 bite=texture2D(platter,foodUV);
    water=mix(water,bite.rgb+vec3(.1,.12,.11),.86*bite.a*veil*(1.-.9*dissolve));
   }
  }
  float glow=(1.-smoothstep(1.03,2.16,t-meal))*dissolve;
  water+=vec3(.49,.317,.043)*glow*exp(-6.*d*d);
  gl_FragColor=vec4(water,1.);return;
 }
 if(kind==5.){
  float h=clamp(height*2.,0.,1.);
  vec3 f=mix(vec3(1.,1.,.934),vec3(1.,.65,.116),smoothstep(.48,1.,h+fres*.83));
  f=mix(f,vec3(1.,.212,.057),smoothstep(.84,1.39,h+.71*fres));
  gl_FragColor=vec4(f,1.);return;
 }
 if(kind==6.){
  gl_FragColor=vec4(mix(vec3(1.,.216,.062),vec3(1.,.942,.503),max(0.,dot(n,eye))),1.);return;
 }
 if(kind==7.){
  float horizon=smoothstep(1.6,4.7,-vWorld.z);
  vec3 table=mix(vec3(.72,.861,.884),vec3(.825,.823,.965),1.-smoothstep(-2.,1.9,vWorld.z));
  table=mix(table,vec3(1.,.732,.791),horizon*.86);
  table+=vec3(.058,.063,.037)*cos(clamp(vWorld.x*1.05,-3.1,3.1));
  table+=.034*max(0.,sin(vWorld.z*1.32));
  float shade=0.;
  for(int i=0;i<24;i++){
   vec3 seat=seats[i];if(seat.z<.001)break;
   vec2 offset=(vWorld.xz-seat.xy)/seat.z;
   vec2 inner=offset*vec2(1.,1.13),outer=inner-vec2(.19,-.1);
   shade+=.34*(1.-smoothstep(.065,.43,dot(inner,inner)))+.19*(1.-smoothstep(.08,1.31,dot(outer,outer)));
  }
  table=mix(table,vec3(.24,.22,.48),min(.65,shade));
  gl_FragColor=vec4(table+grain*.061+chalk*.017,1.);return;
 }
 if(kind==8.){
  base=mix(base,vec3(.98,.88,.747),.31*softNoise(vP.xz*90.));
 }
 vec3 low=mix(base*vec3(.60,.52,.64),vec3(.29,.22,.41),.14);
 vec3 col=mix(low,base,shade);
 col=mix(col,vec3(1.,.992,.93),.31*smoothstep(.42,1.,a));
 float spec=pow(clamp(dot(n,h),0.,1.),8.5)*.75;
 col+=spec*vec3(.155,.144,.148);
 col+=vec3(.92,.82,.73)*(.1*rim+.10*max(0.,-n.x)*max(0.,n.y));
 col+=vec3(.21,.34,.61)*pow(clamp(dot(n,normalize(vec3(.97,.64,-.18))),0.,1.),6.)*.61;
 if(kind==1.){
  col=mix(base*vec3(.69,.52,.40),base,shade);
  col=mix(col,vec3(1.,.959,.74),.72*pow(max(0.,a),2.5)+.5*spec);
  col+=vec3(.235,.139,.066)*pow(max(.0,dot(n,normalize(vec3(.88,.36,.13)))),6.);
 }
 if(kind==9.){col=mix(base*.80,base,smoothstep(-1.,1.,a));col+=vec3(.16,.12,.14)*spec;}
 if(kind==11.)col+=.13*smoothstep(.7,1.,vUv.y);
 float stipple=grain*(.093+.102*(1.-shade))+chalk*.041;
 float dots=smoothstep(.32,.53,grain)*(.076+.042*rim);
 col+=stipple+dots;
 col=mix(col,vec3(.985,.961,1.),.062*rim+.024*(1.-shade));
 col+=pr*vec3(.039,.022,.009);
 gl_FragColor=vec4(col,1.);
}`;
const shadows={value:Array.from({length:24},()=>V())};
const reflectionSurface=typeof document==='undefined'?null:document.createElement('canvas');
if(reflectionSurface)reflectionSurface.width=reflectionSurface.height=256;
const reflectionTexture=reflectionSurface?new T.CanvasTexture(reflectionSurface):new T.Texture();
const mealStart={value:-9},reflectionStart={value:-10};
const mats=new Map();
function coat(c,k=0){
 let key=c+'-'+k;
 if(mats.has(key))return mats.get(key);
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{hue:{value:rgb(c)},kind:{value:k},pr:prayer,t:clock,wt:waveTime,tm:waterMotion,seats:shadows,platter:{value:k===4?reflectionTexture:null},meal:mealStart,since:reflectionStart},vertexShader:vtx,fragmentShader:surface});
 mats.set(key,m);return m;
}
let density=0;
const smallShapes=[[4,3],[5,4],[6,5],[8,6],[11,7],[14,9]].map(([x,y])=>new T.SphereGeometry(1,x,y));
const shapes=[new T.SphereGeometry(1,7,5),new T.SphereGeometry(1,9,6),new T.SphereGeometry(1,12,8),new T.SphereGeometry(1,24,13)];
function ball(parent,x,y,z,r,h,d,c,k=0){
 const size=max(r,h,d);const shape=density?smallShapes[clamp((size<.1?2:size<.2?3:size<.38?4:6)-density,0,5)]:shapes[size<.082?0:size<.21||lite&&size<.38||size<.32&&h<.12?1:size<.57||lite?2:3];const b=mesh(parent,shape,coat(c,k),x,y,z);b.scale.set(r,h,d);return b;
}
function cyl(parent,x,y,z,r,h,c,k=0,b=r,segments=54){
 return mesh(parent,new T.CylinderGeometry(r,b,h,density?max(4,Math.round(segments*(.62/density))):Math.round(segments*(lite?.53:.8))),coat(c,k),x,y,z)
}
function rod(par,from,to,r,c,k=0,baseR=r){
 let f=V(...from),dir=V(...to).sub(f),mid=f.addScaledVector(dir,.5);
 let b=cyl(par,mid.x,mid.y,mid.z,r,dir.length(),c,k,baseR,18);
 b.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return b;
}
function plate(par,profile,c,k=0,n=100,flute=null){
 let p=profile.map(([x,y])=>new T.Vector2(x,y));
 const g=new T.LatheGeometry(p,density?max(9,Math.round(n*[0,.53,.28,.17][density])):Math.round(n*(lite?.44:.71)));
 if(flute){
  let pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),r=Math.hypot(x,z);
   const [s,t]=flute(Math.atan2(x,z),r,y);
   pos.setXYZ(i,x*s,y+t,z*s);
  }
  g.computeVertexNormals();
 }
 return mesh(par,g,coat(c,k))
}
function path3(par,points,r,c,k=0,closed=false,smooth=true){
 const v=points.map(p=>V(...p));
 const crv=new T.CatmullRomCurve3(v,closed,'catmullrom',smooth?.48:0);
 return mesh(par,new T.TubeGeometry(crv,density?max(6,Math.round(points.length*.86/density)):max(9,Math.round(points.length*(lite?.51:.95))),r,density>=2?3:lite?4:6,closed),coat(c,k))
}
function hoop(par,x,y,z,r,w,c,k=0){
 const m=mesh(par,new T.TorusGeometry(r,w,density>=2?3:lite?4:6,density?[0,24,17,11][density]:lite?28:48),coat(c,k),x,y,z);m.rotation.x=PI/2;return m;
}
const ground=group();
function soft(par,x,y,z,w,h,opacity=.52,col='#3b2966',emit=false){
 const material=new T.ShaderMaterial({uniforms:{c:{value:rgb(col)},o:{value:opacity},e:{value:emit?1:0}},depthWrite:false,transparent:true,vertexShader:vtx,side:T.DoubleSide,
 fragmentShader:`varying vec2 vUv;uniform float o,e;uniform vec3 c;
 void main(){
 float r=length((vUv-.5)*2.);
 float b=e>.5?pow(max(0.,1.-r),2.9):pow(max(0.,1.-r*r),3.45);
 gl_FragColor=vec4(c,o*b);
 }`});
 const g=mesh(par,new T.PlaneGeometry(w*2,h*2),material,x,y,z);
 if(!emit)g.rotation.x=-PI/2;
 g.renderOrder=emit?50:1;
 if(lite&&(emit||opacity<.58))g.visible=false;
 return g;
}
function anchorShade(x,z,w,d){
 soft(ground,x+.3*w,.007,z-.12,w*1.87,d*1.67,.53,'#4954a0');
 soft(ground,x,.009,z,w*1.21,d*1.01,.69,'#26366b');
}
const table=mesh(ground,new T.BoxGeometry(110,7.2,8.28),coat('#7faed4'),0,-3.617,.14);
const surfaceTop=mesh(ground,new T.PlaneGeometry(110,8.58),coat('#bde3df',7),0,0,-.01);
surfaceTop.rotation.x=-PI/2;
rod(ground,[-55,-.035,4.26],[55,-.035,4.26],.045,'#9ecde2');
rod(ground,[-55,-.255,4.275],[55,-.255,4.275],.013,'#b7e4ec');
const ember='#f0582d',gold='#dca955',gilt='#f6c76d';
const altarZ=-3.08,vessel=group(scene,0,0,altarZ);
anchorShade(0,altarZ+.04,1.42,1.25);
const outline=[[.001,.468],[.58,.467],[.737,.49],[.802,.54],[.87,.616],[.967,.751],[1.098,.955],[1.21,1.184],[1.315,1.439],[1.354,1.597],[1.354,1.72],[1.337,1.86],[1.291,2.017],[1.191,2.181],[1.067,2.303],[.926,2.407],[.814,2.451],[.001,2.45]];
plate(vessel,outline,'#ff4f3d',0,140);
for(const [x,z] of [[-.47,.469],[.47,.469],[0,-.711]]){
 cyl(vessel,x,.288,z,.213,.571,gold,1,.12);ball(vessel,x,.06,z,.117,.058,.117,gold,1);soft(ground,x,.014,z+altarZ,.33,.34,.61);
}
plate(vessel,[[.001,2.393],[.825,2.398],[.858,2.427],[.851,2.502],[.868,2.558],[.929,2.669],[.97,2.747],[.98,2.77],[.979,2.804],[.961,2.814],[.869,2.814],[.822,2.788],[.798,2.705],[.675,2.65],[.001,2.63]],gold,1);
hoop(vessel,0,2.794,0,.963,.027,'#f9cc85',1);
hoop(vessel,0,2.452,0,.849,.020,'#d0873f',1);
ball(vessel,0,2.653,0,.811,.124,.811,'#d5c6b1',8);
const seal=group(vessel);
function sealLine(coords,loop=false,smooth=false){
 const pts=[];
 function deliver(x,y){
  let Y=1.57+y*.89;
  let index=outline.findIndex(p=>p[1]>=Y);
  let [r1,y1]=outline[index-1],[r2,y2]=outline[index];
  let r=r1+(r2-r1)*(Y-y1)/(y2-y1);
  pts.push([x,Y,sqrt(max(.04,r*r-x*x))+.021]);
 }
 if(smooth)coords.forEach(x=>deliver(...x));
 else for(let i=0;i<coords.length-1;i++){
  let [a,b]=coords[i],[c,d]=coords[i+1];
  const n=1+Math.ceil(Math.hypot(c-a,d-b)*26);
  for(let j=0;j<n;j++)deliver(a+(c-a)*j/n,b+(d-b)*j/n);
  if(i===coords.length-2)deliver(c,d)
 }
 path3(seal,pts,.018,'#f8bd64',1,loop,true);
}
sealLine(Array.from({length:84},(_,i)=>[.604*cos(TAU*i/84),.604*sin(TAU*i/84)]),true,true);
sealLine([[-.607,0],[.607,0]]);sealLine([[0,-.603],[0,.603]]);
for(const x of [-1,1])for(const y of [-1,1]){
 const ar=Array.from({length:20},(_,i)=>{let a=.238+(PI/2-.476)*i/19;return [cos(a)*.465*x,sin(a)*.465*y]});
 sealLine([...ar,[x*.107,y*.108],ar[0]]);
}
const flameRefs=[],incenseModels=[];
function vapor(par,i){
 const m=new T.ShaderMaterial({uniforms:{t:clock,pr:prayer,u:{value:i}},depthWrite:false,transparent:true,
 vertexShader:vtx,fragmentShader:noise+`
 varying vec2 vUv;uniform float t,pr,u;
 void main(){float h=vUv.y;
 float a=t*.93-9.*h+u*3.;
 float b=t*1.67-13.8*h+u*4.;
 float x=vUv.x-.5-sin(a)*(.04+.129*h)*smoothstep(0.,.15,h)-sin(b)*.025*h;
 float w=(.008+.078*pow(h,.78))*(1.+.26*sin(b));
 float k=exp(-x*x/(w*w))+.52*exp(-pow(abs(x-.65*w-.016*h*sin(b*2.))/(.33*w),2.));
 k*=.74+.5*softNoise(vec2(x*80.+u,h*12.-t));
 k*=smoothstep(.0,.035,h)*(1.-smoothstep(.26,.99,h));
 gl_FragColor=vec4(vec3(1.,.975,.95),k*(.49+.136*pr));}`});
 const plume=mesh(par,new T.PlaneGeometry(2.45,1.86),m);
 plume.renderOrder=30;
 return plume;
}
for(const i of [-1,0,1]){
 const stem=group(),tip=group();
 // Burgundy bamboo, a pair of gilt rings and a powdery sandalwood coating.
 cyl(stem,0,.222,0,.027,.444,'#bd3232',0,.026,20);
 cyl(stem,0,(stickLength+.418)*.5,0,.036,stickLength-.418,'#dbac71',3,.036,24);
 for(const h of [.325,.368])cyl(stem,0,h,0,.029,.019,'#ffd486',1,.029,18);
 ball(tip,0,0,0,.039,.045,.039,ember,6);
 const halo=soft(tip,0,0,.043,.205,.205,.88,'#ff5027',true);
 soft(tip,0,.003,.046,.106,.108,.93,'#fff19e',true);
 const plume=vapor(tip,i);
 incenseModels.push({stem,tip,plume,halo});
}
for(const s of [-1,1]){
 let x=lampX*s,z=lampZ;
 const g=group(scene,x,0,z);anchorShade(x,z,.5,.55);
 plate(g,[[.001,.003],[.271,.003],[.339,.025],[.342,.186],[.319,.218],[.001,.232]],'#f05845');
 cyl(g,0,.559,0,.106,.702,'#e3bc7b',1,.122);
 plate(g,[[.001,.82],[.142,.873],[.239,.916],[.305,1.004],[.366,1.124],[.403,1.264],[.388,1.292],[.361,1.293],[.323,1.204],[.001,1.12]],'#efbc6c',1);
 hoop(g,0,1.281,0,.389,.016,'#ffe4a4',1);
 cyl(g,0,2.53,0,.211,2.68,s<0?'#bf9bf9':'#85c6fc',11);
 cyl(g,0,3.87,0,.213,.021,s<0?'#f3d9fe':'#e1f1ff');
 rod(g,[0,3.872,0],[0,4.04,0],.014,'#783424');
 const fl=group(g,0,3.937,0);fl.userData.moving=true;
 plate(fl,[[.001,0],[.05,.017],[.103,.079],[.133,.17],[.128,.244],[.098,.352],[.039,.465],[.001,.562]],'#ffbc53',5,32);
 let n=soft(g,0,4.165,.16,.59,.816,.7,'#ff8054',true);
 soft(g,0,3.913,.17,.27,.16,.55,'#ffd587',true);
 flameRefs.push({fl,n,s});
}
const wBowl=group(scene,0,0,3.55);wBowl.scale.setScalar(.77);
anchorShade(0,3.55,.68,.55);
// The folded paper and the bowl must move independently.
const card=group(scene,0,0,3.75);card.rotation.y=PI/4;
mesh(card,new T.BoxGeometry(.77,.023,.77),coat(paperRed,9),0,.017,0);
plate(wBowl,[[.001,.042],[.379,.042],[.446,.059],[.479,.099],[.636,.152],[.736,.248],[.818,.396],[.839,.492],[.825,.529],[.801,.533],[.77,.506],[.731,.362],[.001,.3]],'#c4ecd9');
hoop(wBowl,0,.514,0,.813,.024,'#f8f0d5');
const water=mesh(wBowl,new T.CircleGeometry(.774,90),coat('#4994d7',4),0,.448,0);
water.rotation.x=-PI/2;
