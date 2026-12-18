// Independent browser models. All data is synthetic and resets when a demo closes.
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

function pump(s){
  if (s.level<=250) s.command=true;
  if (s.level>=850) s.command=false;
  return s.stuck || s.command;
}
models.tank={
  initial:()=>({level:200,demand:12,command:true,stuck:false,minutes:0}),
  cover:{level:640},
  controls:[select('demand','Water use',[[12,'Peak · 12 L/min'],[1.5,'Normal · 1.5 L/min']]),button('advance','Advance 5 min'),button('fault','Simulate stuck pump')],
  action(s,k){
    if(k==='fault'){s.stuck=!s.stuck;if(s.stuck){s.level=840;s.command=true}}
    if(k==='advance'||(k==='fault'&&s.stuck)){
      for(let i=0;i<5;i++){s.level=cap(s.level+(pump(s)?40:0)-s.demand,0,1000);s.minutes++;pump(s)}
    }
  },
  render(s){
    const on=pump(s),fault=on&&!s.command,pct=s.level/10,y=161-1.21*pct;
    return {art:rect(44,32,125,136,'#143f4c',pale,11)+rect(50,y,113,Math.max(0,162-y),'#278aaa','none',3)+
      path(`M50 ${y}q14 -5 28 0t28 0t28 0t28 0`,blue,3)+
      times(9,i=>line(52,52+i*12,60+(i%2)*6,52+i*12,pale,1))+
      path('M92 60V18H226V59',on?mint:dim,5)+dot(226,75,16,deep,on?mint:dim,3)+path('M219 68L236 75L219 82Z',mint,1,mint)+line(226,91,226,116,pale,4)+
      txt(111,143,`${Math.round(pct)}%`,white,26)+txt(292,58,'INLET PUMP',pale,12)+txt(292,84,on?'ON':'OFF',fault?peach:mint,24)+
      line(207,130,360,130,dim,1)+txt(286,153,`${s.level} / 1,000 L`,white,16)+txt(286,174,`${s.minutes} min elapsed`,pale,12),
      labels:{fault:s.stuck?'Clear pump fault':'Simulate stuck pump'},
      status:fault?'Stop command sent, but the pump is still running. Clear the fault.':`${s.level} L stored. ${on?'Filling until the 85% stop point.':'Pump stopped. Refilling starts at 25%.'}`};
  }
};

