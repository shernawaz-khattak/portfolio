// Four-wheel manual vacuum. Coordinates are on the floor, projected into the
// same oblique camera as the 120 views of the physical build in vacuum-angles.
window.vacuumRoom=(()=>{
'use strict';
const PI=Math.PI, TAU=2*PI, W=800, H=424, tilt=.76, depth=H/tilt, unit=17.5, reach=5.755*unit;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function randomSequence(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function intake(s){
  return [s.x-Math.sin(s.a)*reach,s.y+Math.cos(s.a)*reach];
}
function newRun(){
  const s={x:553,y:203,a:39*PI/180,suction:true,scraps:[],total:0,picked:0,edge:false};
  const rng=randomSequence(7236);
  // A strip of torn paper in front of the nozzle, with two smaller clusters
  // to the sides. All the scraps can be reached from the floor.
  for(const [x,y,n,range] of [[450,315,5,13],[404,370,7,32],[345,439,6,38],[216,330,5,33],[593,403,5,42]]){
    for(let j=0;j<n;j++){
      const a=j*2.4, r=range*Math.sqrt(j/n);
      s.scraps.push({x:x+r*Math.cos(a),y:y+r*Math.sin(a),a:rng()*TAU,
        size:6+rng()*7,shape:Math.floor(rng()*4),ink:Math.floor(rng()*4),pull:0});
    }
  }
  s.total=s.scraps.length;
  return s;
}
function step(s,drive,turn,dt){
  const prev=[s.x,s.y];
  const omega=turn*(drive?1.48:2.32);
  const velocity=drive*(turn?111:183);
  const mid=s.a+.5*omega*dt;
  s.a=(s.a+omega*dt+TAU)%TAU;
  const dx=-Math.sin(mid)*velocity*dt,dy=Math.cos(mid)*velocity*dt;
  // Keep the entire chassis and hose on the test floor. A pivot at an edge
  // has enough clearance to turn back towards the paper.
  const cx=Math.cos(s.a),sy=Math.sin(s.a);
  const rx=Math.abs(cx)*50+Math.abs(sy)*70, ry=Math.abs(cx)*70+Math.abs(sy)*50;
  const fx=-sy*reach, fy=cx*reach;
  const top=91+Math.abs(cx)*60+Math.abs(sy)*36;
  s.x=clamp(s.x+dx,Math.max(rx,15-fx)+2,W-Math.max(rx,15+fx)-2);
  s.y=clamp(s.y+dy,Math.max(top,15-fy)+2,depth-Math.max(ry,15+fy)-2);
  s.edge=!!drive && Math.hypot(s.x-prev[0]-dx,s.y-prev[1]-dy)>.001;
  const [hx,hy]=intake(s);
  let pulling=false;
  for(let i=s.scraps.length-1;i>=0;i--){
    const p=s.scraps[i], dist=Math.hypot(p.x-hx,p.y-hy);
    if(!s.suction || dist>38){p.pull=0;continue}
    if(dist<12){
      s.scraps.splice(i,1);s.picked++;
      continue;
    }
    // Airflow gets stronger as a scrap approaches the opening.
    const k=Math.min(1,(172+6*(38-dist))*dt/dist);
    p.x+=(hx-p.x)*k;p.y+=(hy-p.y)*k;
    p.a+=dt*5;p.pull=(38-dist)/26;pulling=true;
  }
  return pulling;
}
function polygon(c,points,fill){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fillStyle=fill;c.fill();
}
function floorLayer(){
  const canvas=document.createElement('canvas');
  canvas.width=2*W;canvas.height=2*H;
  const c=canvas.getContext('2d'),rng=randomSequence(48);
  c.scale(2,2);
  const ground=c.createLinearGradient(30,0,750,H);
  ground.addColorStop(0,'#bb8569');ground.addColorStop(.43,'#cc997a');ground.addColorStop(1,'#b57f62');
  c.fillStyle=ground;c.fillRect(0,0,W,H);
  c.save();c.translate(180,32);c.rotate(.132);
  for(let i=-1;i<6;i++)for(let j=-1;j<4;j++){
    const x=i*183,y=j*192;
    c.fillStyle='rgba(92,46,32,.13)';c.fillRect(x,y,182,1.1);c.fillRect(x,y,1,192);
    c.fillStyle='rgba(255,238,218,.23)';c.fillRect(x+1,y+1,181,.8);c.fillRect(x+1,y+1,.8,191);
    c.fillStyle=rng()<.5?'#f2c5ac0b':'#40120008';c.fillRect(x+2,y+2,181,190);
  }
  c.restore();
  const mat=c.createLinearGradient(60,85,758,421);
  mat.addColorStop(0,'#ff8e47');mat.addColorStop(.57,'#ff7536');mat.addColorStop(1,'#ed6229');
  c.shadowBlur=7;c.shadowOffsetY=3;c.shadowColor='#6933165c';
  polygon(c,[[123,90],[777,151],[694,436],[34,377]],mat);
  c.shadowColor='transparent';
  c.beginPath();c.moveTo(35,376);c.lineTo(123,90);c.lineTo(777,151);c.strokeStyle='#ffcf9b77';c.lineWidth=1.25;c.stroke();
  const vignette=c.createRadialGradient(405,206,105,405,206,463);
  vignette.addColorStop(0,'#fff0ce0d');vignette.addColorStop(1,'#5921092b');
  c.fillStyle=vignette;c.fillRect(0,0,W,H);
  const im=c.getImageData(0,0,canvas.width,canvas.height),d=im.data;
  for(let i=0;i<d.length;i+=4){
    const delta=(rng()-.5)*9;
    d[i]+=delta;d[i+1]+=delta;d[i+2]+=delta;
  }
  c.putImageData(im,0,0);
  return canvas;
}
const tears=[
  [[-1,-.46],[.55,-.26],[1,.38],[-.8,.5]],
  [[-.95,.48],[-.44,-.68],[1,.17]],
  [[-1,-.28],[.85,-.32],[.6,.13],[-.85,.22]],
  [[-.83,-.41],[.2,-.55],[.24,-.28],[.89,-.3],[.58,.42],[-.47,.69]]
];
const papers=['#f8fcff','#c9d6e6','#fff9f3','#e0ecfa'];
function scrap(c,p){
  c.save();c.translate(p.x,p.y*tilt);c.rotate(p.a);
  const size=p.size*(1-p.pull*.45);
  c.scale(size,size);
  c.save();c.translate(.1,.21);polygon(c,tears[p.shape],'#76361052');c.restore();
  polygon(c,tears[p.shape],papers[p.ink]);
  polygon(c,[tears[p.shape][0],tears[p.shape][1],[0,0]],'#afbdd287');
  c.restore();
}
function paintGroundShadow(c,s){
  c.save();c.translate(s.x,s.y*tilt);c.scale(1,tilt);c.rotate(s.a);
  const shade=(x,y,w,h,alpha)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const grad=c.createRadialGradient(0,0,.12,0,0,1);
    grad.addColorStop(0,'rgba(54,20,10,'+alpha+')');grad.addColorStop(1,'#391a0900');
    c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
  };
  shade(4,3,98,115,.35);
  shade(0,0,77,98,.43);
  for(const x of [-44,44])for(const y of [-38,38])shade(x,y,19,30,.6);
  shade(0,reach,22,22,.45);
  c.restore();
}
// Small vector fallback for an interrupted image download.
function outline(c,s){
  c.save();c.translate(s.x,s.y*tilt);c.scale(1,tilt);c.rotate(s.a);
  c.fillStyle='#242528';
  for(const x of [-45,45])for(const y of [-38,38])c.fillRect(x-9,y-19,18,38);
  c.fillStyle='#ee501a';c.fillRect(-36,-64,72,128);
  c.fillStyle='#ffdf4a';c.beginPath();c.arc(0,17,16,0,TAU);c.fill();
  c.fillStyle='#fff5eb';c.fillRect(-12,62,24,45);c.restore();
}
function draw(c,base,model,s){
  c.drawImage(base,0,0,W,H);
  paintGroundShadow(c,s);
  for(const p of s.scraps)scrap(c,p);
  if(model.naturalWidth){
    const i=Math.round(s.a/TAU*120)%120;
    c.drawImage(model,(i%12)*256,Math.floor(i/12)*256,256,256,s.x-8*unit,s.y*tilt-9.056*unit,16*unit,16*unit);
  }else outline(c,s);
}
function poster(el){
  el.innerHTML=`<img src="vacuum-poster.webp" width="720" height="1280" loading="lazy" alt="">
    <img src="vacuum-chassis.webp" width="900" height="1600" loading="lazy" alt="">
    <span aria-hidden="true"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 2.8q0-1.6 1.5-.8l9 5.1q1.5.9 0 1.8l-9 5.1q-1.5.8-1.5-.8z"/></svg>0:25</span>`;
}
function mount(p,el){
  const arrow=(id,label,angle)=>`<button type="button" data-drive="${id}" aria-label="${label}" aria-keyshortcuts="Arrow${id}" title="${label}">
    <svg viewBox="0 0 32 32" aria-hidden="true" style="transform:rotate(${angle}deg)"><path fill="currentColor" d="M16 2 29 29 16 22 3 29Z"/></svg></button>`;
  el.innerHTML=`<section class="vac-sim" aria-label="Manual vacuum simulation">
    <div class="vac-scene">
      <canvas width="1600" height="848" role="img" aria-label="An orange four-wheel vacuum with a white intake hose on a mat scattered with torn paper"></canvas>
      <output class="vac-score"></output>
      <button type="button" class="vac-reset" title="Reset the vacuum and paper">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v6h6M3.5 10a9 9 0 1 1 2.1 8.2"/></svg>Reset</button>
    </div>
    <div class="vac-pad" role="group" aria-label="Phone controller" aria-describedby="vac-help">
      ${arrow('Up','Forward',0)}${arrow('Down','Reverse',180)}
      <div class="vac-mid">
        <svg class="vac-heading" viewBox="-16 -20 32 40" aria-hidden="true">
          <g fill="#253c49"><rect x="-14" y="-14" width="28" height="10" rx="3"/><rect x="-14" y="3" width="28" height="10" rx="3"/></g>
          <rect x="-10" y="-15" width="20" height="28" rx="3" fill="#ed6226" stroke="#923711"/>
          <circle cy="4" r="4" fill="#ffe164"/><path d="M0 12v6" stroke="#385765" stroke-width="7" stroke-linecap="round"/><path d="M0 12v6" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        </svg>
        <button class="vac-suction" type="button" aria-pressed="true" aria-label="Suction" title="Switch suction on or off"><span></span>Suction on</button>
      </div>
      ${arrow('Left','Turn left',-90)}${arrow('Right','Turn right',90)}
    </div>
    <p id="vac-help">Hold the arrows to drive and turn. Release to stop. Aim the white hose at the paper.</p>
  </section>`;
  const $=q=>el.querySelector(q),model=new Image(),base=floorLayer();
  const ctx=$('canvas').getContext('2d'),score=$('.vac-score'),heading=$('.vac-heading');
  ctx.scale(2,2);ctx.imageSmoothingQuality='high';
  const motor=$('.vac-suction'),reset=$('.vac-reset'),pad=$('.vac-pad');
  const buttons=Array.from(pad.querySelectorAll('[data-drive]'));
  const held=new Map(), taps=new Map();
  const bindings={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',w:'Up',s:'Down',a:'Left',d:'Right'};
  let s=newRun(),paused=false,disposed=false,raf=0,previous=0;
  const events=new AbortController();
  function on(target,type,fn){target.addEventListener(type,fn,{signal:events.signal})}
  function render(){
    draw(ctx,base,model,s);
    const label=s.picked===s.total?'All '+s.total+' scraps collected':s.picked+' / '+s.total+' scraps collected';
    if(score.textContent!==label)score.textContent=label;
    score.classList.toggle('complete',s.picked===s.total);
    heading.style.transform='rotate('+s.a+'rad)';
    if(motor.getAttribute('aria-pressed')!==String(s.suction)){
      motor.setAttribute('aria-pressed',String(s.suction));
      motor.lastChild.textContent=s.suction?'Suction on':'Suction off';
    }
  }
  function requestFrame(){
    if(!raf&&!paused&&!disposed)raf=requestAnimationFrame(loop);
  }
  function loop(t){
    raf=0;
    if(paused||disposed)return;
    const dt=previous?clamp((t-previous)/1000,.001,.06):1/60;
    previous=t;
    const active=new Set([...held.values()].map(e=>e.direction));
    for(const [dir,remaining] of taps){
      if(remaining<=0)taps.delete(dir);
      else{active.add(dir);taps.set(dir,remaining-dt)}
    }
    for(const btn of buttons)btn.classList.toggle('pressed',active.has(btn.dataset.drive));
    const drive=Number(active.has('Up'))-Number(active.has('Down'));
    const turn=Number(active.has('Right'))-Number(active.has('Left'));
    const n=Math.ceil(dt*120);
    let pulling=false;
    for(let i=0;i<n;i++)pulling=step(s,drive,turn,dt/n);
    for(const down of held.values())down.time+=dt;
    render();
    if(pulling||active.size)requestFrame();else previous=0;
  }
  function start(key,direction){
    if(paused||disposed||held.has(key))return;
    taps.delete(direction);
    held.set(key,{direction,time:0});
    requestFrame();
  }
  function release(key,cancel=false){
    const press=held.get(key);
    if(!press)return;
    held.delete(key);
    // Very short clicks still move a small step, even between animation frames.
    if(!cancel&&press.time<.09)taps.set(press.direction,.09-press.time);
    requestFrame();
  }
  function stop(){
    cancelAnimationFrame(raf);raf=previous=0;
    held.clear();taps.clear();
    for(const btn of buttons)btn.classList.remove('pressed');
  }
  for(const button of buttons){
    const dir=button.dataset.drive;
    on(button,'pointerdown',e=>{
      if(e.button!==0||paused)return;
      button.setPointerCapture(e.pointerId);
      start(e.pointerId,dir);
    });
    on(button,'pointerup',e=>release(e.pointerId));
    for(const event of ['pointercancel','lostpointercapture'])on(button,event,e=>release(e.pointerId,true));
    on(button,'contextmenu',e=>e.preventDefault());
    on(button,'click',e=>{
      if(e.detail===0){taps.set(dir,.12);requestFrame()}
    });
  }
  function mapped(e){return bindings[e.key.length===1?e.key.toLowerCase():e.key]}
  on(window,'keydown',e=>{
    if(paused||disposed||e.ctrlKey||e.altKey||e.metaKey||!mapped(e))return;
    e.preventDefault();
    if(!e.repeat)start(e.code||e.key,mapped(e));
  });
  on(window,'keyup',e=>release(e.code||e.key));
  on(window,'blur',stop);
  on(document,'visibilitychange',()=>{if(document.hidden)stop()});
  on(reset,'click',()=>{stop();s=newRun();render()});
  on(motor,'click',()=>{s.suction=!s.suction;render();requestFrame()});
  on(model,'load',()=>{if(!paused)render()});
  model.src='vacuum-angles.webp';
  render();
  return {
    dispose(){disposed=true;stop();events.abort()},
    setPaused(value){paused=value;if(paused)stop();else{render();requestFrame()}}
  };
}
return {mount,poster};
})();
