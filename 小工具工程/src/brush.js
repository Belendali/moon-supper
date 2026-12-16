// The canvas stays in 960-unit paper coordinates, even while the keyboard resizes.
// Only the active sentence needs paths. Finished strokes stay on the same canvas.
const brushView=q('.ink-trace'),brushLayer=document.createElement('canvas');
brushLayer.width=960;brushLayer.height=320;
const inkContext=brushLayer.getContext('2d'),inkDisplay=brushView.getContext('2d');
// Explicitly downsample the strokes to physical pixels. CSS scaling alone can
// drop the hairline ends of strokes on a small, low-density screen.
function showInk(){
 const w=Math.min(960,Math.round(paper.size*(window.devicePixelRatio||1)));
 if(!w)return;
 if(brushView.width!==w){
  brushView.width=w;brushView.height=Math.round(w/3);
 }
 inkDisplay.clearRect(0,0,w,brushView.height);
 inkDisplay.imageSmoothingEnabled=true;
 if('imageSmoothingQuality' in inkDisplay)inkDisplay.imageSmoothingQuality='high';
 inkDisplay.drawImage(brushLayer,0,0,w,brushView.height);
}
const brushDigits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const wetInk='#29181b';
let brushRun=null;
function inkRows(value){
 const parts=value.trim().split('\n').map(row=>Array.from(row.trim()));
 if(parts.length>1)return parts; // Intentional pauses in presets.
 const line=parts[0],rows=[];
 let count=Math.max(1,Math.ceil(line.length/10));
 while(count>1){
  const mid=Math.ceil(line.length/count);
  let split=mid;
  for(const k of [mid,mid-1,mid+1,mid-2,mid+2]){
   if(k<=10&&line.length-k<=(count-1)*10&&/[，、。！？；,!?]/.test(line[k-1])){split=k;break}
  }
  rows.push(line.splice(0,split));
  count--;
 }
 rows.push(line);
 return rows;
}
function strokeGuide(code){
 const pts=[];
 let length=0;
 for(let i=0;i<code.length;i+=2){
  const x=brushDigits.indexOf(code[i])*4,y=brushDigits.indexOf(code[i+1])*4;
  const last=pts[pts.length-1];
  if(last){
   if(last.x===x&&last.y===y)continue;
   length+=Math.hypot(x-last.x,y-last.y);
  }
  pts.push({x,y,length});
 }
 return {pts,length};
}
// Joined letters share a baseline. Keep a whole word together when there is
// space, then sweep a slanted ink edge over each line of the script.
const scriptFont='MoonScript, "Snell Roundhand", Georgia, serif';
if(document.fonts&&document.fonts.load)document.fonts.load('100px MoonScript').catch(()=>{});
function usesScript(value){
 return Array.from(value).length>24||(/[a-zA-ZÀ-ɏ]/.test(value)&&!/[㐀-鿿]/.test(value));
}
function scriptLines(text){
 const c=inkContext;
 c.font='100px '+scriptFont;
 const widths=new Map();
 const width=line=>{
  if(!widths.has(line))widths.set(line,c.measureText(line).width);
  return widths.get(line);
 };
 // Try the possible line breaks on this short slip. Prefer a little less
 // ink per line to an orphan word, and leave room for long descenders.
 const letters=Array.from(text.replace(/\s+/g,' '));
 const splits=[];
 for(let i=1;i<letters.length;i++)if(letters[i]===' ')splits.push(i);
 const line=(a,b)=>letters.slice(a,b).join('').trim();
 let best=-Infinity,layout;
 function score(lines){
  const lengths=lines.map(width),longest=Math.max(...lengths,1);
  const size=Math.min(116,74800/longest,304/(1.25*lines.length));
  const weight=size-10*(lines.length-1)-9*(1-Math.min(...lengths)/longest);
  if(weight>best){best=weight;layout={lines,size}}
 }
 score([letters.join('')]);
 for(const a of splits){
  score([line(0,a),line(a)]);
  for(const b of splits)if(b>a)score([line(0,a),line(a,b),line(b)]);
 }
 // A single long name or an unspaced phrase still has to fit on the paper.
 if(layout.size<50){
  for(const rows of [2,3]){
   const n=Math.ceil(letters.length/rows);
   score(Array.from({length:rows},(_,i)=>line(n*i,n*(i+1))));
  }
 }
 let at=0;
 const steps=layout.lines.map((ch,i)=>{
  const size=layout.size,w=width(ch)*size/100;
  const y=160+(i-(layout.lines.length-1)/2)*size*1.25;
  const item={script:true,ch,size,x:480-w*.5,y,w,at,duration:Math.max(w,80)};
  at+=item.duration+72;
  return item;
 });
 return {steps,total:at-72};
}
function planInk(value){
 if(usesScript(value))return scriptLines(value);
 const rows=inkRows(value),steps=[];
 const size=Math.min(rows.length===1?116:rows.length===2?88:80,686/Math.max(1,...rows.map(line=>line.length)));
 let at=0;
 rows.forEach((row,r)=>{
  const y=160+(r-(rows.length-1)*.5)*size*(rows.length===3?1.37:1.46)-size*.5;
  row.forEach((ch,i)=>{
   const x=480+(i-(row.length-1)*.5)*size*1.06-size*.5;
   const guides=typeof moonLines!=='undefined'&&moonLines[ch];
   const outlines=typeof moonShapes!=='undefined'&&moonShapes[ch];
   const strokes=guides?guides.split(' '):[''];
   const width=Math.max(11,19-strokes.length*.41)+(size<78?1.7:0);
   for(let j=0;j<strokes.length;j++){
    const {pts,length}=strokeGuide(strokes[j]);
    let form=null;
    if(outlines&&typeof Path2D==='function'){
     try{form=new Path2D(outlines[j])}catch(e){}
    }
    const duration=guides?.32+Math.sqrt(length/125):1.7;
    steps.push({ch,x,y,size,pts,length,form,width,at,duration});
    at+=duration+.13;
   }
   // A brief lift of the brush between characters, longer at a new line.
   at+=i===row.length-1?2:1.13;
  });
 });
 return {steps,total:at-2.13};
}
function brushPoint(path,d){
 const pts=path.pts;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i];
  if(d>b.length)continue;
  const f=(d-a.length)/(b.length-a.length);
  return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
 }
 return pts[pts.length-1];
}
// Extra characters without a stored outline use a tapered nib along their own strokes.
function pressNib(c,s,until){
 const start=s.pts[0],end=s.pts[s.pts.length-1];
 const dot=s.length<43,fall=end.y-start.y>20,dx=end.x-start.x;
 const thin=fall&&dx<8&&s.length>65;
 const count=Math.ceil(until/3);
 for(let i=0;i<=count;i++){
  const d=Math.min(i*3,until),u=d/(s.length||1),p=brushPoint(s,d);
  let w=dot?.46+.73*Math.sin(u*2.47):.93+.13*Math.cos(u*8-1);
  if(!dot){
   w*=.36+.64*Math.min(1,u*6);
   if(thin)w*=Math.max(.1,1-u*u*u);
   else if(fall&&dx>25)w*=(.67+.77*u)*Math.min(1,(1-u)*5+.1);
  }
  c.beginPath();c.ellipse(p.x,p.y,s.width*w*.46,s.width*w*.56,-.64,0,Math.PI*2);c.fill();
 }
}
function drawInkStep(s,part){
 const c=inkContext;
 c.save();
 if(s.script){
  if(part<1){
   const x=s.x-24+(s.w+60)*part;
   c.beginPath();c.moveTo(0,0);c.lineTo(x+34,0);c.lineTo(x-34,320);c.lineTo(0,320);c.clip();
  }
  c.font=s.size+'px '+scriptFont;c.fillStyle=wetInk;
  c.textBaseline='alphabetic';c.textAlign='center';
  c.fillText(s.ch,480,s.y+s.size*.295);
  c.restore();return;
 }
 c.translate(s.x,s.y);c.scale(s.size/256,s.size/256);
 c.fillStyle=c.strokeStyle=wetInk;c.lineCap=c.lineJoin='round';
 // Slow at the press and lift, with a faster sweep through the middle.
 const u=part*(.54+.46*part*(3-2*part)),d=s.length*u;
 if(!s.pts.length){
  // Punctuation, Latin text and characters outside the stroke font stay legible.
  if(part<1){
   c.beginPath();c.moveTo(-30,-30);c.lineTo(-30+350*u,-30);
   c.lineTo(-90+350*u,290);c.lineTo(-30,290);c.clip();
  }
  c.textBaseline='middle';c.textAlign='center';
  c.font='600 246px "Kaiti SC","STKaiti","KaiTi","Songti SC",serif';
  c.fillText(s.ch,128,132,254);
 }else if(!s.form){
  pressNib(c,s,d);
 }else if(part>=1){
  c.fill(s.form);c.lineWidth=s.size<80?5.4:3.9;c.stroke(s.form);
 }else{
  // Clip to this single stroke: a crossing must not expose a later stroke.
  c.clip(s.form);
  c.beginPath();c.moveTo(s.pts[0].x,s.pts[0].y);
  for(const p of s.pts){if(p.length>d)break;c.lineTo(p.x,p.y)}
  const tip=brushPoint(s,d);
  c.lineTo(tip.x,tip.y);c.lineWidth=36+9*Math.sin(u*3.14);c.stroke();
 }
 c.restore();
}
function leaveInk(){
 brushRun=null;
 letter.classList.remove('penned');
}
function inkTo(position){
 const run=brushRun;
 if(!run)return;
 let changed=false;
 while(run.cursor<run.steps.length){
  const s=run.steps[run.cursor],part=(position-s.at)/s.duration;
  if(part<=0)break;
  drawInkStep(s,Math.min(1,part));
  changed=true;
  if(part<1)break;
  run.cursor++;
 }
 if(changed)showInk();
 if(run.cursor<run.steps.length)return;
 brushRun=null;
 if(run.fold)beginFold();
}
function writeInk(animate,arrival=false){
 leaveInk();
 const text=words.value.trim();
 if(!text||step||paper.state!=='open'||document.activeElement===words)return;
 inkContext.clearRect(0,0,brushLayer.width,brushLayer.height);
 showInk();
 brushRun=planInk(text);
 const n=Array.from(text).length;
 const duration=Math.min(3450,1250+210*n)+(arrival?290:0);
 Object.assign(brushRun,{cursor:0,elapsed:arrival?-250:0,prev:0,duration,fold:false,custom:category<0});
 letter.classList.add('penned');
 if(reduced||!animate)inkTo(Infinity);
}
function advanceInk(now){
 const run=brushRun;if(!run)return;
 if(run.prev)run.elapsed+=Math.min(65,now-run.prev)*(run.fold?1.85:1);
 run.prev=now;
 if(run.elapsed>0)inkTo(run.elapsed/run.duration*run.total);
}