// An illustrative road network, with an isolated branch for the no-route case.
const places=['Hayatabad','KTH','University','Saddar','Khyber Bazaar','LRH','Gulbahar','Ring Road','Hashtnagri','City Centre','Dalazak Road','Warsak Road'];
const points=[[31,123],[92,85],[105,153],[164,110],[225,148],[284,107],[352,146],[366,81],[237,76],[165,44],[299,40],[367,25]];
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
const stops=places.map((name,i)=>[i,name]);
models.route={
  initial:()=>({from:0,to:5,closed:-1}),
  controls:[select('from','From',stops),select('to','Destination',stops),select('closed','Closed road',[[-1,'All roads open'],...roads.map(([a,b],i)=>[i,places[a]+' – '+places[b]])]),button('block','Close first road')],
  action(s,k){
    if(k==='block'){
      if(s.closed!==-1){s.closed=-1;return}
      const {route}=solve(s);
      s.closed=roads.findIndex(([a,b])=>[a,b].includes(route[0])&&[a,b].includes(route[1]));
    }
  },
  render(s){
    const {route,time}=solve(s);
    const inPath=(a,b)=>route.includes(a)&&route.includes(b)&&Math.abs(route.indexOf(a)-route.indexOf(b))===1;
    const art=roads.map(([a,b],i)=>line(...points[a],...points[b],s.closed===i?peach:inPath(a,b)?gold:dim,inPath(a,b)?4:2,s.closed===i?'4 6':'')).join('')+
      points.map(([x,y],i)=>{
        const end=i===s.from||i===s.to;
        return (end?dot(x,y,16,'#75e2bc2a'):'')+dot(x,y,end?10:5,end?mint:deep,route.includes(i)?gold:pale,2)+(end?txt(x,y+4,i===s.from?'A':'B',deep,11):'')
      }).join('')+txt(26,37,Number.isFinite(time)?time+' min':'No route',white,20,'start')+
      txt(200,187,'PESHAWAR   /   SAMPLE NETWORK',pale,11);
    return {art,labels:{block:s.closed!==-1?'Reopen road':'Close first road'},disabled:{block:s.closed===-1&&s.from===s.to},status:route.length?`${time} min · ${route.map(i=>places[i]).join(' → ')}`:'No open path between these stops. Reopen the road or choose another destination.'};
  }
};
models.radar={
  initial:()=>({km:3,speed:15}),
  controls:[range('km','Target range',1,6,' km',.5),range('speed','Closing speed',-30,30,' m/s'),button('reverse','Reverse direction')],
  action(s,k){if(k==='reverse')s.speed=-s.speed},
  render(s){
    const x=109+s.km*10.4,y=100-s.km*7.4,delay=Number((s.km*2/.3).toFixed(1)),hz=Math.round(s.speed*200/3);
    const freq=`${hz>0?'+':''}${hz.toLocaleString('en-US')} Hz`;
    return {art:times(4,i=>dot(109,100,(i+1)*20,'none',dim,1))+line(24,100,194,100,dim,1)+line(109,15,109,185,dim,1)+
      path('M109 100 L129 23 A80 80 0 0 1 174 54Z','none',0,'#6effbe34')+line(109,100,174,54,mint,2)+dot(x,y,11,'#ffcd7640')+dot(x,y,5,gold)+dot(109,100,3,white)+
      txt(230,47,'ECHO DELAY',pale,12,'start')+txt(230,77,delay+' μs',white,25,'start')+line(230,99,370,99,dim,1)+
      txt(230,126,'DOPPLER SHIFT',pale,12,'start')+txt(230,156,freq,gold,23,'start'),
      status:`Echo after ${delay} μs. ${s.speed===0?'Stationary target':s.speed>0?'Approaching target':'Receding target'} · ${freq}.`};
  }
};
models.raabta={
  initial:()=>({landmark:0,preview:false}),
  controls:[select('landmark','Sample landmark',[[0,'Campus gate'],[1,'Library entrance'],[2,'Reception desk']]),button('preview','Preview guardian update')],
  action(s,k){s.preview=k==='preview'},
  render(s){
    const place=['Campus gate','Library entrance','Reception desk'][s.landmark];
    return {art:rect(44,20,95,160,deep,pale,15)+rect(53,38,77,123,'#215156','none',5)+line(80,29,103,29,dim,3)+
      path('M92 106Q60 75 77 61A21 21 0 0 1 107 61Q124 75 92 106Z',mint,1,mint)+dot(92,73,8,deep)+line(68,126,116,126,pale,3)+line(78,137,106,137,dim,3)+
      line(151,101,208,101,gold,2,'4 6')+path('M200 94l9 7-9 7',gold,2)+
      rect(223,48,150,103,'#163f48',dim,12)+dot(248,73,9,s.preview?mint:gold)+txt(266,78,s.preview?'UPDATE':'FINDER',white,12,'start')+
      txt(298,109,place,white,15)+txt(298,133,s.preview?'Preview ready':'Sample tag',pale,12),
      status:s.preview?`Guardian preview — A finder shared “${place}” as the meeting point. No message was sent.`:'Choose a fictional meeting point to see the guardian’s view.'};
  }
};
const slots=['09:00','09:30','10:00','10:30','11:00','11:30'];
models.hospital={
  initial:()=>({slot:1,states:[1,0,2,1,0,0]}),
  controls:[select('slot','Appointment time',slots.map((slot,i)=>[i,slot])),button('next','Book slot'),button('cancel','Cancel booking')],
  action(s,k){if(k==='next'&&s.states[s.slot]<3)s.states[s.slot]++;if(k==='cancel'&&s.states[s.slot]===1)s.states[s.slot]=0},
  render(s){
    const st=s.states[s.slot],names=['Available','Booked','Checked in','Complete'];
    const boxes=s.states.map((v,i)=>{
      const x=31+(i%3)*115,y=55+Math.floor(i/3)*65,c=[mint,gold,blue,pale][v];
      return rect(x,y,106,55,i===s.slot?'#235359':deep,i===s.slot?white:dim,6)+txt(x+53,y+22,slots[i],white,16)+txt(x+53,y+42,names[v],c,12)
    }).join('');
    return {art:line(36,31,52,31,mint,5)+line(44,23,44,39,mint,5)+txt(65,36,'Morning clinic',white,16,'start')+txt(367,36,'SCHEDULE',pale,11,'end')+boxes,
      labels:{next:['Book slot','Check in','Complete visit','Visit complete'][st]},disabled:{next:st===3,cancel:st!==1},
      status:`${slots[s.slot]} · ${names[st]}. ${s.states.filter(v=>v===0).length} of 6 slots available.`};
  }
};

