// The portfolio catalogue. Each id selects a matching browser demo in project-demos.js.
(() => {
'use strict';
const groups = ['All projects', 'Embedded & IoT', 'Algorithms & signals', 'Software & networks'];
const catalogue = [
  {
    id: 'tank', group: 1, title: 'Hostel Tank Monitor', tech: 'ESP32 · React · Node.js · SQLite',
    summary: 'Track the hostel’s 1,000-litre tank through peak demand. Test what happens when the pump ignores a stop command.',
    purpose: 'A hostel warden needs to know how much water is left during peak use. I built a dashboard with separate inputs for a tank simulator and ESP32 sensor readings.',
    steps: [
      'An ultrasonic sensor measures the gap above the water. The ESP32 sends readings to an Express server, which stores measurements and events in SQLite.',
      'The automatic controller starts filling at 25% and stops at 85%. Between those levels it remembers the last command, preventing rapid switching.',
      'The dashboard compares the command with pump feedback. A pump that keeps running after a stop request triggers an alert.'
    ],
    tryIt: 'Start the clock to watch one simulated minute per tick, or advance five minutes at once. Peak demand takes 12 L/min from a 40 L/min supply. Test a stuck pump to start a new run near the upper limit, then clear the fault.',
    scope: 'This simulation uses a rendered tank and virtual pump feedback. The inlet starts at 25% and stops at 85%. The readings come from the model.'
  },
  {
    id: 'route', group: 2, title: 'Peshawar Emergency Route Planner', tech: 'C++ · Graphs · Dijkstra’s algorithm', linkedin: true,
    summary: 'Explore routes between Peshawar landmarks on a street map, then test how a closure changes the fastest path in a sample network.',
    purpose: 'I built a C++ console planner that can load a 12-location Peshawar map or accept a custom network. It reports the route, total travel time and distances from the starting point.',
    steps: [
      'Each intersection is a node. Each two-way road has one travel time and a shared closure flag for both directions.',
      'Dijkstra’s algorithm visits the nearest unsettled location first. A priority queue keeps track of which one to try next.',
      'The planner skips closed roads and follows predecessor links back from the destination. If no path remains, it reports the destination as unreachable.'
    ],
    tryIt: 'Compare two landmarks in Street map. Switch to Road closure exercise to run Dijkstra’s algorithm locally. Close the first road to see the detour, or block the only link to Warsak Road.',
    scope: 'Street estimates use OpenStreetMap and OSRM for the selected landmarks, without live traffic. The separate closure exercise uses 12 locations, 19 links and fictional times. For demonstration only. Do not use for navigation or emergency dispatch.'
  },
  {
    id: 'vision', group: 2, title: 'Real-Time Edge Detection', tech: 'C++ · OpenCV · CMake', linkedin: true,
    summary: 'Compare a photograph with its edges and see which outlines survive as the threshold changes.',
    purpose: 'I explored Sobel, Prewitt and Canny edge detection on still images and camera frames. The C++ webcam application shows the original frame and its Canny edges side by side.',
    steps: [
      'The camera module captures a frame. The image processor converts its colour channels into a grayscale brightness map.',
      'Sobel and Prewitt compare neighbouring pixels to measure changes in brightness. Canny thins broad responses and keeps weaker edges connected to strong ones.',
      'The display module pairs the source with the processed result. The webcam version uses lower and upper Canny thresholds of 100 and 200.'
    ],
    tryIt: 'Use the campus photo or choose an image from your device. Move the divider, compare the three methods and increase the threshold to remove faint texture.',
    scope: 'The browser runs a compact JavaScript implementation on a resized image. Files stay on your device. Results can differ slightly from OpenCV.'
  },
  {
    id: 'radar', group: 2, title: 'Radar & Signal Processing', tech: 'MATLAB · Fourier analysis',
    summary: 'Select one of three radar returns. Track its motion and compare the echo delay and Doppler spectrum as its direction changes.',
    purpose: 'I paired seven MATLAB experiments with an interactive radar display. The experiments cover signal generation and operations, convolution, Fourier series, sampling, and the spectra of continuous and discrete signals.',
    steps: [
      'The model sends a pulse toward a target. Its echo travels twice the range, so round-trip time equals twice the range divided by wave speed.',
      'Motion along the line of sight changes the received frequency. The Doppler shift is approximately twice the closing speed divided by wavelength.',
      'The browser uses a 10 GHz example carrier and a wave speed of 300 million metres per second. Positive speed means the target is approaching.'
    ],
    tryIt: 'Select T01 and reverse its direction to shift the peak from +1,000 Hz to −1,000 Hz. Select T03 for a stationary return. Change the background clutter to compare the displays.',
    scope: 'Three simulated tracks move along fixed bearings. Each tick advances 10 seconds. Motion stops at the range limits. Background clutter affects the display only. The plots isolate the selected target and use 50 Hz frequency bins.'
  },
  {
    id: 'raabta', group: 3, title: 'Raabta QR Safety Tags', tech: 'JavaScript · Node.js · PostgreSQL',
    summary: 'Scan a bilingual safety tag and follow a sample report from a finder to a coordinator while guardian details stay private.',
    purpose: 'I designed a QR tag workflow for three people with different needs. A finder needs a quick way to report a landmark, a guardian needs an update, and a coordinator needs to follow the case.',
    steps: [
      'A printed tag opens a bilingual form with a short assistance note. The finder can report a nearby landmark without creating an account.',
      'The server connects the report to the tag. Contact details remain inside the signed-in workspace.',
      'A coordinator can review the report, record follow-up attempts and mark the case resolved. Guardians can replace lost tags.'
    ],
    tryIt: 'Open the live finder or scan the tag. For an offline walkthrough, choose Simulation, select a sample landmark and follow the report through review and resolution.',
    scope: 'The QR code links to the public Raabta finder preview. This simulation uses fictional locations and sends nothing. It has no access to contacts or GPS.',
    external: 'https://raabta-qr.vercel.app/#finder-preview'
  },
  {
    id: 'hospital', group: 3, title: 'Hospital Management System', tech: 'React · Express · PostgreSQL',
    summary: 'Run a clinic desk across two rooms. Schedule a visit, move a booking, check in a patient and follow the waiting list.',
    purpose: 'I worked on a hospital application with separate staff and patient portals. Appointment scheduling, ward activity, lab requests, pharmacy records and billing share a database.',
    steps: [
      'The React interface presents different workspaces for staff and patients. Each role sees the actions available to it.',
      'The Express API manages visits and related records in PostgreSQL. A booking reserves a time slot, and a cancellation frees it.',
      'A staff member can check in an appointment and finish the visit. The broader application also handles notifications and audit history.'
    ],
    tryIt: 'Book a free slot for a demo patient. Move the booking to a later opening or check in to join the waiting room. Complete the visit to remove it from the queue.',
    scope: 'Names, visits and schedules are fictional. The browser keeps changes until you reset or close the demo. A patient can have one appointment per room and session.'
  },
  {
    id: 'water', group: 1, title: 'Water Turbidity Monitor', tech: 'Arduino · ThingSpeak · Blynk', linkedin: true,
    summary: 'Change a water sample’s cloudiness, disconnect the simulated sensor link and compare local readings with the last cloud update.',
    purpose: 'Our team built a monitor for suspended particles in water. I worked on connecting the turbidity sensor to the Arduino and making the measurements visible locally and remotely.',
    steps: [
      'Particles change the amount of light reaching the sensor. The Arduino converts the analog output to a digital reading.',
      'The local LCD shows the latest measurement. The IoT connection makes readings available through ThingSpeak and Blynk.',
      'The demo separates the local reading from the transmitted one so you can see the effect of a lost connection.'
    ],
    tryIt: 'Start sampling to see small variations. Disconnect the link, change the cloudiness and compare the two traces. Reconnect to send the latest reading.',
    scope: 'The sensor and cloud connection are simulated. The 0–100 scale is relative and uncalibrated. This demo cannot determine whether water is safe to drink.'
  },
  {
    id: 'vacuum', group: 1, title: 'Smart Vacuum Cleaner', tech: 'Arduino Uno · Motor control · Robotics', linkedin: true,
    summary: 'I built a four-wheel vacuum that I can steer from my phone. Watch it pick up paper scraps and see the wiring beneath the cover.',
    purpose: 'I built a small, phone-controlled vacuum around an Arduino Uno. The four-wheel chassis carries the drive motors, a suction motor and a compact filtration chamber.',
    steps: [
      'I steer the vacuum with the direction buttons on my phone. The Arduino controls a motor driver, which supplies power to the wheel motors.',
      'Changing the direction of the wheels on each side lets me turn the vacuum and line up the front hose with the paper scraps.',
      'The suction motor draws air through the hose. The filter catches debris in the collection chamber as air passes through.'
    ],
    tryIt: 'Watch the turn at 0:06 and the pickup at 0:09. Open the chassis photo to see the motor driver between the two pairs of wheels. In the simulation, hold the up arrow to drive forward. Use the right-hand controls to turn and line up the white hose with the scraps. Try a pass with suction off and then reverse over the same paper with suction on.',
    scope: 'The simulation recreates the phone controls and paper pickup shown in the video. The movement speed and suction range are estimates. The counter tracks virtual scraps.'
  },
  {
    id: 'dual', group: 1, title: 'Light & Temperature Controller', tech: 'Proteus · LM358 · 74HC08',
    summary: 'Adjust light and temperature on a two-sensor board. Both readings must cross their thresholds to switch on the lamp.',
    purpose: 'I simulated a two-input relay controller in Proteus. It combines a light-dependent resistor and an LM35 temperature sensor with independent reference levels.',
    steps: [
      'A voltage divider converts a change in light into a voltage. The LM35 provides the temperature signal.',
      'Two LM358 comparator stages independently compare the sensor inputs with their references. Each produces a high or low output.',
      'A 74HC08 AND gate requires both outputs to be high. A transistor then drives the relay coil, switching the indicator.'
    ],
    tryIt: 'Choose the bright and warm preset, then simulate shade. The temperature stays high but the light comparator goes low, so the relay opens.',
    scope: 'The 3D board illustrates the circuit logic. The light input uses a relative scale. The LM35 produces 10 mV per degree Celsius in this model.'
  },
  {
    id: 'thermal', group: 1, title: 'Temperature-Controlled Switch', tech: 'LM35 · Op-amp · Relay', linkedin: true,
    summary: 'Heat an LM35 sensor and watch the lamp switch on. Move the reference voltage to change the trip point.',
    purpose: 'I built a temperature switch around an LM35 sensor and an operational amplifier. A single analog comparison controls the relay without requiring software.',
    steps: [
      'The sensor produces a voltage proportional to temperature. In the ideal model, each degree Celsius adds 10 mV.',
      'The comparator checks this signal against a reference voltage. The browser model treats a reading above the reference as high.',
      'The output drives a relay that switches the load. Changing the reference moves the switching point.'
    ],
    tryIt: 'Run the heating cycle at 300 mV. At 30 °C the voltages match and the relay stays off. At 31 °C the output rises to 310 mV and the lamp turns on.',
    scope: 'The board is a 3D illustration of the project. The model uses an ideal comparator and a simulated heating cycle. It omits electrical noise and switching delays.'
  },
  {
    id: 'campus', group: 3, title: 'Campus Network Simulation', tech: 'Cisco Packet Tracer · IPv4', linkedin: true,
    summary: 'Follow an echo request across two routers. Interrupt the link or remove the return route to diagnose a failed ping.',
    purpose: 'I modelled a campus in Cisco Packet Tracer. Separate departmental networks connect through switches and routers, with static routes between them.',
    steps: [
      'Each department has its own subnet, a range of addresses for local devices. A switch forwards traffic within that range.',
      'When the destination is outside the local subnet, a computer sends the packet to its router. A static route tells the router which neighbour to use.',
      'A ping tests the round trip. A request can reach its target but still time out if the destination has no return route.'
    ],
    tryIt: 'Send a ping. Watch the packet reach PC B and return to PC A. Remove the return route and repeat. Reconnect both routes before trying a link failure.',
    scope: 'This browser simulation uses a rendered network, sample addresses and illustrative timings. The animation slows the packet down so you can see each hop. No network traffic is sent.'
  },
  {
    id: 'dns', group: 3, title: 'DNS Resolver & HTTP Proxy', tech: 'Python · Sockets · Threads',
    summary: 'Inspect requests in a proxy log. Compare cached pages, fresh DNS lookups and blocked domains as the clock advances.',
    purpose: 'I built a Python networking lab to show how a hostname becomes an IPv4 address and how a local HTTP proxy can reuse a response.',
    steps: [
      'The resolver checks the blocklist, local records and cached addresses before an external lookup. Successful lookups stay cached for 120 seconds.',
      'The proxy filters the requested domain before checking its response cache. A saved GET response can be reused for 300 seconds.',
      'When the response expires, the proxy resolves the address and retrieves a new response. Threads let the original program handle multiple connections.'
    ],
    tryIt: 'Request /home twice, then /labs to reuse the DNS entry. Advance 150 seconds to expire DNS while the pages are cached. Try the blocked domain and inspect the log.',
    scope: 'The browser models the Python project with example domains, fictional replies and a virtual clock. No real DNS lookups or web requests are made.'
  }
];

const $ = selector => document.querySelector(selector);
const grid = $('#work-grid'), filter = $('#work-filter'), modal = $('#work-dialog');
const body = $('#work-body'), labs = window.projectDemos;
const play = '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M3 2.8q0-1.6 1.5-.8l9 5.1q1.5.9 0 1.8l-9 5.1q-1.5.8-1.5-.8z"/></svg>';
const controller = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 5.5h10c2.3 0 3.4 1.7 3.9 4.1l1.3 6.2a2.6 2.6 0 0 1-4.4 2.3L15 15.4H9l-2.8 2.7a2.6 2.6 0 0 1-4.4-2.3l1.3-6.2C3.6 7.2 4.7 5.5 7 5.5Z"/><path d="M5.7 10.6h4.1M7.75 8.55v4.1M15 11.6h.1M17.6 9.4h.1"/></svg>';
const doc = '<svg viewBox="0 0 20 20" width="17" height="17" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h8l4 4v12H4zM12 2v5h4M7 10h6M7 14h5"/></svg>';
const esc = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const modeLink = (p,mode,label,icon) => mode==='demo' && p.external
  ? `<a class="work-demo" href="${p.external}" target="_blank" rel="noopener" aria-label="Live demo for ${esc(p.title)}">${play}Live demo ↗</a>`
  : `<a class="work-${mode}" href="#${mode}-${p.id}" aria-label="${label} for ${esc(p.title)}" aria-haspopup="dialog">${icon}${label}</a>`;
const categoryHashes=['#projects','#projects-embedded','#projects-algorithms','#projects-software'];
const projectMenu=$('#project-links');
const projectCounts=groups.map((_,i)=>catalogue.filter(p=>!i||p.group===i).length);
projectMenu.innerHTML=groups.map((label,i)=>`<a href="${categoryHashes[i]}">${esc(label)} <span>${projectCounts[i]}</span></a>`).join('');
filter.innerHTML = groups.map((label,i)=>`<button type="button" data-filter="${i}" aria-pressed="${!i}">${esc(label)} <span>${projectCounts[i]}</span></button>`).join('');
grid.innerHTML = catalogue.map(p=>`
  <article class="work-card" data-group="${p.group}">
    ${p.id==='vacuum'
      ? '<a href="#demo-vacuum" class="work-art board-vacuum" data-poster="vacuum" aria-label="Open Smart Vacuum Cleaner video" aria-haspopup="dialog"></a>'
      : `<div class="work-art board-${p.id}" aria-hidden="true" data-poster="${p.id}"></div>`}
    <div class="work-copy">
      <p class="work-tech">${esc(p.tech)}</p>
      <h3>${esc(p.title)}</h3>
      <p class="work-summary">${esc(p.summary)}</p>
      <div class="work-links${p.id==='vacuum'||p.id==='raabta'?' vacuum-links':''}">
        ${modeLink(p,'demo',p.id==='vacuum'?'Watch demo':'Live demo',play)}
        ${p.id==='vacuum'?modeLink(p,'sim','Simulation',controller):p.id==='raabta'?'<a class="work-sim" href="#demo-raabta" aria-label="Simulation for Raabta QR Safety Tags" aria-haspopup="dialog">'+controller+'Simulation</a>':''}
        ${modeLink(p,'docs','Documentation',doc)}
      </div>
    </div>
  </article>`).join('');
for (const art of grid.querySelectorAll('[data-poster]')) labs.poster(art.dataset.poster,art);
function setCategory(group){
  $('#project-heading').textContent=group?groups[group]:'Projects';
  for(const el of filter.children)el.setAttribute('aria-pressed',String(Number(el.dataset.filter)===group));
  for(const [i,link] of Array.from(projectMenu.children).entries()){
    if(i===group)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  for(const card of grid.children)card.hidden=group!==0 && Number(card.dataset.group)!==group;
}
setCategory(0);
function selectSection(group){
  if(location.hash!==categoryHashes[group])history.pushState(null,'',categoryHashes[group]);
  setCategory(group);
  $('#projects').scrollIntoView({behavior:'instant'});
}
filter.addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]');
  if(button)selectSection(Number(button.dataset.filter));
});
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(!link || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.button!==0)return;
  const group=categoryHashes.indexOf(link.getAttribute('href'));
  if(group<0)return;
  e.preventDefault();
  selectSection(group);
  $('#project-heading').setAttribute('tabindex','-1');
  $('#project-heading').focus({preventScroll:true});
});
function documentation(p) {
  return `<div class="work-doc">
    <h3>Project overview</h3><p>${esc(p.purpose)}</p>
    <h3>How it works</h3><ol>${p.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>
    <div class="work-try"><h3>Try it yourself</h3><p>${esc(p.tryIt)}</p></div>
    <h3>Demo scope</h3><p>${esc(p.scope)}</p>
    <div class="doc-links">${p.external?`<a class="work-demo" href="${p.external}" target="_blank" rel="noopener">${play}Open finder demo ↗</a>`:`<button type="button" class="work-demo" data-screen="demo">${play}${p.id==='vacuum'?'Watch demo':'Run demo'}</button>`}
    ${p.id==='vacuum'?'<button type="button" class="work-demo" data-screen="sim">Try simulation</button>':''}
    ${p.linkedin?'<a href="https://www.linkedin.com/in/sher-nawaz-khattak-12a783335/details/projects/" target="_blank" rel="noopener">LinkedIn projects ↗</a>':''}
    ${p.external?'<a href="https://raabta-qr.vercel.app/" target="_blank" rel="noopener">Open Raabta ↗</a>':''}</div>
    </div>`;
}
// Keep both views for the lifetime of one open project. Closing it releases
// any local photo, timers and sample data, even when the guide is visible.
const projectTabs = modal.querySelector('.work-switch');
const demoTab = projectTabs.querySelector('[data-screen="demo"]');
const simTab = document.createElement('button');
simTab.type='button';
simTab.textContent='Simulation';
simTab.dataset.screen='sim';
demoTab.after(simTab);
let active, demo, demoPanel, guidePanel, prototypePanel, trigger;
function clearDemo(){
  modal.classList.remove('vac-driving');
  demo?.dispose();
  if(prototypePanel){
    const video=prototypePanel.querySelector('video');
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  active=demo=demoPanel=guidePanel=prototypePanel=undefined;
  body.replaceChildren();
}
function show(p,mode){
  if(active!==p){
    clearDemo();
    active=p;
    const hasPrototype=p.id==='vacuum';
    simTab.hidden=!hasPrototype;
    projectTabs.classList.toggle('with-prototype',hasPrototype);
    demoTab.textContent=hasPrototype?'Prototype':p.id==='raabta'?'Simulation':'Live demo';
    if(hasPrototype){
      prototypePanel=document.createElement('div');
      prototypePanel.className='vac-hardware';
      prototypePanel.innerHTML=`
        <figure>
          <div class="vac-film">
            <video controls playsinline preload="metadata" poster="vacuum-poster.webp" src="vacuum-prototype.mp4" width="720" height="1280" aria-label="Phone-controlled vacuum picking up paper scraps" aria-describedby="vac-description"></video>
            <button type="button" class="vac-play" aria-label="Play prototype video">${play}</button>
          </div>
          <figcaption><strong>Phone-controlled test</strong><a href="vacuum-prototype.mp4" target="_blank" rel="noopener" aria-label="Open video in a new tab">Video ↗</a></figcaption>
        </figure>
        <figure>
          <a href="vacuum-chassis.webp" target="_blank" rel="noopener" class="vac-picture">
            <img width="900" height="1600" src="vacuum-chassis.webp" alt="Arduino Uno wired to the red motor driver between four yellow geared motors">
            <span><strong>Inside the chassis</strong><u>Full photo ↗</u></span>
          </a>
        </figure>
        <p id="vac-description">I use my phone to steer the front hose over paper scraps. The chassis photo shows the blue Arduino Uno and the red motor driver between the wheels.</p>`;
      const video=prototypePanel.querySelector('video'), playButton=prototypePanel.querySelector('.vac-play');
      playButton.addEventListener('click',()=>{
        video.play().then(()=>video.focus({preventScroll:true})).catch(()=>{playButton.hidden=true});
      });
      video.addEventListener('play',()=>{playButton.hidden=true});
      video.addEventListener('ended',()=>{playButton.hidden=false});
      body.append(prototypePanel);
    }
    $('#work-title').textContent=p.title;
    $('#work-stack').textContent=p.tech;
    demoPanel=document.createElement('div');
    guidePanel=document.createElement('div');
    guidePanel.innerHTML=documentation(p);
    body.append(demoPanel,guidePanel);
  }
  modal.classList.toggle('vac-driving',mode==='sim');
  const reading=mode==='docs';
  const hardware=prototypePanel && mode==='demo';
  if(prototypePanel){
    prototypePanel.hidden=!hardware;
    if(!hardware)prototypePanel.querySelector('video').pause();
  }
  demoPanel.hidden=Boolean(reading||hardware);
  guidePanel.hidden=!reading;
  if(!demoPanel.hidden && !demo) demo=labs.mount(p,demoPanel);
  demo?.setPaused(demoPanel.hidden);
  if(reading && demo && !p.external && !prototypePanel){
    const action=guidePanel.querySelector('[data-screen="demo"]');
    action.lastChild.textContent='Return to demo';
  }
  for(const button of modal.querySelectorAll('.work-switch button')){
    button.setAttribute('aria-pressed',String(button.dataset.screen===mode));
  }
  if(!modal.open) modal.showModal();
  body.scrollTop=0;
  modal.scrollTop=0;
}
function route(){
  const m=location.hash.match(/^#(demo|docs|sim)-([a-z]+)$/);
  const p=m && catalogue.find(item=>item.id===m[2]);
  if(p && (m[1]!=='sim' || p.id==='vacuum')){
    if(!modal.open && !trigger) $('#projects').scrollIntoView({behavior:'instant'});
    show(p,m[1]);
  }else{
    if(modal.open)modal.close();
    const category=categoryHashes.indexOf(location.hash);
    if(category>=0){
      setCategory(category);
      if(!trigger && category>0)$('#projects').scrollIntoView({behavior:'instant'});
    }
  }
}
grid.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(!link || link.target==='_blank' || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button!==0)return;
  e.preventDefault();
  trigger=link;
  history.pushState({projectDialog:true},'',link.hash);
  route();
});
modal.addEventListener('click',e=>{
  const tab=e.target.closest('[data-screen]');
  if(tab && tab.getAttribute('aria-pressed')!=='true'){
    history.replaceState(history.state,'',`#${tab.dataset.screen}-${active.id}`);
    route();
    if(guidePanel.contains(tab)) (tab.dataset.screen==='sim'?simTab:demoTab).focus();
  } else if(e.target.closest('.work-close') || e.target===modal && !inside(e,modal.getBoundingClientRect())) modal.close();
});
function inside(e,r){return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom}
modal.addEventListener('close',()=>{
  clearDemo();
  if(/^#(demo|docs|sim)-/.test(location.hash)) {
    if(trigger && history.state?.projectDialog) history.back();
    else history.replaceState(null,'','#projects');
  }
  trigger?.focus({preventScroll:true});
  trigger=null;
});
window.addEventListener('hashchange',route);
route();
})();
