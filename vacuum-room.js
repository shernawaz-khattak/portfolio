// A small virtual room for the embedded vacuum demonstration.
// Furniture, dust, travel and collision checks all use the same floor coordinates.
window.vacuumRoom=(()=>{
'use strict';
const cols=16,rows=8,step=50,dock=cols*6;
const xy=i=>[(i%cols+.5)*step,(Math.floor(i/cols)+.5)*step];
const fixed=[[4,0,6,2],[5,3,4,2],[0,1,2,4],[13,0,3,2],[14,5,2,3],[3,7,4,1],[10,7,1,1]];
const stools=[61,91,36,99];
const initialDust=[19,10,12,27,34,40,46,52,60,67,73,77,82,86,89,93,100,103,108,114,120,125];
function newRoom(){
  return {i:dock,angle:0,turn:0,progress:0,next:null,route:[],stool:0,returning:false,
    running:false,suction:true,seen:new Set(),dust:new Set(initialDust),total:initialDust.length,
    trail:[dock],tip:'',last:null};
}
function blocked(s,n){
  if(n<0||n>=rows*cols||stools[s.stool]===n)return true;
  const x=n%cols,y=Math.floor(n/cols);
  return fixed.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);
}
function neighbours(s,n){
  return [n+1,n+cols,n-1,n-cols].filter(k=>!blocked(s,k)&&Math.abs(k%cols-n%cols)<=1);
}
function plan(s){
  const todo=[s.i],prev=new Map([[s.i,-1]]);
  for(const n of todo){
    if(s.returning?n===dock:s.dust.has(n)&&(s.suction||!s.seen.has(n))){
      const route=[];
      for(let k=n;k!==s.i;k=prev.get(k))route.unshift(k);
      return route;
    }
    for(const next of neighbours(s,n)){
      if(!prev.has(next)){prev.set(next,n);todo.push(next)}
    }
  }
  return null;
}
function collect(s){
  if(!s.dust.has(s.i))return;
  if(s.suction)s.dust.delete(s.i);
  else s.seen.add(s.i);
}
function pick(s){
  collect(s);
  if(!s.dust.size)s.returning=true;
  let path=plan(s);
  if(!path&&!s.suction&&!s.returning){s.returning=true;path=plan(s)}
  if(!path||!path.length){
    s.running=false;
    s.tip=!path?'Path blocked. Move the stool to try again.':s.dust.size?'Docked. Start a new pass when ready.':'All patches collected. Docked.';
    s.returning=false;s.route=[];return;
  }
  s.route=path;
  s.next=path[0];
  const [x,y]=xy(s.i),[u,v]=xy(s.next);
  const delta=Math.atan2(v-y,u-x)-s.angle;
  s.turn=Math.atan2(Math.sin(delta),Math.cos(delta));
}
function tick(s,dt){
  if(!s.running)return;
  if(s.next===null)pick(s);
  if(!s.running)return;
  if(Math.abs(s.turn)>.001){
    const delta=Math.sign(s.turn)*Math.min(Math.abs(s.turn),dt*7);
    s.angle+=delta;s.turn-=delta;return;
  }
  s.progress=Math.min(1,s.progress+dt*3.2);
  if(s.progress===1){
    s.i=s.next;s.progress=0;s.next=null;
    s.trail.push(s.i);
    if(s.trail.length>42)s.trail.shift();
    pick(s);
  }
}
function moveStool(s){
  for(let i=1;i<stools.length;i++){
    const next=(s.stool+i)%stools.length;
    if([s.i,s.next].includes(stools[next])||s.dust.has(stools[next]))continue;
    s.stool=next;s.route=s.next===null?[]:[s.next];
    s.tip='Stool moved. The next turn uses the new layout.';return;
  }
  s.tip='The other stool positions are occupied.';
}
function addDust(s,k){
  if(blocked(s,k)||k===dock||k===s.i||k===s.next||s.dust.has(k)){
    s.tip='Choose an empty area of floor.';return;
  }
  s.dust.add(k);s.seen.delete(k);s.total++;s.returning=false;
  s.tip='Dust added.';s.route=s.next===null?[]:[s.next];
}
function action(s,key){
  s.tip='';
  if(key==='run'){
    if(!s.running&&s.i===dock&&s.next===null){s.seen.clear();s.returning=false}
    s.running=!s.running;
  }else if(key==='motor'){
    s.suction=!s.suction;s.seen.clear();
    if(s.dust.size)s.returning=false;
    s.route=s.next===null?[]:[s.next];
  }else if(key==='stool')moveStool(s);
  else if(key==='dust'){
    const empty=Array.from({length:128},(_,i)=>i).filter(i=>!blocked(s,i)&&i!==dock&&![s.i,s.next,...stools].includes(i)&&!s.dust.has(i));
    if(empty.length)addDust(s,empty[Math.floor(Math.random()*empty.length)]);
    else s.tip='All open spots are occupied.';
  }else if(key==='dock'){
    s.returning=true;s.running=true;s.route=s.next===null?[]:[s.next];
  }
}
function brush(c){
  function box(x,y,w,h,r,color){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
  }
  function disk(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  }
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function shadow(fn){
    c.save();c.shadowColor='#33190066';c.shadowBlur=15;c.shadowOffsetY=8;fn();c.restore();
  }
  function plant(x,y,r){
    shadow(()=>disk(x,y,r,'#b56b4a'));disk(x,y,r-3,'#533f2c');
    for(let i=0;i<12;i++){
      c.save();c.translate(x,y);c.rotate(i*2.4);
      const size=r*(i<6?1:.67);
      c.beginPath();c.ellipse(size*.55,0,size*.7,size*.28,0,0,Math.PI*2);
      c.fillStyle=grad(0,-size*.28,0,size*.28,'#2a694d','#4d9167','#2b6649');c.fill();c.restore();
    }
  }
  function room(){
    let seed=19;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const wood=['#dfb98d','#e8c69b','#e5bf92','#e9c89d','#e4be92','#dfb585'];
    box(0,0,800,400,0,'#bc966e');
    for(let j=0;j<16;j++){
      for(let x=-((j*59)%188);x<800;x+=188){
        const y=j*25;
        box(x,y,187,24,0,wood[Math.floor(rand()*wood.length)]);
        for(let k=0;k<10;k++)box(x+rand()*95,y+rand()*22,16+rand()*70,rand()+.3,.3,k%2?'#744c1b0b':'#fffff219');
      }
    }
    // Woven rug and binding.
    box(160,112,397,202,10,'#fff0d0');box(166,118,385,190,7,'#7eaba3');
    box(175,127,367,172,4,'#a9c5b7');box(178,130,361,166,2,'#89ada4');
    for(let i=0;i<23;i++)box(183+15.8*i,131,1,164,0,'#faffef35');
    for(let i=0;i<11;i++)box(180,133+i*16,357,1,0,'#faffef35');
    // Sofa, piping and cushions.
    shadow(()=>box(205,5,290,90,15,'#173f43'));
    const upholstery=grad(0,28,0,95,'#245259','#447b79','#275a5b');
    for(let i=0;i<3;i++)box(228+82*i,22,80,66,9,upholstery);
    box(207,6,286,27,12,grad(0,6,0,32,'#327072','#57928b','#2a5959'));
    for(const x of [208,473])box(x,19,19,72,8,grad(x,0,x+19,0,'#2f6766','#498985','#306366'));
    for(const [x,angle,col] of [[260,.2,'#f5d197'],[444,-.28,'#f2e8d2']]){
      c.save();c.translate(x,48);c.rotate(angle);shadow(()=>box(-18,-16,36,34,6,col));box(-14,-12,28,26,4,'#ffffff25');c.restore();
    }
    // Low table with books, cup and plant.
    shadow(()=>box(255,155,190,90,18,'#745035'));
    box(256,155,188,86,17,grad(256,155,444,241,'#9a6243','#b58158','#92593c'));
    for(let i=0;i<9;i++)box(269,163+i*8,161,.8,.2,'#622f1c25');
    c.save();c.translate(306,196);c.rotate(-.18);box(-22,-22,48,53,3,'#e4c686');box(-23,-25,42,49,3,'#20474d');box(-16,-17,28,2,1,'#ffdfa3');box(-16,-11,20,1,0,'#ffdfa3');c.restore();
    disk(366,208,13,'#744630');disk(366,206,12,'#e2d0b5');disk(366,206,8,'#fffffa');disk(366,206,6,'#654530');plant(410,183,15);
    // Sideboard and armchair.
    shadow(()=>box(5,55,90,190,9,'#70462c'));box(6,55,86,186,8,'#9b6841');
    for(let i=0;i<3;i++)box(13,62+i*59,70,53,3,'#b9855d');
    plant(47,90,22);
    for(let i=0;i<5;i++)box(29+i*10,191,8,34,1,['#294958','#ecd5ac','#b05841','#f5c579','#34675e'][i]);
    shadow(()=>box(655,5,140,90,15,'#ab6131'));box(672,16,106,73,12,'#d08b55');box(658,8,134,22,9,'#e5a067');
    for(const x of [657,776])box(x,20,17,69,8,'#cd8249');
    shadow(()=>box(705,255,90,140,7,'#976747'));box(710,257,80,131,5,'#b77c51');
    plant(750,303,34);plant(755,364,18);plant(526,375,18);
    shadow(()=>box(154,355,192,40,5,'#91613f'));box(158,356,184,32,4,'#ab784e');
    box(172,362,155,15,4,'#203334');box(205,380,90,3,1,'#624432');
    box(0,0,800,5,0,'#5444337a');box(0,395,800,5,0,'#5444337a');
    box(0,0,5,400,0,'#5444337a');box(795,0,5,400,0,'#5444337a');
    shadow(()=>box(3,296,18,58,5,'#18282c'));box(7,316,4,18,2,'#75ffd1');
  }
  function robot(x,y,angle,active,spin){
    c.save();c.translate(x,y);c.rotate(angle);
    if(active){
      c.fillStyle='#2beab43a';c.beginPath();c.moveTo(0,0);c.arc(0,0,42,-.67,.67);c.fill();
      c.strokeStyle='#18836b';c.lineWidth=1.5;c.beginPath();c.arc(0,0,42,-.67,.67);c.stroke();
    }
    shadow(()=>disk(0,0,22,'#283438'));
    for(const y of [-13,13]){
      c.save();c.translate(12,y);c.rotate(spin);
      for(let j=0;j<3;j++){c.rotate(Math.PI*2/3);box(0,-1,11,2,1,'#283438')}
      c.restore();
    }
    disk(0,0,20,grad(-13,-20,15,20,'#ffffff','#f3f4f2','#b3c0c1'));
    disk(0,0,17.5,'#adb8bb');disk(0,0,16.5,'#f4f7f6');
    box(15,-6,3,12,1.5,'#21353c');
    disk(-5,0,8,'#bec4c6');disk(-5,0,6.5,'#32484d');disk(-5,0,4,'#122a30');
    box(6,-6,4,12,2,'#35474c');disk(8,-2,1.3,active?'#5dffcb':'#ffce7b');c.restore();
  }
  function draw(s,layer,cover=false){
    c.drawImage(layer,0,0,800,400);
    const [sx,sy]=xy(stools[s.stool]);
    shadow(()=>disk(sx,sy,22,'#714434'));disk(sx,sy,20,'#d79750');disk(sx,sy,15,'#e8ae65');
    function track(list,color,width,dash){
      c.save();c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();
      list.forEach(n=>c.lineTo(...xy(n)));c.stroke();c.restore();
    }
    track(s.trail,'#fffff640',36,[]);
    track([s.i,...s.route],'#145c51cc',2.3,[4,6]);
    for(const n of s.dust){
      const [x,y]=xy(n);
      for(let i=0;i<10;i++){
        const r=3+(i*7+n)%12,ang=(n+2.4*i);
        disk(x+r*Math.cos(ang),y+r*Math.sin(ang),1.2+(i%4)*.45,i%3===0?'#834b22':'#684529b5');
      }
    }
    const [x,y]=xy(s.i),[u,v]=xy(s.next??s.i);
    robot(x+(u-x)*s.progress,y+(v-y)*s.progress,s.angle,(s.running||cover)&&s.suction,(s.running&&s.suction)?s.progress*6.28:0);
    if(cover){
      box(15,16,222,41,20,'#0c2b30ec');disk(38,36,5,'#83edcb');c.fillStyle='#f7f7ee';c.font='600 20px sans-serif';c.fillText('Room simulation',53,43);
    }
  }
  return {room,draw};
}
function scene(el){
  const canvas=document.createElement('canvas'),layer=document.createElement('canvas');
  canvas.width=layer.width=1200;canvas.height=layer.height=600;
  const c=canvas.getContext('2d'),b=layer.getContext('2d');
  c.scale(1.5,1.5);b.scale(1.5,1.5);
  brush(b).room();
  const painter=brush(c);
  el.replaceChildren(canvas);
  return {canvas,paint:(state,cover)=>painter.draw(state,layer,cover)};
}
function poster(el){
  const s=newRoom();
  s.i=104;s.angle=0;s.trail=[96,97,98,99,100,101,102,103,104];
  for(const n of s.trail)s.dust.delete(n);
  s.route=plan(s);
  scene(el).paint(s,true);
}
function mount(p,el){
  el.innerHTML=`<div class="vac-sim">
    <div class="vac-caption"><strong>Room simulation</strong><button type="button" data-vac="reset">Reset</button></div>
    <div class="work-art vac-floor" aria-label="Virtual room with furniture and dust. Tap a free spot to add dust." role="img"></div>
    <div class="vac-readout"><strong class="vac-count"></strong><progress aria-label="Dust collected"></progress><span class="vac-state"></span></div>
    <div class="vac-controls">
      <button type="button" data-vac="run">Start cleaner</button>
      <button type="button" data-vac="motor">Turn suction off</button>
      <button type="button" data-vac="stool">Move stool</button>
      <button type="button" data-vac="dust">Add dust</button>
      <button type="button" data-vac="dock">Return to dock</button>
    </div>
    <p class="vac-tip" role="status"></p>
    <p class="lab-note">${p.scope}</p></div>`;
  let s=newRoom(),paused=false,id=0,last=0;
  const $=q=>el.querySelector(q),ui=scene($('.vac-floor'));
  function write(q,text){const e=$(q);if(e.textContent!==text)e.textContent=text}
  function render(){
    ui.paint(s);
    const count=s.total-s.dust.size;
    write('.vac-count',`${count} of ${s.total} collected`);
    $('progress').max=s.total;$('progress').value=count;
    write('.vac-state',s.running?(s.returning?'Returning':s.suction?'Cleaning':'Suction off'):s.i===dock&&s.next===null?'Docked':'Paused');
    write('[data-vac="run"]',s.running?'Pause cleaner':s.next!==null?'Resume cleaner':'Start cleaner');
    write('[data-vac="motor"]',s.suction?'Turn suction off':'Turn suction on');
    $('[data-vac="run"]').disabled=!s.dust.size&&s.i===dock&&s.next===null;
    $('[data-vac="dock"]').disabled=s.returning||(s.i===dock&&s.next===null);
    write('.vac-tip',s.tip||'Tap the floor to scatter dust, or move the round stool to change the route.');
  }
  function frame(time){
    id=0;
    if(!s.running||paused)return;
    tick(s,last?Math.min(.05,(time-last)/1000):.01);last=time;render();
    if(s.running)id=requestAnimationFrame(frame);
  }
  function sync(){
    if(id)cancelAnimationFrame(id);
    id=0;last=0;
    if(!paused){render();if(s.running)id=requestAnimationFrame(frame)}
  }
  $('.vac-controls').parentElement.addEventListener('click',e=>{
    const key=e.target.closest('button')?.dataset.vac;
    if(!key)return;
    if(key==='reset')s=newRoom();else action(s,key);
    sync();
  });
  ui.canvas.addEventListener('click',e=>{
    const b=ui.canvas.getBoundingClientRect();
    const col=Math.floor(cols*(e.clientX-b.left)/b.width),row=Math.floor(rows*(e.clientY-b.top)/b.height);
    addDust(s,row*cols+col);sync();
  });
  sync();
  return {dispose(){paused=true;sync()},setPaused(value){paused=value;sync()}};
}
return {mount,poster};
})();
