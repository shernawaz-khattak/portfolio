const viewer = document.querySelector('#picture-viewer');
const image = document.querySelector('#viewer-image');
const title = document.querySelector('#viewer-title');
const original = document.querySelector('#viewer-original');
let opener;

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
