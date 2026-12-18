const siteHeader = document.querySelector('.site-header');
const homeLink = document.querySelector('.home-link');
const menu = document.querySelector('.certificate-menu');
const toggle = document.querySelector('#cert-toggle');
const links = document.querySelector('#cert-links');
const gallery = document.querySelector('#credentials');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  links.hidden = !open;
}

let openedByHover = false;
menu.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse' && links.hidden) {
    openedByHover = true;
    showMenu(true);
  }
});
menu.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse' && !links.contains(document.activeElement)) {
    openedByHover = false;
    showMenu(false);
  }
});
toggle.addEventListener('click', () => {
  showMenu(openedByHover || links.hidden);
  openedByHover = false;
});
toggle.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    showMenu(true);
    links.querySelector('a').focus();
  }
});
document.addEventListener('keydown', event => {
  if (!links.hidden && event.key === 'Escape') {
    showMenu(false);
    toggle.focus({ preventScroll: true });
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target) || links.contains(event.target)) {
    openedByHover = false;
    showMenu(false);
  }
});
menu.addEventListener('focusout', event => {
  if (!menu.contains(event.relatedTarget)) showMenu(false);
});

const projectLink = document.querySelector('.project-link');
const workSection = document.querySelector('#projects');
function updateHeader() {
  const onHome = gallery.getBoundingClientRect().top > siteHeader.offsetHeight + 20;
  siteHeader.classList.toggle('over-photo', window.scrollY < 12);
  const inProjects = workSection.getBoundingClientRect().top <= siteHeader.offsetHeight + 32;
  const active = inProjects ? projectLink : onHome ? homeLink : toggle;
  for (const link of [homeLink, toggle, projectLink]) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
