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
models.radar={
  initial:()=>({km:3,speed:15,bearing:55,running:false}),
  cover:{card:true},period:500,
  controls:[range('km','Target range',.5,6,' km',.01),range('speed','Closing speed',-30,30,' m/s'),range('bearing','Bearing',0,359,'°'),button('run','Track target'),button('reverse','Reverse direction')],
  action(s,k){
    if(k==='run')s.running=!s.running;
    if(k==='reverse')s.speed=-s.speed;
    if(k==='tick'){
      s.km=cap(+(s.km-s.speed/100).toFixed(2),.5,6);
      if(s.km<=.5||s.km>=6)s.running=false;
    }
  },
  render(s){
    const a=s.bearing*Math.PI/180,r=s.km*12,delay=Number((s.km*2/.3).toFixed(1)),hz=Math.round(s.speed*200/3);
    const x=100+r*Math.sin(a),y=100-r*Math.cos(a),freq=(hz>0?'+':'')+hz.toLocaleString('en-US')+' Hz';
    const gradId=s.card?'scopeCard':'scopeLive',state=s.speed===0?'Stationary':s.speed>0?'Closing':'Receding';
    const sweep=times(44,i=>path(`M100 100L${100+72*Math.sin(a-i*.024)} ${100-72*Math.cos(a-i*.024)}`,`rgba(57,247,162,${.48*(1-i/44)})`,2.2));
    const trail=times(s.speed?4:0,i=>{
      const rad=r+Math.sign(s.speed)*(i+1)*4;
      return rad>0&&rad<72?dot(100+rad*Math.sin(a),100-rad*Math.cos(a),1.6,'rgba(255,206,100,'+(1-(i+1)*.19)+')'):'';
    });
    const art=rect(0,0,400,200,'#061521','none',0)+
      `<defs><radialGradient id="${gradId}"><stop stop-color="#125247"/><stop offset="1" stop-color="#061c1f"/></radialGradient></defs>`+
      dot(100,100,83,'#0b202c','#345568',1)+dot(100,100,73,'url(#'+gradId+')','#50be9b',1)+
      times(6,i=>dot(100,100,12*(i+1),'none','#4f9d87a3',.69))+
      times(72,i=>{
        const angle=i*Math.PI/36,dx=Math.sin(angle),dy=Math.cos(angle),len=i%3===0?6:2;
        return line(100+dx*74,100+dy*74,100+dx*(74+len),100+dy*(74+len),'#87cdb7',.9)+
          (i%9===0?line(100,100,100+72*dx,100+72*dy,'#85beac79',.8):'');
      })+
      times(4,i=>txt(100+91*Math.sin(i*Math.PI/2),104-91*Math.cos(i*Math.PI/2),'NESW'[i],pale,11))+
      `<g class="radial-sweep" style="animation-delay:-${typeof performance==='undefined'?0:(performance.now()%3600)}ms">${sweep}${line(100,100,100+Math.sin(a)*72,100-Math.cos(a)*72,'#7effcb',1.45)}</g>`+
      line(100,100,x,y,'#fcd27c',1.2,'2 3')+dot(100,100,2.4)+trail+dot(x,y,9,'#f8bd462d')+dot(x,y,3.7,gold,'#fff6d8',1.2)+dot(x,y,7,'none',gold,.75)+
      line(201,20,201,180,'#24434e',1)+txt(220,29,'TRACK 01',mint,11,'start')+txt(383,29,'10 GHz',pale,11,'end')+
      txt(220,57,Number(s.km.toFixed(2))+' km',white,22,'start')+txt(382,56,String(s.bearing).padStart(3,'0')+'°',pale,15,'end')+
      txt(220,78,state+' · '+Math.abs(s.speed)+' m/s',blue,12,'start')+
      line(220,90,382,90,'#294954',1)+txt(220,110,'ECHO DELAY',pale,10,'start')+
      txt(220,133,delay+' μs',white,20,'start')+txt(220,155,'DOPPLER SHIFT',pale,10,'start')+
      txt(220,180,freq,gold,21,'start');
    return {art,status:`Echo after ${delay} μs. ${state} target · ${freq}.`,
      labels:{run:s.running?'Pause tracking':'Track target'},
      extra:s.card?'':radarChart(delay,hz)};
  }
};