models.water={
  initial:()=>({cloud:36,remote:36,online:true}),
  controls:[range('cloud','Relative cloudiness',0,100,' / 100'),button('connect','Disconnect link')],
  action(s,k){if(k==='connect')s.online=!s.online;if(s.online)s.remote=s.cloud},
  render(s){
    const dirt=times(s.cloud,i=>dot(60+(i*37)%86,78+(i*19)%71,1+i%3/2,gold));
    return {art:rect(49,69,106,92,`rgba(${40+2*s.cloud},${157-s.cloud*.2},${214-s.cloud*1.5},.76)`,'none',8)+dirt+
      path('M43 39v115q0 14 14 14h90q14 0 14-14V39',pale,3)+path('M104 112V38H189V69H215',mint,3)+rect(95,87,18,45,deep,white)+dot(104,119,4,blue)+
      rect(214,32,148,76,deep,dim,10)+txt(288,55,'LOCAL DISPLAY',pale,12)+txt(288,87,s.cloud+' / 100',mint,23)+
      dot(225,143,5,s.online?mint:peach)+txt(239,148,'Remote   '+s.remote+' / 100',white,15,'start'),
      labels:{connect:s.online?'Disconnect link':'Reconnect link'},status:`Local ${s.cloud}/100 · Remote ${s.remote}/100. ${s.online?'Latest reading transmitted.':'Offline. The remote display holds the last sample.'}`};
  }
};

// A repeatable, obstacle-aware traversal. Backtrack when all adjacent cells have been visited.
const walls=[13,14,23,24,37,38,47,48,51,52],trail=[],visited=new Set();
function visit(n){
  trail.push(n); visited.add(n);
  for(const next of [n+1,n+10,n-1,n-10]){
    if(next<0||next>=60||Math.abs(next%10-n%10)>1||walls.includes(next)||visited.has(next))continue;
    visit(next);trail.push(n);
  }
}
visit(0);
models.vacuum={
  initial:()=>({index:0,clean:new Set(),running:false,suction:true}),
  cover:{index:20,clean:new Set(trail.slice(0,20))},
  controls:[button('run','Start cleaner'),button('suction','Turn suction off'),button('step','Step forward')],
  action(s,k){
    if(k==='run')s.running=!s.running;
    if(k==='suction')s.suction=!s.suction;
    if(k==='step'||k==='tick'){
      if(s.suction)s.clean.add(trail[s.index]);
      s.index=(s.index+1)%trail.length;
      if(s.clean.size===visited.size)s.running=false;
    }
  },
  render(s){
    const x=i=>26+i%10*25,y=i=>25+Math.floor(i/10)*25,bot=trail[s.index],done=s.clean.size===visited.size;
    const floor=times(60,i=>rect(x(i),y(i),23,23,walls.includes(i)?'#56747b':s.clean.has(i)?'#287966':'#143740','none',3)+
      (!walls.includes(i)&&!s.clean.has(i)?dot(x(i)+11,y(i)+11,1.6,gold):''));
    return {art:rect(20,19,260,160,deep,dim,7)+floor+dot(x(bot)+11,y(bot)+11,13,white,deep,2)+dot(x(bot)+11,y(bot)+11,7,deep)+dot(x(bot)+11,y(bot)+11,3,s.suction?mint:peach)+
      txt(337,67,2*s.clean.size+'%',mint,25)+txt(337,85,'CLEANED',pale,11)+line(301,101,372,101,dim,1)+txt(337,128,'SUCTION',pale,11)+txt(337,149,s.suction?'ON':'OFF',white,16),
      labels:{run:s.running?'Pause cleaner':'Start cleaner',suction:s.suction?'Turn suction off':'Turn suction on'},disabled:{run:done,step:done||s.running},
      status:`${s.clean.size} of 50 open cells cleaned. ${done?'Pass complete. Reset to try again.':s.running?'Moving.':'Paused.'} Grey blocks represent furniture.`};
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
function mount(p,el){
  const model=models[p.id];
  let s=model.initial(),timer=null,paused=false;
  el.innerHTML=`<div class="lab">
    <div><div class="work-art board-${p.id}" aria-hidden="true"></div>
    <div class="lab-result" role="status" aria-live="polite"></div></div>
    <div class="lab-inputs">
      <div class="lab-label"><h3>${p.id==='vision'?'Image processing':p.id==='hospital'||p.id==='raabta'?'Interactive preview':'Simulation'}</h3>
      <button type="button" data-key="reset">Reset</button></div>
      ${model.controls.map(controlMarkup).join('')}
      ${p.external?`<a href="${p.external}" target="_blank" rel="noopener">Open bilingual demo ↗</a>`:''}
    </div></div><p class="lab-note">${p.scope}</p>`;
  const lab=el.querySelector('.lab'),art=lab.querySelector('.work-art'),output=lab.querySelector('.lab-result');
  const image=p.id==='vision'?visionBoard(art):null;
  const fields=model.controls.map(c=>[c,lab.querySelector(`[data-key="${c.key}"]`)]);
  function refresh(){
    const view=model.render(s);
    if(image)image.draw(s);else art.innerHTML=board(view.art);
    if(output.textContent!==view.status)output.textContent=view.status;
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
    if(s.running&&!paused&&!timer)timer=setInterval(()=>{model.action(s,'tick');refresh()},340);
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
    if(e.target.tagName!=='BUTTON')return;
    const key=e.target.dataset.key;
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
    dispose(){clearInterval(timer);image?.dispose()}
  };
}
return {poster,mount};
})();
