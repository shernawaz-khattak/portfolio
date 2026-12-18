const viewer = document.querySelector('#picture-viewer');
const image = document.querySelector('#viewer-image');
const title = document.querySelector('#viewer-title');
const original = document.querySelector('#viewer-original');
let opener;

// A second photo uses the same full-size space as the first picture.
for (const mount of document.querySelectorAll('.credential-mount')) {
  const slides = [...mount.querySelectorAll('.credential-picture')];
  if (slides.length !== 2) continue;
  const button = document.createElement('button');
  button.className = 'picture-switch';
  button.type = 'button';
  let current = 0;
  function show(index) {
    current = index;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    const next = slides[1 - current].querySelector('.picture-action').textContent;
    button.title = next.replace(/^View /, 'Show ');
    button.setAttribute('aria-label', button.title);
    button.classList.toggle('back', current === 1);
  }
  button.addEventListener('click', () => show(1 - current));
  show(0);
  mount.append(button);
}

if (typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('.credential-picture')) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = link.dataset.caption;
      title.textContent = link.dataset.caption;
      original.href = link.href;
      viewer.showModal();
    });
  }

  document.querySelector('#viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus({preventScroll: true});
  });
}
