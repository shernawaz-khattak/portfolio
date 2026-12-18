const siteHeader = document.querySelector('.site-header');
const homeLink = document.querySelector('.home-link');
const certButton = document.querySelector('#cert-toggle');
const projectLink = document.querySelector('.project-link');
const gallery = document.querySelector('#credentials');
const workSection = document.querySelector('#projects');

const menus = [...document.querySelectorAll('.primary [aria-controls]')].map(toggle=>({
  toggle, parent:toggle.parentElement, panel:document.getElementById(toggle.getAttribute('aria-controls')),
  hovered:false
}));
function setMenu(item,open){
  item.panel.hidden=!open;
  item.toggle.setAttribute('aria-expanded',String(open));
  if(!open)item.hovered=false;
}
function closeOthers(except){
  for(const m of menus)if(m!==except)setMenu(m,false);
}
for(const m of menus){
  const {parent,toggle,panel}=m;
  parent.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||!panel.hidden)return;
    closeOthers(m);
    m.hovered=true;
    setMenu(m,true);
  });
  parent.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'&&!panel.contains(document.activeElement))setMenu(m,false);
  });
  toggle.addEventListener('click',()=>{
    closeOthers(m);
    setMenu(m,m.hovered||panel.hidden);
    m.hovered=false;
  });
  parent.addEventListener('keydown',e=>{
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    e.preventDefault();
    closeOthers(m);
    setMenu(m,true);
    const options=[...panel.querySelectorAll('a')];
    const i=options.indexOf(document.activeElement);
    const next=e.key==='ArrowDown'?i+1:i<0?options.length-1:i-1;
    options[(next+options.length)%options.length]?.focus();
  });
  parent.addEventListener('focusout',e=>{
    if(!parent.contains(e.relatedTarget))setMenu(m,false);
  });
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const active=menus.find(m=>!m.panel.hidden);
  if(active){setMenu(active,false);active.toggle.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
  closeOthers(menus.find(m=>m.toggle.contains(e.target)));
});
function updateHeader(){
  const cut=siteHeader.offsetHeight+24;
  const active=workSection.getBoundingClientRect().top<=cut?projectLink:
    gallery.getBoundingClientRect().top<=cut?certButton:homeLink;
  siteHeader.classList.toggle('over-photo',window.scrollY<12);
  for(const el of [homeLink,certButton,projectLink]){
    if(el===active)el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  }
}
updateHeader();
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('resize',updateHeader);