// The QR code encodes the public fictional tag, never a guardian account.
function tagCard(element){
  element.innerHTML=`<div class="qr-tile"><img src="raabta-tag.svg" alt="Raabta sample QR tag">
    <div><strong>Raabta</strong><span>QR safety tag</span><small>Scan to try · English / <span lang="ur" dir="rtl">اردو</span></small></div></div>`;
}
function tagDemo(p,el){
  el.innerHTML=`<div class="tag-demo">
    <img src="raabta-tag.svg" alt="Scan to open Raabta’s fictional finder tag">
    <div><h3>Try the Raabta finder form</h3><p>Scan this code with your phone or open the live app. Switch between English and Urdu and try a sample report.</p>
    <a class="work-demo" href="${p.external}" target="_blank" rel="noopener">Open finder demo ↗</a>
    <a href="https://raabta-qr.vercel.app/" target="_blank" rel="noopener">Open Raabta ↗</a></div>
    </div><p class="lab-note">${p.scope}</p>`;
  return {dispose(){},setPaused(){}};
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
function recordId(s){return 'V'+String(s.day*20+s.clinic*10+s.slot+101)}
function clinicArt(s){
  const schedule=clinicSlots(s),st=s.states[s.slot],record=recordId(s);
  const art=rect(0,0,400,200,'#e8eff5','none',0)+rect(0,0,400,37,'#0a3856','none',0)+
    rect(13,8,21,21,'#15af9b','none',5)+line(18,18.5,29,18.5,white,3)+line(23.5,13,23.5,24,white,3)+txt(43,24,'Appointments',white,15,'start')+
    txt(384,23,clinicDay(s.day),pale,12,'end')+
    txt(15,57,clinics[s.clinic],'#132d47',13,'start')+txt(384,57,'Room 0'+(s.clinic+1),'#3b5969',12,'end')+
    s.states.map((v,i)=>{
      const x=14+i%3*126,y=66+Math.floor(i/3)*51,c=statusColors[v],sel=s.slot===i;
      return rect(x,y,119,45,sel?'#f2fffc':'#fff',sel?'#0f8479':'#dce5ec',6)+
        txt(x+9,y+18,schedule[i],'#0a2c43',14,'start')+txt(x+110,y+17,v?'V'+(101+s.day*20+s.clinic*10+i):'+',v?'#506878':c,v?10:15,'end')+
        dot(x+12,y+32,3,c)+txt(x+20,y+36,stages[v],c,11,'start')
    }).join('')+
    txt(15,185,s.states.filter(v=>v===0).length+' open slots','#276555',12,'start')+txt(383,185,'DEMO SCHEDULE','#51677b',10,'end');
  return art;
}
models.hospital={
  initial:()=>{
    const schedules=[[1,0,2,1,0,0],[0,1,0,0,1,0],[0,1,0,1,0,0],[1,0,0,0,0,0],[0,0,0,1,0,0],[0,0,1,1,0,0]];
    return {schedules,states:schedules[0],clinic:0,day:0,slot:1,log:[]};
  },
  controls:[select('clinic','Clinic',[[0,'General medicine · Room 01'],[1,'Outpatients · Room 02']]),select('day','Clinic date',[0,1,2].map(i=>[i,clinicDay(i)])),
    select('slot','Appointment time',slots.map((slot,i)=>[i,slot])),button('next','Book slot'),button('cancel','Cancel booking')],
  action(s,k){
    s.states=session(s);
    const st=s.states[s.slot],time=clinicSlots(s)[s.slot];
    if(k==='next'&&st<3)s.states[s.slot]++;
    else if(k==='cancel'&&st===1)s.states[s.slot]=0;
    else return;
    s.log.unshift([recordId(s),clinicDay(s.day)+' · '+time,k==='cancel'?'Cancelled':stages[st+1]]);
    s.log=s.log.slice(0,3);
  },
  render(s){
    const st=s.states[s.slot],time=clinicSlots(s)[s.slot],available=s.states.filter(v=>v===0).length;
    return {art:clinicArt(s),labels:{next:['Book slot','Check in','Complete visit','Visit complete'][st]},disabled:{next:st===3,cancel:st!==1},
      status:`${time} · ${st?recordId(s)+' · ':''}${stages[st]}. ${available} of 6 slots available.`,
      extra:info('Bookings',s.states.filter(v=>v===1).length,'Checked in',s.states.filter(v=>v===2).length)+
        `<div class="clinic-log"><strong>Recent activity</strong>${s.log.length?s.log.map(([id,when,what])=>`<p><b>${id}</b> ${when} <span>${what}</span></p>`).join(''):'<p>Select a time on the schedule to manage a visit.</p>'}</div>`};
  }
};

function lamp(on,x,y){
  const c=on?gold:dim;
  return dot(x,y,27,on?'#ffcc6829':'none')+dot(x,y,15,on?gold:deep,c)+path(`M${x-6} ${y+21}h12m-10 5h8`,c,2)+
    times(7,i=>{const a=.75*Math.PI+i*.25*Math.PI;return line(x+23*Math.cos(a),y+23*Math.sin(a),x+29*Math.cos(a),y+29*Math.sin(a),c,2)});
}
models.dual={
  initial:()=>({light:72,temp:42,lightRef:50,tempRef:60}),cover:{temp:70},
  controls:[range('light','Light input',0,100,'%'),range('lightRef','Light reference',0,100,'%'),range('temp','Temperature input',0,100,'%'),range('tempRef','Temperature reference',0,100,'%')],
  render(s){
    const l=s.light>s.lightRef,t=s.temp>s.tempRef,on=l&&t;
    const row=(y,name,high)=>rect(22,y-22,108,44,deep,high?mint:dim,6)+txt(76,y+5,name,white,14)+line(130,y,172,y,high?mint:dim,2)+dot(150,y,4,high?mint:dim);
    return {art:row(74,'Light  '+(l?'1':'0'),l)+row(126,'Temp  '+(t?'1':'0'),t)+
      path('M172 54h36a46 46 0 0 1 0 92h-36Z',mint,2,'#184448')+txt(207,106,'AND',white,17)+line(254,100,310,100,on?gold:dim,3)+lamp(on,337,100)+txt(337,157,on?'ON':'OFF',on?gold:pale,14),
      status:`Light ${l?'high':'low'} · Temperature ${t?'high':'low'}. ${on?'Both high. Relay energised.':'Relay off. Both signals must exceed their references.'}`};
  }
};
models.thermal={
  initial:()=>({temp:29,ref:300}),cover:{temp:36},
  controls:[range('temp','Temperature',0,60,' °C'),range('ref','Reference',0,600,' mV',10)],
  render(s){
    const on=s.temp*10>s.ref;
    return {art:rect(36,28,22,115,deep,pale,11)+dot(47,148,20,deep,pale)+dot(47,148,14,peach)+
      rect(42,138-s.temp*1.65,10,10+s.temp*1.65,peach)+txt(106,58,s.temp+' °C',white,20)+txt(106,79,s.temp*10+' mV',pale,13)+
      path('M75 93H174M75 127H174',mint)+txt(117,151,s.ref+' mV',gold,14)+path('M174 55L264 110L174 165Z',mint,2,'#1b4948')+
      txt(190,98,'+',white,18)+txt(190,131,'−',white,18)+line(264,110,307,110,on?gold:dim,3)+lamp(on,337,104)+txt(337,159,on?'ON':'OFF',white),
      status:`Sensor ${s.temp*10} mV · Reference ${s.ref} mV. Relay ${on?'on':'off'}. It turns on above ${s.ref/10} °C.`};
  }
};

const boxNode=(x,y,text,c)=>rect(x-49,y-19,98,38,deep,c,7)+txt(x,y+5,text,white,14);
models.campus={
  initial:()=>({link:true,back:true,sent:false}),cover:{sent:true},
  controls:[button('ping','Send ping'),button('back','Remove return route'),button('link','Disconnect link')],
  action(s,k){s.sent=k==='ping';if(k==='link')s.link=!s.link;if(k==='back')s.back=!s.back},
  render(s){
    const a=s.sent&&s.link?mint:dim,b=s.sent&&s.back&&s.link?gold:dim;
    return {art:boxNode(80,65,'Router A',mint)+boxNode(320,65,'Router B',mint)+
      line(129,56,268,56,a,2,s.link?'':'5 6')+path('M258 50l10 6-10 6',a)+line(271,75,132,75,b,2,s.link&&s.back?'':'5 6')+path('M142 69l-10 6 10 6',b)+
      txt(200,38,s.link?'Request':'Link down',s.link?pale:peach,13)+txt(200,100,s.back?'Reply':'No route',s.back?pale:peach,13)+
      [80,320].map((x,i)=>line(x,84,x,126,dim)+rect(x-24,103,48,11,dim,deep,2)+times(5,j=>dot(x-16+j*8,108,2,blue))+rect(x-25,126,50,29,deep,white,3)+line(x,155,x,162,pale)+line(x-12,162,x+12,162,pale)+txt(x,183,`10.0.${i+1}.10`,white,13)).join(''),
      labels:{link:s.link?'Disconnect link':'Reconnect link',back:s.back?'Remove return route':'Restore return route'},
      status:!s.sent?'Ready to send a test packet between two subnets.':!s.link?'Link down. Router A cannot reach Router B.':!s.back?'Timed out. The request arrived, but Router B has no route back.':'Reply received. Both the request and the return path worked.'};
  }
};
const testURLs=['campus.example/home','campus.example/labs','blocked.example'];
models.dns={
  initial:()=>({page:0,clock:0,dnsUntil:0,cache:[0,0],log:'Choose a page and send a sample request.',stage:0}),
  cover:{stage:3,dnsUntil:120,cache:[300,0]},
  controls:[select('page','Sample page',testURLs.map((url,i)=>[i,url])),button('request','Send request'),button('advance','Advance 150 s')],
  action(s,k){
    if(k==='advance')s.clock+=150;
    if(k!=='request'){s.stage=0;s.log='Send a request to check the current caches.';return}
    if(s.page===2){s.stage=-1;s.log='Blocked by the domain filter before any cache or origin lookup.';return}
    if(s.cache[s.page]>s.clock){s.stage=1;s.log='HTTP cache hit. The proxy served a saved response and skipped DNS.';return}
    const hit=s.dnsUntil>s.clock;
    if(!hit)s.dnsUntil=s.clock+120;
    s.cache[s.page]=s.clock+300;s.stage=hit?2:3;
    s.log=`HTTP cache miss. ${hit?'DNS cache hit.':'DNS cache miss. Sample address resolved.'} Response saved for 300 s.`;
  },
  render(s){
    const ttl=end=>Math.max(0,(end||0)-s.clock);
    return {art:txt(29,40,'GET',mint,14,'start')+txt(68,40,testURLs[s.page],white,14,'start')+txt(370,40,s.clock+' s',gold,14,'end')+
      line(40,91,360,91,dim,2,'5 6')+boxNode(76,91,'Filter',s.stage<0?peach:mint)+boxNode(200,91,'HTTP cache',s.stage>=1?mint:dim)+boxNode(324,91,'DNS',s.stage>=2?mint:dim)+
      txt(76,143,s.page===2?'Block':'Allow',s.page===2?peach:mint,16)+txt(200,143,ttl(s.cache[s.page])+' s',white,19)+txt(324,143,(s.page===2?0:ttl(s.dnsUntil))+' s',white,19)+txt(200,176,'REMAINING CACHE TIME',pale,11),
      status:s.log};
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
    <header><strong>✚ &nbsp;Appointments</strong><span></span></header>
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
      b.innerHTML=`<strong>${clinicSlots(s)[i]}</strong><span style="color:${statusColors[st]}">${stages[st]}</span>`;
    }
  };
}

function mount(p,el){
  if(p.id==='raabta')return tagDemo(p,el);
  if(p.id==='vacuum')return window.vacuumRoom.mount(p,el);
  const model=models[p.id];
  let s=model.initial(),timer=null,paused=false;
  const enhanced=['route','tank','radar','water','hospital'].includes(p.id);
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
      s.slot=Number(target.dataset.slot);refresh();return;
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
