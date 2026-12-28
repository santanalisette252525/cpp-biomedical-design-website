/* Essential site behavior — text, mobile navigation, photo loading and photo viewer. */
(() => {
  "use strict";
  // Editable copy is applied using textContent, not HTML.
  const copy = window.CLUB_CONTENT || {};
  document.querySelectorAll('[data-copy]').forEach(el => {
    const value = copy[el.dataset.copy];
    if (typeof value === 'string') el.textContent = value;
  });
  document.querySelectorAll('[data-link]').forEach(el => {
    const value = copy[el.dataset.link];
    if (typeof value !== 'string') return;
    // Accept normal web, email, and same-page URLs; reject executable URLs.
    if (/^(https?:\/\/|mailto:|#)/i.test(value)) el.setAttribute('href', value);
  });

const menu = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#navigation');
  const closeMenu = () => {
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Open navigation');
    nav.classList.remove('is-open');
  };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    if (open) closeMenu();
    else {
      menu.setAttribute('aria-expanded','true');
      menu.setAttribute('aria-label','Close navigation');
      nav.classList.add('is-open');
    }
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });

  document.documentElement.classList.add("site-ready");

  // Full-size photo and graphic viewer. Only real uploaded images are interactive.
  const viewer = document.querySelector('.image-viewer');
  const viewerImage = document.querySelector('#viewer-image');
  const viewerCaption = document.querySelector('#viewer-caption');
  let viewerTrigger = null;
  const viewerPhotos = [];
  let viewerIndex = 0;
  const viewerPrevious = viewer.querySelector('.viewer-prev');
  const viewerNext = viewer.querySelector('.viewer-next');
  const viewerCount = viewer.querySelector('.viewer-count');
  function showViewerPhoto(index) {
    if (!viewerPhotos.length) return;
    viewerIndex = (index + viewerPhotos.length) % viewerPhotos.length;
    const item = viewerPhotos[viewerIndex];
    viewerImage.src = item.img.currentSrc || item.img.src;
    viewerImage.alt = item.img.alt;
    viewerCaption.textContent = item.img.alt || 'Full image';
    viewerCount.textContent = (viewerIndex+1) + ' / ' + viewerPhotos.length;
    viewerPrevious.hidden = viewerNext.hidden = viewerPhotos.length < 2;
  }
  viewerPrevious.addEventListener('click',()=>showViewerPhoto(viewerIndex-1));
  viewerNext.addEventListener('click',()=>showViewerPhoto(viewerIndex+1));
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();showViewerPhoto(viewerIndex-1);}
    if(event.key==='ArrowRight'){event.preventDefault();showViewerPhoto(viewerIndex+1);}
  });
  function addPhotoViewer(slot, img) {
    if (typeof viewer.showModal !== 'function') return;
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'image-expand';
    expand.textContent = '⤢';
    expand.setAttribute('aria-label', 'View full image: ' + img.alt);
    const item = {slot,img,expand};
    viewerPhotos.push(item);
    viewerPhotos.sort((a,b)=>a.slot===b.slot?0:(a.slot.compareDocumentPosition(b.slot)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1));
    expand.addEventListener('click', () => {
      viewerTrigger = expand;
      showViewerPhoto(viewerPhotos.indexOf(item));
      viewer.showModal();
    });
    slot.appendChild(expand);
  }
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const r = viewer.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    viewerImage.removeAttribute('src');
    if (viewerTrigger) viewerTrigger.focus({preventScroll:true});
  });

// Lazy loading for website images
function loadPhoto(slot) {
    const img = new Image();

    img.alt = slot.dataset.alt || '';
    img.decoding = 'async';

    img.onload = () => {
        slot.querySelector('.placeholder')?.remove();
        slot.classList.add('has-image');
        slot.appendChild(img);

        if (slot.closest('main > .section') &&
            !slot.classList.contains('photo-logo')) {
            addPhotoViewer(slot, img);
        }
    };

    img.src = slot.dataset.image;
}

const photoObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                loadPhoto(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '350px'
    })
    : null;

document.querySelectorAll('[data-image]').forEach(slot => {
    if (slot.closest('.hero, .site-header') || !photoObserver) {
        loadPhoto(slot);
    } else {
        photoObserver.observe(slot);
    }
});


})();
