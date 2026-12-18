// Independent browser models. State resets on close. Only the street planner requests external map data.
window.projectDemos = (() => {
'use strict';
const mint='#77e3c4', gold='#ffcf80', white='#f0f9f6', pale='#bbd6d8', dim='#568189', blue='#7bc9fb', peach='#ff9c88', deep='#0b292e';
const line=(x,y,u,v,c=dim,w=2,dash='')=>`<path d="M${x},${y} L${u},${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
const path=(d,c=white,w=2,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"/>`;
const rect=(x,y,w,h,c=deep,stroke='none',r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>`;
const dot=(x,y,r,c=white,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const txt=(x,y,str,c=white,n=14,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" font-weight="600" font-size="${n}" fill="${c}">${str}</text>`;
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const board=items=>`<svg viewBox="0 0 400 200" aria-hidden="true" focusable="false">${items}</svg>`;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const range=(key,label,min,max,unit='',step=1)=>({key,label,min,max,unit,step});
const button=(key,label)=>({key,label});
const select=(key,label,options)=>({key,label,options});
const models = {};

// The two sensor benches share the projected scale of the equipment renders.
// Each demo draws its own gradients so multiple project cards can coexist.
const shade=(id,colors,vertical=false)=>`<linearGradient id="${id}" ${vertical?'x2="0" y2="1"':''}>${colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
const pill=(x,y,w,label,color)=>rect(x,y,w,20,'#163742','none',10)+dot(x+10,y+10,3,color)+txt(x+19,y+14,label,color,11,'start');
const fmt=n=>Number(n.toFixed(1)).toLocaleString('en-US');
const bench=(id,cover,art)=>{
  const key=id+(cover?'Card':'Live');
  return `<defs>${shade(key,['#0b213300','#091f2aad','#081c27','#071822'])}</defs>
    <image href="${id}-rig.webp" x="0" y="0" width="400" height="200"/>
    <rect x="173" width="227" height="200" fill="url(#${key})"/>
    ${rect(216,12,172,176,'#081e2bec','#6e9fa85c',10)}${art}`;
};
const oval=(x,y,rx,ry,color,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${stroke}" stroke-width=".85"/>`;
function liquid(x,y,bottom,rx,ry,id,colors,top){
  return `<defs>${shade(id,colors)}</defs>`+path(`M${x-rx} ${y}v${bottom-y}a${rx} ${ry} 0 0 0 ${2*rx} 0V${y}Z`,'none',0,`url(#${id})`)+oval(x,y,rx,ry,top,'#e1fbff96');
}
function pump(s){
  if(s.level<=250)s.command=true;
  if(s.level>=850)s.command=false;
  return s.stuck||s.command;
}
function tankMinute(s){
  const on=pump(s),litres=s.level+(on?40:0)-s.demand;
  s.spill+=Math.max(0,litres-1000);
  s.level=cap(litres,0,1000);
  s.minutes++;
  pump(s);
  s.history.push([s.minutes,s.level]);if(s.history.length>61)s.history.shift();
  if(s.spill>0&&s.stuck)s.running=false;
}
models.tank={
  initial:()=>({level:200,demand:12,command:true,stuck:false,minutes:0,running:false,history:[[0,200]],spill:0}),
  cover:{level:640,card:true},
  period:900,
  controls:[select('demand','Water use',[[12,'Peak · 12 L/min'],[1.5,'Normal · 1.5 L/min'],[0,'No demand · 0 L/min']]),button('run','Start clock'),button('advance','Advance 5 min'),button('fault','Test stuck pump')],
  action(s,k){
    if(k==='run')s.running=!s.running;
    if(k==='fault'){
      s.stuck=!s.stuck;
      if(s.stuck){
        s.running=false;s.level=840;s.command=true;s.spill=0;s.history=[[s.minutes,840]];
        for(let i=0;i<2;i++)tankMinute(s);
      }else{pump(s)}
    }
    if(k==='advance'||k==='tick')for(let i=0;i<(k==='advance'?5:1);i++)tankMinute(s);
  },
  render(s){
    const on=pump(s),fault=on&&!s.command,pct=Math.round(s.level/10),y=155.1-118.9*s.level/1000;
    const level=s.level?liquid(116.36,y,155.1,57.3,17.8,s.card?'volumeC':'volumeL',['#007eacdf','#0dc6edab','#0281c4bb','#014679eb'],'#4cdbefb8'):'';
    const flow=on?`<path d="M86 39V${Math.max(y,40)}" stroke="#7ee7ffb0" stroke-width="5"/><path class="flow" d="M86 39V${Math.max(y,40)}" stroke="#cdf8ff" stroke-width="1.7" stroke-dasharray="7 5"/>`+oval(86,Math.max(42,y),10,2.8,'#d4fbffa1'):'';
    const overlay=level+flow+path('M64 52V169M169 48V162','#ecfaff5c',2)+
      times(9,i=>line(72,151-i*11.8,i%2?80:84,151-i*11.8,'#fff',1.2))+
      rect(90,96,55,27,'#0a2d41cd','none',6)+txt(117,115,pct+'%',white,18)+
      txt(231,37,'TANK 01',pale,11,'start')+pill(302,23,74,fault?'Alarm':on?'Filling':'Idle',fault?peach:on?mint:gold)+
      txt(231,74,fmt(s.level)+' L',white,28,'start')+txt(231,92,'of 1,000 litres',pale,12,'start')+
      rect(231,104,141,5,'#284653','none',2)+rect(231,104,141*s.level/1000,5,'#53d3f4','none',2)+
      [25,85].map(v=>line(231+1.41*v,101,231+1.41*v,112,'#fff',1.4)).join('')+
      txt(231,137,'Pump',pale,12,'start')+txt(373,137,on?'40 L/min':'Off',fault?peach:mint,13,'end')+
      txt(231,164,'Demand',pale,12,'start')+txt(373,164,fmt(s.demand)+' L/min',white,13,'end');
    const rate=(on?40:0)-s.demand;
    return {art:bench('tank',s.card,overlay),
      labels:{run:s.running?'Pause clock':'Start clock',fault:s.stuck?'Clear pump fault':'Test stuck pump'},
      disabled:{run:s.stuck&&s.spill>0},
      status:fault?'Pump is still running after the stop command. '+(s.spill?fmt(s.spill)+' L overflowed. ':'')+'Clear the pump fault.':`${s.minutes} min elapsed · ${rate>0?'+':''}${fmt(rate)} L/min net flow. ${on?'Pump stops at 85%.':'Refill starts at 25%.'}`,
      alert:fault,
      extra:chart(s.history.map(v=>v[1]/10),'Tank level','%',[[25,'Start'],[85,'Stop']],s.history[0][0]+' min',s.minutes+' min')+
        info('Controller',s.command?'Run':'Stop','Pump feedback',on?'Running':'Stopped')};
  }
};
const info=(k,v,k2,v2)=>`<div class="lab-pair"><p>${k}<strong>${v}</strong></p><p>${k2}<strong>${v2}</strong></p></div>`;
function chart(values,title,unit,lines,start,end,remote){
  const x=i=>23+350*i/Math.max(1,values.length-1),y=n=>76-.57*n;
  const points=arr=>arr.map((v,i)=>[x(i),y(v)].join(',')).join(' ');
  const series=(arr,c)=>`<polyline fill="none" stroke="${c}" stroke-linejoin="round" stroke-width="2.5" points="${points(arr)}"/>`+dot(x(arr.length-1),y(arr.at(-1)),3.6,c,'#fff',1);
  return `<div class="lab-chart"><div><strong>${title}</strong><span>${remote?'Local · remote':fmt(values.at(-1))+unit}</span></div>
  <svg viewBox="0 0 400 98" role="img" aria-label="${title} history. Latest reading ${fmt(values.at(-1))}${unit}">${times(3,i=>line(23,y(i*50),373,y(i*50),'#dbe6e6',1)+txt(18,y(i*50)+3,i*50,'#48615e',9,'end'))}
  ${lines.map(([n,label])=>line(23,y(n),373,y(n),'#b79456',1,'3 3')+txt(376,y(n)-3,label+' '+n+'%','#71521b',9,'end')).join('')}
  ${series(values,'#086856')}${remote?`<g stroke-dasharray="5 4">${series(remote,'#ab641d')}</g>`:''}
  ${txt(22,93,start,'#48615e',10,'start')}${start!==end?txt(376,93,end,'#48615e',10,'end'):''}</svg></div>`;
}
models.water={
  initial:()=>({cloud:36,remote:36,online:true,history:[[36,36]],sample:1,synced:1,running:false}),
  cover:{card:true}, period:1100,
  controls:[range('cloud','Relative cloudiness',0,100,' / 100'),button('sample','Take sample'),button('connect','Disconnect link'),button('stream','Start sampling')],
  action(s,k){
    if(k==='stream'){s.running=!s.running;return}
    if(k==='connect')s.online=!s.online;
    if(k==='tick')s.cloud=cap(s.cloud+[1,0,-1,1,-1,0,2,-2][s.sample%8],0,100);
    s.sample++;
    if(s.online){s.remote=s.cloud;s.synced=s.sample}
    s.history.push([s.cloud,s.remote]);if(s.history.length>32)s.history.shift();
  },
  render(s){
    const u=s.cloud/100, rgb=(a,b)=>a.map((n,i)=>Math.round(n*(1-u)+b[i]*u)).join(','),color=rgb([21,163,208],[146,91,39]);
    const sample=liquid(116.36,75,157,54,16.7,s.card?'sampleC':'sampleL',[.67,.32,.49,.79].map(a=>`rgba(${color},${a+u*.17})`),`rgba(${rgb([118,224,245],[194,139,74])},.62)`);
    const particles=times(Math.round(u*131),i=>dot(68+(i*63.21)%97,83+(i*13.23)%72,.47+i%4*.18,i%3?'#efcf91c7':'#35201484'));
    const overlay=sample+particles+path('M66 65V154 Q67 164 78 167M165 65V156','#f2fcff84',2.3)+
      txt(231,37,'OPTICAL PROBE',pale,11,'start')+dot(369,33,4,s.online?mint:peach)+
      txt(231,77,s.cloud,white,32,'start')+txt(372,76,'/ 100',pale,17,'end')+
      rect(231,91,141,6,'#274454','none',3)+rect(231,91,141*u,6,u>.65?gold:mint,'none',3)+
      txt(231,116,'Local reading',pale,12,'start')+line(231,129,371,129,'#406473',1)+
      txt(231,150,s.online?'Cloud sync':'Link offline',s.online?mint:peach,12,'start')+txt(373,150,s.remote,white,17,'end')+
      txt(231,171,'Sample '+String(s.sample).padStart(3,'0'),pale,11,'start');
    const missed=s.sample-s.synced;
    return {art:bench('water',s.card,overlay),
      labels:{connect:s.online?'Disconnect link':'Reconnect link',stream:s.running?'Pause sampling':'Start sampling'},
      status:s.online?'Sample '+s.sample+' synced. Both displays read '+s.cloud+'/100.':`Offline · Local ${s.cloud}/100. Remote held at ${s.remote}/100 for ${missed} sample${missed===1?'':'s'}.`,alert:!s.online,
      extra:chart(s.history.map(v=>v[0]),'Cloudiness','/100',[],'#'+(s.sample-s.history.length+1),'#'+s.sample,s.history.map(v=>v[1]))+
        info('Local probe',s.cloud+' / 100','Last upload',s.remote+' / 100 · #'+s.synced)};
  }
};

// An illustrative road network, with an isolated branch for the no-route case.
const places=['Hayatabad','KTH','University','Saddar','Khyber Bazaar','LRH','Gulbahar','Ring Road','Hashtnagri','City Centre','Dalazak Road','Warsak Road'];
const points=[[35,143],[94,93],[97,150],[169,111],[218,147],[284,104],[349,139],[367,94],[239,80],[163,46],[298,59],[367,40]];
const roads=[[0,1,5],[0,2,8],[1,2,5],[1,3,4],[1,9,7],[2,3,4],[2,4,10],[3,9,5],[3,4,4],[3,8,2],[9,8,6],[8,5,3],[4,5,5],[4,6,7],[5,6,4],[5,7,8],[6,7,4],[8,10,6],[10,11,9]];
function solve(s){
  const costs=places.map(()=>Infinity),prev=[],done=new Set();
  costs[s.from]=0;
  for(let k=0;k<places.length;k++){
    let u=-1;
    costs.forEach((cost,i)=>{if(!done.has(i)&&cost<(costs[u]??Infinity))u=i});
    if(u===-1||u===s.to)break;
    done.add(u);
    roads.forEach(([a,b,w],i)=>{
      if(s.closed===i)return;
      const v=a===u?b:b===u?a:-1;
      if(v!==-1 && costs[u]+w<costs[v]){costs[v]=costs[u]+w;prev[v]=u}
    });
  }
  const route=[];
  if(isFinite(costs[s.to])) for(let u=s.to;u!==undefined;u=prev[u])route.unshift(u);
  return {route,time:costs[s.to]};
}
// Peshawar landmarks, rounded from OSM features. The offline closure exercise
// is deliberately separate from OSRM's street route and its distance estimate.
const coords=[[71.44984,33.99238],[71.48604,33.99671],[71.48261,34.01103],[71.53995,33.99746],[71.56656,34.01053],[71.56711,34.01194],[71.59161,34.01551],[71.45364,33.9747],[71.58136,34.01513],[71.57408,34.00994],[71.58144,34.01793],[71.53297,34.03015]];
const landmarks=['Hayatabad Medical Complex','Khyber Teaching Hospital','University of Peshawar','Saddar Bazaar','Khyber Bazaar','Lady Reading Hospital','Gulbahar Chowk','Ring Road Bridge','Hashtnagri','Chowk Yadgar','Dalazak Road','Warsak Road'];
const landmarkOptions=landmarks.map((v,i)=>[i,v]);
function pin(x,y,label,fill){
  return `<g transform="translate(${x} ${y})"><ellipse rx="7" ry="2.5" fill="#19394855"/>
    ${path('M0 0 C-3 -5 -12 -12 -12 -20 A12 12 0 1 1 12 -20 C12 -12 3 -5 0 0Z','#fff',1.6,fill)}${txt(0,-16,label,'white',12)}</g>`;
}
function exercise(s){
  const {route,time}=solve(s);
  const onPath=(a,b)=>route.includes(a)&&route.includes(b)&&Math.abs(route.indexOf(a)-route.indexOf(b))===1;
  const bg=rect(0,0,400,200,'#eeeae0','none',0)+
    path('M0 27L23 9 88 21 79 46 62 52 0 42ZM294 139L374 112 400 117V155L373 167 319 164Z','#c8dbbd',1,'#c8dfbf')+
    path('M0 183Q53 178 71 157T142 154T211 152T286 140T411 98','#a1d7e8',8)+
    times(4,k=>`<g transform="translate(${k*120-30} 0) rotate(${[12,-9,21,-17][k]} 54 88)">${times(8,i=>line(15*i,-30,15*i,240,'#fff',1.6))}${times(18,i=>line(0,i*14,105,i*14,'#fff',1.6))}</g>`);
  const geo=roads.map(([a,b],i)=>{
    const [x,y]=points[a],[X,Y]=points[b];
    return `M${x} ${y} L${x+(X-x)*.36} ${y+(Y-y)*.36+(i%2?7:-6)} L${x+(X-x)*.48} ${y+(Y-y)*.48} L${X} ${Y}`;
  });
  const branches=geo.map(d=>path(d,'#d7cbb8',6)).join('')+geo.map(d=>path(d,'#fffdf8',4)).join('');
  const best=geo.map((d,i)=>onPath(roads[i][0],roads[i][1])?path(d,'#fff',7)+path(d,'#106ade',4.5):'').join('');
  const closed=s.closed>=0?`<path d="${geo[s.closed]}" stroke="#be3026" stroke-width="4" stroke-dasharray="5 3" fill="none"/>`:'';
  const stops=points.map(([x,y],i)=>i===s.from||i===s.to?'':dot(x,y,3.4,'white',route.includes(i)?'#175bb7':'#80949a',1.6)).join('');
  const endpoints=pin(...points[s.from],'A','#005c50')+(s.from===s.to?'':pin(...points[s.to],'B','#cb4332'));
  const badge=rect(11,10,89,28,'#103449','none',9)+txt(55,29,Number.isFinite(time)?time+' min':'No route','#fff',15);
  const labels=[[0,16,171],[1,78,60],[3,142,135],[8,210,48],[5,292,119]].map(([i,x,y])=>
    i===s.from||i===s.to||route.includes(i)?`<text x="${x}" y="${y}" font-size="11.8" font-weight="700" stroke="#fff" stroke-width="3.5" paint-order="stroke" fill="#283e50">${places[i]}</text>`:'').join('');
  return {art:bg+branches+best+closed+stops+badge+labels+endpoints+rect(202,173,188,20,'#ffffffed','none',5)+txt(296,187,'Peshawar · simulated network','#23455b',11),
    labels:{block:s.closed!==-1?'Reopen road':'Close first road'},
    disabled:{block:s.closed===-1&&s.from===s.to},
    status:route.length?`${time} min · ${route.map(i=>places[i]).join(' → ')}`:'No open path. Reopen the road or select another destination.',
    extra:route.length>1?`<div class="leg-list"><strong>Simulated journey</strong>${route.slice(1).map((v,i)=>{
      const u=route[i],m=roads.find(([a,b])=>(a===u&&b===v)||(a===v&&b===u))[2];
      return `<p>${places[u]} → ${places[v]} <b>${m} min</b></p>`
    }).join('')}</div>`:''};
}
models.route={
  initial:()=>({from:0,to:5,closed:-1,mode:0}),
  controls:[select('mode','Route model',[[0,'Street map'],[1,'Road closure exercise']]),select('from','From',landmarkOptions),select('to','Destination',landmarkOptions),
    button('swap','Swap endpoints'),select('closed','Closed road',[[-1,'All roads open'],...roads.map(([a,b],i)=>[i,places[a]+' – '+places[b]])]),button('block','Close first road')],
  action(s,k){
    if(k==='swap')[s.from,s.to]=[s.to,s.from];
    if(k==='block'){
      if(s.closed!==-1){s.closed=-1;return}
      const {route}=solve(s);
      s.closed=roads.findIndex(([a,b])=>[a,b].includes(route[0])&&[a,b].includes(route[1]));
    }
  },
  render:exercise
};
const cache=new Map();
let nextQuery=0;
function project([lon,lat]){
  return [(lon+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2];
}
function mapFrame(path){
  const raw=path.map(project),xs=raw.map(v=>v[0]),ys=raw.map(v=>v[1]);
  const u=Math.min(...xs),v=Math.min(...ys),w=Math.max(...xs)-u,h=Math.max(...ys)-v;
  const zoom=cap(Math.floor(Math.log2(Math.min(565/(256*w),216/(256*h)))),10,16);
  const scale=256*2**zoom;
  const ox=scale*(u+w/2)-340,oy=scale*(v+h/2)-178;
  const pos=([x,y])=>[(x*scale-ox)*400/680,(y*scale-oy)*400/680];
  let tiles='';
  for(let i=Math.floor(ox/256);i<Math.ceil((ox+680)/256);i++)for(let j=Math.floor(oy/256);j<Math.ceil((oy+340)/256);j++){
    const x=(i*256-ox)/6.8,y=(j*256-oy)/3.4;
    tiles+=`<img alt="" style="left:${x}%;top:${y}%" src="https://tile.openstreetmap.org/${zoom}/${i}/${j}.png">`;
  }
  const points=raw.map(pos);
  const d='M'+points.map(pt=>pt.map(x=>x.toFixed(2)).join(' ')).join('L');
  return `<div class="street-tiles">${tiles}</div>`+board(pathLine(d)+pin(...points[0],'A','#066051')+pin(...points.at(-1),'B','#c23432'));
}
function pathLine(d){return path(d,'#fff',7)+path(d,'#0b67dc',4.15)}
const credits=`<div class="map-credit"><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a target="_blank" rel="noopener" href="https://routing.openstreetmap.de/about.html">OSRM</a> · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/fixthemap">Fix the map</a></div>`;
function streetPlanner(art,out,extra){
  let delay,controller,version=0;
  function cancel(){art.parentElement.querySelector('.map-credit')?.remove();version++;clearTimeout(delay);controller?.abort()}
  function update(s){
    cancel();
    const requestId=version;
    const state={...s},key=s.from+'-'+s.to;
    const basic=exercise({...state,closed:-1});
    art.innerHTML=board(basic.art);extra.innerHTML='';
    if(s.from===s.to){out.textContent='Start and destination are the same. Choose a different stop.';return}
    const point=i=>[...coords[i]].reverse().join(',');
    const directions=`<a class="street-link" href="https://www.google.com/maps/dir/?api=1&amp;origin=${point(s.from)}&amp;destination=${point(s.to)}&amp;travelmode=driving" target="_blank" rel="noopener">Open directions in Google Maps ↗</a>`;
    extra.innerHTML=directions;
    out.textContent='Loading the street route between the two landmarks…';
    function fallback(){
      if(requestId!==version)return;
      art.parentElement.querySelector('.map-credit')?.remove();
      art.innerHTML=board(basic.art);
      out.textContent='Street map unavailable. Showing the simulated network. '+basic.status;
      extra.innerHTML='<button type="button" data-key="retry" class="map-retry">Retry street map</button>'+directions+basic.extra;
    }
    function display(data){
      if(requestId!==version)return;
      const [a,b]=[landmarks[state.from],landmarks[state.to]];
      art.innerHTML=mapFrame(data.geometry.coordinates);
      art.insertAdjacentHTML('afterend',credits);
      for(const tile of art.querySelectorAll('img'))tile.addEventListener('error',fallback,{once:true});
      out.textContent=`${fmt(data.distance/1000)} km · About ${Math.max(1,Math.round(data.duration/60))} min by car. No live traffic.`;
      extra.innerHTML=info('From',a,'To',b)+directions;
    }
    if(cache.has(key)){display(cache.get(key));return}
    delay=setTimeout(async()=>{
      nextQuery=Date.now()+1150;
      controller=new AbortController();
      const ctl=controller,expire=setTimeout(()=>ctl.abort(),9000);
      try{
        const pins=[coords[state.from],coords[state.to]].map(p=>p.join(',')).join(';');
        const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${pins}?overview=full&geometries=geojson&steps=false`,{signal:ctl.signal});
        if(!r.ok)throw Error('No route response');
        const data=(await r.json()).routes?.[0];
        if(!data?.geometry?.coordinates?.length||!Number.isFinite(data.distance)||!Number.isFinite(data.duration))throw Error('Missing geometry');
        cache.set(key,data);display(data);
      }catch{fallback()}finally{clearTimeout(expire)}
    },Math.max(240,nextQuery-Date.now()));
  }
  return {update,cancel};
}

// Synthetic 10 GHz pulse radar. Angle is clockwise from north, distance in km.
// Calculate a windowed, complex 128-point spectrum for the Doppler display.
function spectrum(hz){
  const count=128,sr=6400,signal=[];
  for(let n=0;n<count;n++){
    const strength=.5-.5*Math.cos(2*Math.PI*n/(count-1)),phase=2*Math.PI*n*hz/sr;
    signal.push([Math.cos(phase)*strength,Math.sin(phase)*strength]);
  }
  const bins=[];
  for(let k=-50;k<=50;k++){
    let re=0,im=0;
    for(let n=0;n<count;n++){
      const a=2*Math.PI*n*k/count,co=Math.cos(a),si=Math.sin(a);
      re+=signal[n][0]*co+signal[n][1]*si;im+=signal[n][1]*co-signal[n][0]*si;
    }
    bins.push(Math.hypot(re,im)/63.5);
  }
  return bins;
}
function radarChart(delay,hz){
  const data=spectrum(hz),peak=data.indexOf(Math.max(...data));
  const chart=(title,pts,labels,accent,peakX)=>`<div class="lab-chart signal-chart"><strong>${title}</strong>
    <svg viewBox="0 0 400 83" role="img" aria-label="${title}">
      ${times(11,i=>line(20+36*i,8,20+36*i,58,'#d4e2e0',.85))}
      ${times(4,i=>line(20,8+i*16.6,380,8+i*16.6,'#d4e2e0',.85))}
      ${line(peakX,7,peakX,58,'#bb8630',1.5,'4 4')}
      <polyline points="${pts}" fill="none" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>
      ${labels.map((v,i)=>txt(20+180*i,76,v,'#4a6260',11,['start','middle','end'][i])).join('')}
    </svg></div>`;
  const pulse=Array.from({length:241},(_,i)=>{
    const t=i*45/240;
    const amp=45*Math.exp(-(((t-.9)/.45)**2))+31*Math.exp(-(((t-delay-.9)/.55)**2));
    return (20+i*1.5)+','+(57-amp).toFixed(2);
  }).join(' ');
  const fft=data.map((v,i)=>(20+i*3.6)+','+(57-v*47).toFixed(2)).join(' ');
  return chart('Pulse & echo · '+delay+' μs',pulse,['0','22.5','45 μs'],'#007869',20+(delay+.9)*8)+
    chart('Doppler spectrum · '+(peak-50)*50+' Hz peak',fft,['−2.5','0','+2.5 kHz'],'#2d6a99',20+peak*3.6);
}
function newTracks(){
  return [{km:3,speed:15,bearing:55},{km:4.68,speed:-9,bearing:243},{km:2.1,speed:0,bearing:154}];
}
const twoDigits=n=>String(n).padStart(2,'0');
const paddedAngle=n=>String(n).padStart(3,'0')+'°';
function bearingXY(o,r=o.km*12){
  const a=o.bearing*Math.PI/180;
  return [100+r*Math.sin(a),100-r*Math.cos(a)];
}
function radarTable(s){
  return logPanel('Tracked returns · 6 km scale',s.tracks.map((t,i)=>[
    (i===s.target?'Selected · ':'')+'T'+twoDigits(i+1)+' · '+paddedAngle(t.bearing),
    t.km.toFixed(2)+' km · '+(t.speed>0?'+':'')+t.speed+' m/s'
  ]));
}
models.radar={
  initial:()=>({km:3,speed:15,bearing:55,target:0,tracks:newTracks(),running:false,seconds:0,noise:1}),
  cover:{card:true},period:500,
  controls:[select('target','Selected target',[[0,'T01'],[1,'T02'],[2,'T03']]),
    range('km','Target range',.5,6,' km',.01),range('speed','Closing speed',-30,30,' m/s'),range('bearing','Bearing',0,359,'°'),
    select('noise','Background returns',[[0,'Clean'],[1,'Light clutter'],[2,'Heavy clutter']]),button('run','Track target'),button('reverse','Reverse direction')],
  action(s,k){
    const t=s.tracks[s.target];
    if(k==='run')s.running=!s.running;
    if(k==='reverse'){t.speed=-(t.speed||t.stoppedSpeed||0);t.stoppedSpeed=0}
    if(k==='speed'||k==='km')t.stoppedSpeed=0;
    if(['km','speed','bearing'].includes(k))t[k]=s[k];
    if(k==='tick'){
      s.seconds+=10;
      for(const p of s.tracks){
        const next=+(p.km-p.speed/100).toFixed(2);
        p.km=cap(next,.5,6);
        if(next!==p.km){p.stoppedSpeed=p.speed;p.speed=0}
      }
      if(!s.tracks.some(p=>p.speed))s.running=false;
    }
    Object.assign(s,t);
  },
  render(s){
    const atLimit=!!s.tracks[s.target].stoppedSpeed,delay=Number((s.km*2/.3).toFixed(1)),hz=Math.round(s.speed*200/3);
    const [x,y]=bearingXY(s),freq=(hz>0?'+':'')+hz.toLocaleString('en-US')+' Hz';
    const gradId=s.card?'scopeCard':'scopeLive',state=s.speed===0?'Stationary':s.speed>0?'Closing':'Receding';
    const epoch=typeof performance==='undefined'?0:performance.now()%3600;
    const sweep=times(42,i=>path(`M100 100L${100+72*Math.sin(-i*.024)} ${100-72*Math.cos(-i*.024)}`,`rgba(71,251,160,${.48*(1-i/42)})`,2.25));
    const noise=times(s.noise*142,i=>{
      const theta=i*2.4,r=71*Math.sqrt(((i*137+7)%397)/397);
      return dot(100+r*Math.cos(theta),100+r*Math.sin(theta),.34+(i%7)/10,i%5?'#8dffd249':'#84ffe997');
    });
    const tracks=s.tracks.map((t,i)=>{
      const focus=s.target===i,[u,v]=bearingXY(t),color=focus?gold:'#8bfcd2';
      const trail=times(t.speed?4:0,j=>{
        const rad=t.km*12+Math.sign(t.speed)*(j+1)*3.2;
        return rad>0&&rad<72?dot(...bearingXY(t,rad),1.6-j*.14,color):'';
      });
      return trail+dot(u,v,8,color+'31')+dot(u,v,3.05,color,'#effef4',.8)+
        (focus?rect(u-6.9,v-6.9,13.8,13.8,'none',color,1.6):'')+
        mono(u+(u<126?10:-10),v+(v>135?-8:11),twoDigits(i+1),color,10,u<126?'start':'end');
    }).join('');
    const art=rect(0,0,400,200,'#071721','none',0)+
      `<defs><radialGradient id="${gradId}"><stop stop-color="#0e5145"/><stop offset="1" stop-color="#022820"/></radialGradient></defs>`+
      dot(100,100,95,'#061118','#405a5f',1.5)+dot(100,100,84,'#092b28','#355650',1)+dot(100,100,73,'url(#'+gradId+')','#64c3a1',1)+
      times(6,i=>dot(100,100,12*(i+1),'none','#61b79a88',.68))+
      times(120,i=>{
        const angle=i*Math.PI/60,dx=Math.sin(angle),dy=Math.cos(angle),len=i%5===0?6:2;
        return line(100+dx*74,100+dy*74,100+dx*(74+len),100+dy*(74+len),'#87cdb7',.8)+
          (i%10===0?line(100,100,100+72*dx,100+72*dy,'#85beac79',.81):'');
      })+noise+
      times(4,i=>txt(100+89*Math.sin(i*Math.PI/2),104-89*Math.cos(i*Math.PI/2),'NESW'[i],pale,10))+
      `<g class="radial-sweep" style="animation-delay:-${epoch}ms">${sweep}${line(100,100,100,28,'#7effcb',1.35)}</g>`+
      line(100,100,x,y,'#ffda86',1,'2 3')+dot(100,100,2.2)+tracks+
      rect(202,11,187,178,'#0c2531','#294853',7)+
      mono(214,31,'T'+twoDigits(s.target+1),mint,15)+mono(378,31,'10 GHz',pale,11,'end')+
      mono(214,58,s.km.toFixed(2)+' km',white,20)+mono(378,57,paddedAngle(s.bearing),pale,14,'end')+
      txt(214,77,state+' · '+Math.abs(s.speed)+' m/s',blue,12,'start')+
      line(214,87,376,87,'#355462',1)+txt(214,106,'Echo delay',pale,12,'start')+
      mono(378,107,delay+' μs',white,16,'end')+
      mono(214,135,freq,gold,19)+txt(378,134,'Doppler',pale,11,'end')+
      times(51,i=>{
        const h=1+(s.noise*(1+Math.sin(i*3.22+1.7*Math.sin(i*1.09+s.seconds)))*2.29)+23*Math.exp(-(((i-25-hz/100)/1.48)**2));
        return rect(214+i*3.2,176-h,2.25,h,h>=14?gold:mint,'none',.5);
      });
    return {art,status:`Echo after ${delay} μs. ${state} target · ${freq}. Elapsed ${s.seconds} s.`+(atLimit?' Range limit reached. Reverse direction to move back into range.':''),
      labels:{run:s.running?'Pause tracking':'Track target'},disabled:{reverse:s.speed===0&&!atLimit},
      extra:s.card?'':radarChart(delay,hz)+radarTable(s)};
  }
};

// This sample uses only the existing public, fictional finder tag.
function sampleTag(urdu=false,stage=0,location=0){
  const tr=(a,b)=>urdu?b:a;
  const ink='#103743',sea='#087361';
  const options=urdu?['مرکزی دروازہ','لائبریری','استقبالیہ']:['Main gate','Library','Reception'];
  return equipment('tag-rig')+`<image x="35" y="47" width="121" height="121" href="raabta-tag.svg"/>`+
    txt(95,182,'RAABTA   /   DEMO',white,10)+
    rect(210,0,141,200,'#f5faf7','none',0)+rect(210,0,141,40,sea,'none',0)+
    txt(281,26,'Raabta',white,20)+
    txt(281,59,'English   /   اردو',sea,12)+
    (stage?dot(280,94,18,'#d4f1e8')+path('M271 94l6 6 12-13',sea,3)+
      txt(281,132,options[location],ink,14)+txt(281,157,tr(['','Reported','Reviewed','Resolved'],['','اطلاع مل گئی','جائزہ لیا گیا','حل ہو گیا'])[stage],sea,15):
      txt(281,89,tr('Meeting point','ملاقات کی جگہ'),ink,14)+
      rect(222,102,117,28,'#fff','#d0e2db',5)+txt(280,121,options[location],ink,13)+
      rect(222,141,117,29,sea,'none',5)+txt(280,160,tr('Send report','اطلاع بھیجیں'),white,13))+
    txt(280,189,tr('SAMPLE TAG','نمونہ ٹیگ'),'#53706c',10);
}
function tagCard(element){element.innerHTML=board(sampleTag())}
function tagDemo(p,el){
  let urdu=false,stage=0,place=0;
  el.innerHTML=`<div class="lab instrument lab-raabta">
    <div><div class="work-art" aria-hidden="true"></div><div class="lab-result" role="status"></div>
    <div class="lab-extra"></div></div>
    <div class="lab-inputs">
    <div class="lab-label"><h3>Sample report</h3><button type="button" data-key="reset">Reset</button></div>
    <label><span class="lang-name">Language</span><select data-key="lang"><option>English</option><option lang="ur">اردو</option></select></label>
    <label><span class="place-name"></span><select data-key="place"></select></label>
    <button type="button" data-key="step"></button>
    <a href="${p.external}" target="_blank" rel="noopener">Open live finder demo ↗</a></div></div><p class="lab-note">${p.scope}</p>`;
  const q=sel=>el.querySelector(sel);
  function draw(){
    const tr=(en,ur)=>urdu?ur:en;
    const points=tr(['Main gate','Library','Reception'],['مرکزی دروازہ','لائبریری','استقبالیہ']);
    const feedback=tr(['Choose a meeting point for the sample report.','The sample report is in the coordinator queue.','The coordinator reviewed the meeting point.','The coordinator closed this sample case.'],['نمونہ رپورٹ کے لیے ملاقات کی جگہ منتخب کریں۔','رپورٹ کوآرڈینیٹر کو بھیج دی گئی ہے۔','کوآرڈینیٹر نے جگہ کی تصدیق کی ہے۔','یہ معاملہ حل کر دیا گیا ہے۔']);
    q('.work-art').innerHTML=board(sampleTag(urdu,stage,place));
    q('.lab-result').textContent=feedback[stage];
    q('.lab-label h3').textContent=tr('Sample report','نمونہ رپورٹ');
    q('[data-key="reset"]').textContent=tr('Reset','دوبارہ شروع کریں');
    q('.lab-inputs a').textContent=tr('Open live finder demo ↗','اصل ڈیمو کھولیں ↗');
    q('.lang-name').textContent=tr('Language','زبان');
    q('.place-name').textContent=tr('Meeting point','ملاقات کی جگہ');
    q('[data-key="step"]').textContent=tr(['Send sample report','Review as coordinator','Mark resolved','New report'],['نمونہ رپورٹ بھیجیں','رپورٹ کا جائزہ لیں','حل کی تصدیق کریں','نئی رپورٹ'])[stage];
    const sel=q('[data-key="place"]');
    sel.innerHTML=points.map(v=>`<option>${v}</option>`).join('');
    sel.selectedIndex=place;sel.disabled=stage!==0;
    q('.lab-extra').innerHTML=logPanel(tr('Report status','رپورٹ کی صورتحال'),[
      [tr('Finder','تلاش کرنے والا'),stage?points[place]:tr('Draft','مسودہ')],
      [tr('Coordinator','کوآرڈینیٹر'),tr(['Waiting','New report','Reviewed','Resolved'],['انتظار','نئی رپورٹ','تصدیق شدہ','حل ہو گیا'])[stage]],
      [tr('Guardian contact','سرپرست کا رابطہ'),tr('Private','خفیہ')]
    ]);
    for(const a of el.querySelectorAll('.lab-result,.lab-extra,.lab-inputs')){
      a.lang=urdu?'ur':'en';a.dir=urdu?'rtl':'ltr';
    }
  }
  q('[data-key="lang"]').onchange=e=>{urdu=!!e.target.selectedIndex;draw()};
  q('[data-key="place"]').onchange=e=>{place=e.target.selectedIndex;draw()};
  q('[data-key="reset"]').onclick=()=>{place=stage=0;urdu=false;q('[data-key="lang"]').selectedIndex=0;draw()};
  q('[data-key="step"]').onclick=()=>{stage=(stage+1)%4;draw()};
  draw();return {dispose(){},setPaused(){}};
}

const slots=['09:00','09:30','10:00','10:30','11:00','11:30'];
const afternoon=['14:00','14:30','15:00','15:30','16:00','16:30'];
const stages=['Available','Booked','Checked in','Complete'];
const clinics=['General medicine','Outpatients'];
const statusColors=['#117257','#a45a0e','#165eaa','#576979'];
function clinicDay(offset){
  const now=new Date(),day=new Date(now.getTime()+offset*86400000);
  return day.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Karachi'});
}
function session(s){return s.schedules[s.day*2+s.clinic]}
function clinicSlots(s){return s.clinic?afternoon:slots}
const patients=['Mira K.','Haris A.','Noor S.','Daniyal R.','Sara M.','Rayyan H.'];
const patientName=(s,i)=>patients[s.assigned[s.clinic+2*s.day][i]];
function recordId(s,i=s.slot){return 'V'+s.codes[s.clinic+2*s.day][i]}
function clinicArt(s){
  const schedule=clinicSlots(s);
  const free=s.states.filter(v=>!v).length;
  const titles=['Time','Demo patient','Visit','Status'];
  return rect(0,0,400,200,'#f3f7fb','none',0)+rect(0,0,400,34,'#0a3856','none',0)+
    rect(13,7,20,20,'#15af9b','none',5)+line(18,17,28,17,white,3)+line(23,12,23,22,white,3)+
    txt(43,22,'Outpatient desk',white,15,'start')+txt(385,22,clinicDay(s.day),pale,12,'end')+
    txt(14,53,clinics[s.clinic]+'   /   Room 0'+(s.clinic+1),'#16405e',12,'start')+
    txt(385,53,free+' of 6 open','#116852',12,'end')+
    rect(12,62,376,23,'#e0ebf4','none',3)+
    titles.map((v,i)=>txt([21,90,217,293][i],78,v,'#40617b',11,'start')).join('')+
    s.states.slice(0,4).map((v,i)=>{
      const y=86+i*28;
      return rect(12,y,376,27,'#fff','none',0)+
        txt(21,y+18,schedule[i],'#183854',13,'start')+
        txt(90,y+18,v?patientName(s,i):'Open slot',v?'#123b56':'#587384',12,'start')+
        txt(217,y+18,v?recordId(s,i):'—','#496683',12,'start')+
        rect(284,y+4,95,19,['#e5f7ed','#fff0dc','#e0efff','#eceff2'][v],'none',6)+
        txt(331,y+18,stages[v],statusColors[v],11);
    }).join('');
}
models.hospital={
  initial:()=>{
    const schedules=[[1,0,2,1,0,0],[0,1,0,0,1,0],[0,1,0,1,0,0],[1,0,0,0,0,0],[0,0,0,1,0,0],[0,0,1,1,0,0]];
    const assigned=schedules.map(a=>a.map((state,i)=>state?i:-1));
    const codes=schedules.map((a,d)=>a.map((_,i)=>101+10*d+i));
    return {schedules,assigned,codes,serial:160,states:schedules[0],clinic:0,day:0,slot:1,patient:1,log:[]};
  },
  cover:{card:true},
  controls:[select('clinic','Clinic',[[0,'General medicine · Room 01'],[1,'Outpatients · Room 02']]),select('day','Clinic date',[0,1,2].map(i=>[i,clinicDay(i)])),
    select('slot','Appointment time',slots.map((slot,i)=>[i,slot])),select('patient','Demo patient',patients.map((v,i)=>[i,v])),
    button('next','Book slot'),button('cancel','Cancel booking'),button('move','Move to next opening')],
  action(s,k){
    s.states=session(s);
    const row=s.day*2+s.clinic,a=s.assigned[row],codes=s.codes[row];
    const i=s.slot,st=s.states[i],time=clinicSlots(s)[i];
    if(k==='slot'||k==='clinic'||k==='day'){
      s.patient=st?a[i]:Math.max(0,patients.findIndex((v,j)=>!a.includes(j)));return;
    }
    let event='';
    if(k==='next'&&st<3){
      if(!st){
        if(a.includes(s.patient))return;
        a[i]=s.patient;codes[i]=++s.serial;
      }
      s.states[i]++;event=stages[st+1];
    }else if(k==='cancel'&&st===1){
      a[i]=-1;s.states[i]=0;event='Cancelled';
    }else if(k==='move'&&st===1){
      const to=s.states.findIndex((v,j)=>j>i&&!v);
      if(to<0)return;
      s.states[to]=1;s.states[i]=0;a[to]=a[i];a[i]=-1;codes[to]=codes[i];s.slot=to;
      event='Moved to '+clinicSlots(s)[to];
    }else return;
    s.log.unshift([recordId(s),clinicDay(s.day)+' · '+time,event]);s.log=s.log.slice(0,4);
  },
  render(s){
    const st=s.states[s.slot],time=clinicSlots(s)[s.slot],available=s.states.filter(v=>v===0).length;
    const row=s.day*2+s.clinic,who=patientName(s,s.slot);
    const conflict=!st&&s.assigned[row].includes(s.patient);
    const waiting=s.states.flatMap((status,i)=>status===2?[[clinicSlots(s)[i]+' · '+patientName(s,i),recordId(s,i)]]:[]);
    return {art:clinicArt(s),labels:{next:['Book slot','Check in','Complete visit','Visit complete'][st]},
      disabled:{next:st===3||conflict,cancel:st!==1,move:st!==1||!s.states.some((v,i)=>i>s.slot&&!v)},
      status:conflict?'This patient already has a visit in this session. Choose another demo patient.':
        `${time} · ${st?who+' · '+recordId(s)+' · ':''}${stages[st]}. ${available} of 6 slots available.`,alert:conflict,
      extra:info('Booked',s.states.filter(v=>v===1).length,'Completed',s.states.filter(v=>v===3).length)+
        logPanel('Waiting room',waiting.length?waiting:[['No patients waiting','']])+
        (s.log.length?logPanel('Recent activity',s.log.map(([id,when,what])=>[id+' · '+when,what])):'')};
  }
};

// Board images are illustrative renders. Logic is calculated for each sensor sample.
const equipment=(name)=>`<image href="${name}.webp" width="400" height="200"/>`;
const meter=(x,y,width,amount,trip,color)=>rect(x,y,width,6,'#355266','none',3)+
  rect(x,y,width*amount,6,color,'none',3)+line(x+width*trip,y-4,x+width*trip,y+10,white,1.6);
const logPanel=(caption,rows)=>`<div class="lab-log"><strong>${caption}</strong>${rows.map(([k,v])=>`<p><span>${k}</span><b>${v}</b></p>`).join('')}</div>`;
function controller(s,dual){
  const sensor=s.temp*10,threshold=dual?s.tempRef*10:s.ref;
  const heat=sensor>threshold, light=!dual||s.light>s.lightRef;
  const on=heat&&light,lit=on?gold:pale;
  const rows=dual?[['Light',s.light+'%',s.light/100,s.lightRef/100,light],['LM35',s.temp+' °C',s.temp/60,s.tempRef/60,heat]]:
    [['LM35',s.temp+' °C',s.temp/60,s.ref/600,heat],['Sensor',sensor+' mV',sensor/600,s.ref/600,heat]];
  const art=equipment((dual?'dual':'thermal')+(on?'-on':'-off'))+
    rect(218,10,172,180,'#081d2afb','#67818d99',10)+
    txt(231,32,dual?'DUAL INPUT':'TEMP SWITCH',pale,11,'start')+
    dot(374,27,4,on?'#ffcf62':'#607c8d')+
    rows.map(([k,v,amt,limit,pass],i)=>{
      const y=61+47*i;
      return txt(231,y,k,pale,13,'start')+txt(377,y,v,white,17,'end')+
        meter(231,y+11,144,amt,limit,pass?mint:blue)
    }).join('')+line(231,143,377,143,'#365161',1)+txt(231,170,'Relay',pale,14,'start')+
    txt(377,172,on?'ON':'OFF',lit,23,'end');
  const compare=(v,ref,u)=>v+u+' '+(v>ref?'&gt;':v===ref?'=':'&lt;')+' '+ref+u;
  const extra=dual?logPanel('Comparator outputs',[
    ['Light · '+compare(s.light,s.lightRef,'%'),light?'High':'Low'],
    ['LM35 · '+compare(sensor,threshold,' mV'),heat?'High':'Low'],
    ['74HC08 AND gate',Number(light)+' AND '+Number(heat)+' = '+Number(on)]
  ]):info('LM35 output',sensor+' mV','Switching point',threshold/10+' °C')+
  logPanel('Sensor readings',s.history.map(([temp,r])=>[temp+' °C · '+temp*10+' mV vs '+r+' mV',temp*10>r?'Relay on':'Relay off']));
  const status=dual?(on?'Both inputs high. Relay energised.':`Relay off. ${!light&&!heat?'Both inputs are':!light?'Light is':'Temperature is'} at or below ${!light&&!heat?'their thresholds.':'its threshold.'}`):
    `Relay ${on?'on':'off'} · ${sensor===threshold?'At the threshold.':Math.abs(sensor-threshold)+' mV '+(heat?'above':'below')+' the reference.'} ${threshold<600?'Switches on above '+threshold/10+' °C.':'The reference is at the upper limit.'}`;
  return {art,status,extra,labels:{cycle:s.running?'Pause cycle':'Run heating cycle',scene:s.dark?'Restore daylight':'Simulate shade'}};
}
models.dual={
  initial:()=>({light:72,temp:26,lightRef:50,tempRef:30,dark:false}),cover:{temp:36},
  controls:[range('light','Light input',0,100,'%'),range('lightRef','Light threshold',0,100,'%'),range('temp','Temperature',0,60,' °C'),range('tempRef','Temperature threshold',0,60,' °C'),button('scene','Simulate shade'),button('warm','Bright & warm preset')],
  action(s,k){
    if(k==='scene'){s.dark=!s.dark;s.light=s.dark?12:85}
    if(k==='warm'){s.dark=false;s.light=85;s.temp=39}
    if(k==='light')s.dark=s.light<35;
  },
  render:s=>controller(s,true)
};
models.thermal={
  initial:()=>({temp:29,ref:300,history:[[29,300]],running:false,direction:1}),cover:{temp:36},period:560,
  controls:[range('temp','Temperature',0,60,' °C'),range('ref','Reference',0,600,' mV',10),button('cycle','Run heating cycle'),button('equal','Match reference')],
  action(s,k){
    if(k==='cycle'){s.running=!s.running;return}
    if(k==='tick'){
      const lo=Math.max(0,s.ref/10-5),hi=Math.min(60,s.ref/10+5);
      if(s.temp>=hi)s.direction=-1;
      if(s.temp<=lo)s.direction=1;
      s.temp+=s.direction;
    }else{s.running=false;if(k==='equal')s.temp=s.ref/10}
    s.history.unshift([s.temp,s.ref]);s.history.length=Math.min(4,s.history.length);
  },
  render:s=>controller(s,false)
};

// Local, deterministic network demonstrations. No probes, sockets or requests.
const networkHosts=['10.0.1.10','10.0.2.10'];
const hms=(seconds)=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(i=>String(i).padStart(2,'0')).join(':');
const activity=(x,y,active)=>dot(x,y,6,active?'#50f7b335':'#ff7d5a36')+dot(x,y,3,active?'#57ebb5':peach);
const routeDevices=['PC A','SW 01','Router A','Router B','SW 02','PC B'];
const hop=[[75,127],[75,78],[149,69],[251,69],[325,78],[325,127]];
const pingSteps=[0,1,2,3,4,5,4,3,2,1,0];
models.campus={
  initial:()=>({link:true,back:true,sent:false,running:false,step:0,seq:0,lost:0,log:[]}),
  cover:{sent:true,step:10,seq:1,card:true},period:345,
  controls:[button('ping','Send ping'),button('back','Remove return route'),button('link','Disconnect link')],
  action(s,k){
    if(k==='link'||k==='back'){s[k]=!s[k];s.running=s.sent=false;s.step=0;return}
    if(k==='ping'){s.sent=true;s.running=true;s.seq++;s.step=0;return}
    if(k!=='tick'||!s.running)return;
    s.step++;
    if(s.step===(s.link?(s.back?10:7):2)){
      s.running=false;
      if(s.step!==10)s.lost++;
      s.log.unshift(['ICMP #'+s.seq,s.step===10?'Reply · '+(3+(s.seq*7%13)/10).toFixed(1)+' ms':s.step===7?'Timeout · Router B':'Link down · Router A']);
      s.log=s.log.slice(0,4);
    }
  },
  render(s){
    const step=s.step,failed=s.sent&&!s.running&&step!==10,ok=s.sent&&!failed&&!s.running;
    const badge=s.card?'Ping test':s.running?(step>=5?'Reply':'Request'):failed?'Dropped':ok?'Delivered':'Ready';
    const a=pingSteps[step],where=routeDevices[a];
    const top=rect(0,0,400,34,'#071927ed','none',0)+activity(18,17,s.link)+
      txt(30,22,'CAMPUS  /  ICMP',white,12,'start')+txt(385,22,badge.toUpperCase(),failed?peach:mint,12,'end');
    let art=equipment('campus-rig')+top+
      txt(75,49,'LAN A',pale,11)+txt(325,49,'LAN B',pale,11)+
      txt(149,49,'R1',white,12)+txt(251,49,'R2',white,12)+
      rect(134,121,132,43,'#071e2aeb','#6698a768',7)+
      txt(200,138,s.link?'Transit link up':'Transit link down',s.link?mint:peach,12)+
      txt(200,155,s.back?'Return route set':'No return route',s.back?pale:gold,11)+
      [75,325].map((x,i)=>rect(x-55,176,110,19,'#071926f2','none',4)+txt(x,190,networkHosts[i],white,12)).join('');
    if(!s.link)art+=path('M193 83l14 14m-14 0 14-14',peach,3);
    const hopPath='M75 127L75 87L149 87L251 87L325 87L325 127';
    if(s.card){
      art+=`<path d="${hopPath}" fill="none" stroke="#8ff2e5" stroke-dasharray="3 5" stroke-width="1.3"/><circle r="4.1" class="packet-animation" fill="#ffda85" stroke="#492711"><animateMotion dur="3.6s" repeatCount="indefinite" path="${hopPath}L325 87L251 87L149 87L75 87L75 127"/></circle>`;
    }else if(s.sent){
      const [x,y]=hop[a],c=failed?peach:step>=5?gold:mint;
      art+=dot(x,y,13,c+'33',c,1.2)+rect(x-7,y-5,14,10,c,'#102834',2)+path(`M${x-6} ${y-4}l6 5 6-5`,'#102834',1.4);
    }
    const status=!s.sent?'Ready to ping '+networkHosts[1]+' from '+networkHosts[0]+'.':
      s.running?`ICMP #${s.seq} · ${step>=5?'Echo reply':'Echo request'} at ${where}.`:
      !s.link?'Link down. The request stopped at Router A.':!s.back?'Timed out. The request arrived, but Router B has no return route.':
      `Reply received from 10.0.2.10 · 32 bytes · TTL 62 · ${(3+(s.seq*7%13)/10).toFixed(1)} ms.`;
    const count=s.seq-Number(s.running);
    const extra=info('Completed pings',count,'Packet loss',count?Math.round(s.lost*100/count)+'%':'—')+
      logPanel('Routing table', [['R1 → 10.0.2.0/24',s.link?'via 10.0.0.2':'Link down'],['R2 → 10.0.1.0/24',!s.back?'No route':s.link?'via 10.0.0.1':'Link down']])+
      (s.log.length?logPanel('Ping history',s.log):'');
    return {art,status,extra,alert:failed,disabled:{link:s.running,back:s.running,ping:s.running},labels:{ping:s.running?'Tracing packet…':'Send ping',link:s.link?'Disconnect link':'Reconnect link',back:s.back?'Remove return route':'Restore return route'}};
  }
};
const testURLs=['campus.example/home','campus.example/labs','blocked.example'];
const netStages=['Ready','HTTP hit','DNS hit','Origin','Blocked'];
const stageName=stage=>netStages[stage<0?4:stage];
const mono=(x,y,label,c=white,size=13,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="500" font-family="ui-monospace,Consolas,monospace" fill="${c}">${label}</text>`;
models.dns={
  initial:()=>({page:0,clock:0,dnsUntil:0,cache:[0,0],log:'Send a request to populate the caches.',stage:0,entries:[],hits:0,allowed:0,running:false}),
  cover:{stage:3,dnsUntil:120,cache:[300,0],clock:8,card:true},period:1000,
  controls:[select('page','Sample page',testURLs.map((url,i)=>[i,url])),button('request','Send request'),button('advance','Advance 150 s'),button('clockrun','Start clock'),button('flush','Clear caches')],
  action(s,k){
    if(k==='clockrun'){s.running=!s.running;return}
    if(k==='tick'){s.clock++;return}
    if(k==='advance')s.clock+=150;
    if(k==='flush'){s.dnsUntil=0;s.cache=[0,0];s.log='Both caches cleared. The request history is preserved.';s.stage=0;return}
    if(k!=='request'){s.stage=0;s.log='Send a request to check the current caches.';return}
    if(s.page===2){s.stage=-1;s.log='403 Forbidden. The proxy blocked the domain before lookup.'}
    else{
      s.allowed++;
      if(s.cache[s.page]>s.clock){s.hits++;s.stage=1;s.log='HTTP cache hit. The saved page was returned without a DNS lookup.'}
      else{
        const hit=s.dnsUntil>s.clock;
        if(!hit)s.dnsUntil=s.clock+120;
        s.cache[s.page]=s.clock+300;s.stage=hit?2:3;
        s.log=`HTTP cache miss. ${hit?'DNS cache hit.':'DNS cache miss.'} Saved the new response for 300 seconds.`;
      }
    }
    s.entries.unshift([hms(s.clock)+' · '+['/home','/labs','blocked.example'][s.page],(s.stage<0?'403':'200')+' · '+stageName(s.stage)]);
    s.entries=s.entries.slice(0,5);
  },
  render(s){
    const ttl=end=>Math.max(0,(end||0)-s.clock),blocked=s.stage===-1;
    const a=ttl(s.cache[s.page]),b=s.page===2?0:ttl(s.dnsUntil);
    const phase=blocked?'403 Forbidden':s.stage?'200 OK':'Ready';
    const raw=blocked?'DENY   Domain policy':s.stage===1?'CACHE  Response served locally':s.stage===2?'DNS    Cached 192.0.2.24':s.stage===3?'DNS    Resolved 192.0.2.24':'PROXY  Listening for requests';
    const art=rect(0,0,400,200,'#101d2e','none',0)+rect(0,0,400,33,'#22344a','none',0)+
      ['#ff7c75','#ffc76a','#64d9ab'].map((c,i)=>dot(17+14*i,16,4,c)).join('')+
      mono(68,21,'proxy.log',pale,13)+mono(382,21,hms(s.clock),pale,13,'end')+
      mono(17,61,'GET',mint,15)+mono(55,61,testURLs[s.page],white,15)+
      mono(17,87,raw,blocked?peach:blue,14)+mono(17,111,'HTTP/1.1',pale,14)+mono(99,111,phase,blocked?peach:mint,14)+
      line(17,129,381,129,'#374c60',1)+
      [a,b].map((seconds,i)=>{
        const x=17+i*192,c=i?blue:mint;
        return txt(x,156,i?'DNS TTL':'HTTP TTL',pale,12,'start')+mono(x+172,157,seconds+' s',white,16,'end')+
          rect(x,170,172,7,'#354e62','none',3)+rect(x,170,172*seconds/(i?120:300),7,c,'none',3)
      }).join('');
    return {art,status:s.log,alert:blocked,labels:{clockrun:s.running?'Pause clock':'Start clock'},
      extra:info('HTTP cache hits',s.hits+' of '+s.allowed,'Last result',stageName(s.stage))+
        logPanel('Cache expiry',[['campus.example',ttl(s.dnsUntil)+' s'],['/home',ttl(s.cache[0])+' s'],['/labs',ttl(s.cache[1])+' s']])+
        (s.entries.length?logPanel('Request history',s.entries):'')};
  }
};

// Edge detector on the selected local image. No uploads, camera access or remote calls.
function detect(rgba,w,h,method,high){
  const n=w*h,gray=new Float32Array(n),g=new Float32Array(n),angles=new Uint8Array(n),out=new Uint8Array(n);
  for(let i=0;i<n;i++)gray[i]=.299*rgba[i*4]+.587*rgba[i*4+1]+.114*rgba[i*4+2];
  const canny=method===0,weight=method===2?1:2;
  const around=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
  if(canny){
    const tmp=gray.slice();
    for(let i=w+1;i<n-w-1;i++)gray[i]=(tmp[i]*4+2*(tmp[i-1]+tmp[i+1]+tmp[i+w]+tmp[i-w])+tmp[i-w-1]+tmp[i-w+1]+tmp[i+w-1]+tmp[i+w+1])/16;
  }
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,a=gray[i-w-1],b=gray[i-w+1],c=gray[i+w-1],d=gray[i+w+1];
    const gx=b-a+d-c+weight*(gray[i+1]-gray[i-1]),gy=c-a+d-b+weight*(gray[i+w]-gray[i-w]);
    g[i]=Math.sqrt(gx*gx+gy*gy);
    if(canny)angles[i]=(Math.round(Math.atan2(gy,gx)*4/Math.PI)+4)%4;
    else if(g[i]>=high)out[i]=1;
  }
  if(!canny)return out;
  const stride=[1,w+1,w,w-1],stack=[];
  for(let i=w+1;i<n-w-1;i++){
    const offset=stride[angles[i]];
    if(g[i]<high/2||g[i]<g[i+offset]||g[i]<=g[i-offset])continue;
    if(g[i]>=high){out[i]=1;stack.push(i)}else out[i]=2;
  }
  while(stack.length){
    const i=stack.pop();
    for(const d of around)if(out[i+d]===2){out[i+d]=1;stack.push(i+d)}
  }
  for(let i=0;i<n;i++)if(out[i]===2)out[i]=0;
  return out;
}
const methods=['Canny','Sobel','Prewitt'];
models.vision={
  initial:()=>({method:0,threshold:200,divider:48}),
  cover:{threshold:115},
  controls:[select('method','Edge detector',methods.map((m,i)=>[i,m])),range('threshold','Threshold',10,400,'',5),range('divider','Photo width',0,100,'%'),{key:'photo',label:'Try your own photo',file:true}],
  render(s){return {status:`${methods[s.method]} · ${s.method===0?'Low '+s.threshold/2+' / high '+s.threshold:'Threshold '+s.threshold}. Drag the divider to compare the photo and its edges.`}}
};
function visionBoard(el){
  const canvas=document.createElement('canvas'),w=canvas.width=800,h=canvas.height=400;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  el.replaceChildren(canvas);
  let original,edge,key='',current,source,localURL;
  function draw(s){
    current=s;
    if(!original)return;
    const code=s.method+'-'+s.threshold;
    if(code!==key){
      const values=detect(original.data,w,h,s.method,s.threshold);
      edge=ctx.createImageData(w,h);
      for(let i=0;i<values.length;i++){
        const j=i*4,b=values[i];
        edge.data[j]=b?164:8;edge.data[j+1]=b?248:38;edge.data[j+2]=b?222:44;edge.data[j+3]=255;
      }
      key=code;
    }
    const cut=Math.round(s.divider*w/100);
    ctx.putImageData(edge,0,0);
    if(cut)ctx.putImageData(original,0,0,0,0,cut,h);
    if(cut>0&&cut<w){
      ctx.fillStyle=gold;ctx.fillRect(cut-2,0,4,h);
      ctx.beginPath();ctx.arc(cut,200,12,0,Math.PI*2);ctx.fill();
    }
  }
  function free(){if(localURL){URL.revokeObjectURL(localURL);localURL=null}}
  function load(file){
    free();
    const img=new Image();
    source=img;
    img.onload=()=>{
      if(img!==source)return;
      free();
      const scale=(file?Math.min:Math.max)(w/img.width,h/img.height);
      ctx.fillStyle=deep;ctx.fillRect(0,0,w,h);
      ctx.drawImage(img,(w-img.width*scale)/2,file?(h-img.height*scale)/2:-img.height*scale*.067,img.width*scale,img.height*scale);
      original=ctx.getImageData(0,0,w,h);key='';
      if(current)draw(current);
    };
    img.onerror=()=>{
      if(img!==source)return;
      free();
      const message=el.closest('.lab')?.querySelector('.lab-result');
      if(message)message.textContent='Unable to read that photo. Choose a JPEG, PNG or WebP file.';
    };
    img.src=file?(localURL=URL.createObjectURL(file)):'uet-peshawar.webp';
  }
  load();
  return {draw,load,dispose(){source=null;free()}};
}
function poster(id,element){
  if(id==='raabta')return tagCard(element);
  if(id==='vacuum')return window.vacuumRoom.poster(element);
  const model=models[id],s=Object.assign(model.initial(),model.cover);
  if(id==='vision'){visionBoard(element).draw(s);return}
  element.innerHTML=board(model.render(s).art);
}
function controlMarkup(c){
  if(c.options)return `<label>${c.label}<select data-key="${c.key}">${c.options.map(([k,label])=>`<option value="${k}">${label}</option>`).join('')}</select></label>`;
  if(c.file)return `<label>${c.label}<input data-key="${c.key}" type="file" accept="image/png,image/jpeg,image/webp"></label>`;
  if(c.min!==undefined)return `<label><span>${c.label} <b data-readout="${c.key}"></b></span><input data-key="${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}"></label>`;
  return `<button type="button" data-key="${c.key}">${c.label}</button>`;
}
function clinicView(art){
  art.removeAttribute('aria-hidden');
  art.innerHTML=`<section class="appointments" aria-label="Appointment schedule">
    <header><strong>✚ &nbsp;Outpatient desk</strong><span></span></header>
    <div class="clinic-room"><b></b><span></span></div>
    <div class="clinic-grid">${times(6,i=>`<button type="button" data-slot="${i}"></button>`)}</div>
    <div class="clinic-room"><span class="clinic-free"></span><small>Demo schedule</small></div></section>`;
  const $=q=>art.querySelector(q);
  return s=>{
    $('header span').textContent=clinicDay(s.day);
    $('.clinic-room b').textContent=clinics[s.clinic];
    $('.clinic-room span').textContent='Room 0'+(s.clinic+1);
    $('.clinic-free').textContent=s.states.filter(v=>v===0).length+' open slots';
    for(const b of art.querySelectorAll('[data-slot]')){
      const i=Number(b.dataset.slot),st=s.states[i];
      b.setAttribute('aria-pressed',String(i===s.slot));
      b.innerHTML=`<strong>${clinicSlots(s)[i]}</strong><small>${st?patientName(s,i):"Open"}</small><span style="color:${statusColors[st]}">${stages[st]}</span>`;
    }
  };
}

function mount(p,el){
  if(p.id==='raabta')return tagDemo(p,el);
  if(p.id==='vacuum')return window.vacuumRoom.mount(p,el);
  const model=models[p.id];
  let s=model.initial(),timer=null,paused=false;
  const enhanced=['route','tank','radar','water','hospital','dual','thermal','campus','dns'].includes(p.id);
  el.innerHTML=`<div class="lab${enhanced?' instrument lab-'+p.id:''}">
    <div><div class="work-art board-${p.id}" aria-hidden="true"></div>
    <div class="lab-result" role="status" aria-live="polite"></div><div class="lab-extra"></div></div>
    <div class="lab-inputs">
      <div class="lab-label"><h3>${p.id==='route'?'Route options':p.id==='vision'?'Image processing':p.id==='hospital'||p.id==='raabta'?'Interactive preview':'Simulation'}</h3>
      <button type="button" data-key="reset">Reset</button></div>
      ${model.controls.map(controlMarkup).join('')}
      ${p.external?`<a href="${p.external}" target="_blank" rel="noopener">Open bilingual demo ↗</a>`:''}
    </div></div><p class="lab-note">${p.scope}</p>`;
  const lab=el.querySelector('.lab'),art=lab.querySelector('.work-art'),output=lab.querySelector('.lab-result');
  const extra=lab.querySelector('.lab-extra');
  const maps=p.id==='route'?streetPlanner(art,output,extra):null;
  const clinic=p.id==='hospital'?clinicView(art):null;
  const image=p.id==='vision'?visionBoard(art):null;
  const fields=model.controls.map(c=>[c,lab.querySelector(`[data-key="${c.key}"]`)]);
  function refresh(){
    const view=model.render(s);
    output.classList.toggle('is-alert',!!view.alert);
    if(maps){
      lab.querySelector('[data-key="closed"]').parentElement.hidden=!s.mode;
      lab.querySelector('[data-key="block"]').hidden=!s.mode;
      for(const key of ['from','to']){
        const options=lab.querySelector('[data-key="'+key+'"]').options;
        [...options].forEach((o,i)=>{o.textContent=(s.mode?places:landmarks)[i]});
      }
      if(s.mode)maps.cancel();
    }
    if(maps&&!s.mode)maps.update(s);
    else{
      if(clinic){
        clinic(s);
        lab.querySelector('[data-key="patient"]').disabled=!!s.states[s.slot];
        [...lab.querySelector('[data-key="slot"]').options].forEach((o,i)=>{o.textContent=clinicSlots(s)[i]+' · '+stages[s.states[i]]});
      }else if(image)image.draw(s);else art.innerHTML=board(view.art);
      if(output.textContent!==view.status)output.textContent=view.status;
      extra.innerHTML=view.extra||'';
    }
    for(const [c,field] of fields){
      if(field.tagName==='BUTTON'){
        field.textContent=view.labels?.[c.key]||c.label;
        field.disabled=!!view.disabled?.[c.key];
      }else if(!c.file){
        field.value=s[c.key];
        if(c.min!==undefined)lab.querySelector(`[data-readout="${c.key}"]`).textContent=s[c.key]+c.unit;
      }
    }
    syncTimer();
  }
  function syncTimer(){
    if(s.running&&!paused&&!timer)timer=setInterval(()=>{model.action(s,'tick');refresh()},model.period||340);
    if((paused||!s.running)&&timer){clearInterval(timer);timer=null}
  }
  if(image){
    // The slider and the draggable divider share a single position.
    function moveDivider(e){
      const bounds=art.getBoundingClientRect();
      s.divider=cap(Math.round((e.clientX-bounds.left)*100/bounds.width),0,100);
      refresh();
    }
    art.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      art.setPointerCapture(e.pointerId);
      moveDivider(e);
    });
    art.addEventListener('pointermove',e=>{
      if(art.hasPointerCapture(e.pointerId))moveDivider(e);
    });
  }
  lab.addEventListener('click',e=>{
    const target=e.target.closest('button');
    if(!target)return;
    if(target.hasAttribute('data-slot')){
      s.slot=Number(target.dataset.slot);model.action(s,'slot');refresh();return;
    }
    const key=target.dataset.key;
    if(key==='reset'){
      s=model.initial();
      if(image){lab.querySelector('[type=file]').value='';image.load()}
    }else model.action(s,key);
    refresh();
  });
  lab.addEventListener('input',e=>{
    const f=e.target;
    if(f.type==='file'){
      const file=f.files[0];
      if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>15*1024*1024){output.textContent='Select a JPEG, PNG or WebP file up to 15 MB.';return}
      image.load(file);
    }else{
      s[f.dataset.key]=Number(f.value);
      model.action?.(s,f.dataset.key);
    }
    refresh();
  });
  refresh();
  return {
    setPaused(value){paused=value;syncTimer()},
    dispose(){clearInterval(timer);maps?.cancel();image?.dispose()}
  };
}
return {poster,mount};
})();
