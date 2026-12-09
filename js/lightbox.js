/**
 * Playful Ground x Kim Hyunji Portfolio - High Performance Lightbox
 */

const Lightbox = (() => {
  let currentIndex = 0;
  let items = [];
  let modal, modalImg, modalTitle, modalCounter, prevBtn, nextBtn;
  let touchStartX = 0;
  let touchEndX = 0;
  let lastActiveElement = null;

  function init(workItems) {
    items = workItems || [];
    modal = document.getElementById('lightbox-overlay');
    modalImg = document.getElementById('lightbox-img');
    modalTitle = document.getElementById('lightbox-title');
    modalCounter = document.getElementById('lightbox-counter');
    prevBtn = document.getElementById('lightbox-prev');
    nextBtn = document.getElementById('lightbox-next');

    if (!modal) return;

    const closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    window.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('active')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    });

    modal.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const diff = touchEndX - touchStartX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) prev();
      else next();
    }
  }

  function open(indexOrSrc, customTitle) {
    lastActiveElement = document.activeElement;

    if (typeof indexOrSrc === 'number') {
      currentIndex = indexOrSrc;
      renderCurrent();
    } else {
      modalImg.src = indexOrSrc;
      modalTitle.textContent = customTitle || '작품 이미지 상세';
      modalCounter.textContent = 'IMAGE';
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (window.soundEngine) window.soundEngine.playLaser();

    const closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function renderCurrent() {
    if (!items || items.length === 0) return;
    if (currentIndex < 0) currentIndex = items.length - 1;
    if (currentIndex >= items.length) currentIndex = 0;

    const item = items[currentIndex];
    modalImg.src = item.src;
    modalImg.alt = item.alt || `순애클럽 ${item.no}`;
    modalTitle.textContent = `순애클럽 ${item.no}`;
    modalCounter.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;

    if (prevBtn) prevBtn.style.display = 'flex';
    if (nextBtn) nextBtn.style.display = 'flex';

    const body = modal.querySelector('.lightbox-body');
    if (body) body.scrollTop = 0;
  }

  function prev() {
    if (items.length <= 1) return;
    currentIndex--;
    if (currentIndex < 0) currentIndex = items.length - 1;
    renderCurrent();
    if (window.soundEngine) window.soundEngine.playHover();
  }

  function next() {
    if (items.length <= 1) return;
    currentIndex++;
    if (currentIndex >= items.length) currentIndex = 0;
    renderCurrent();
    if (window.soundEngine) window.soundEngine.playHover();
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastActiveElement) lastActiveElement.focus();
    if (window.soundEngine) window.soundEngine.playClick();
  }

  return {
    init,
    open,
    close,
    prev,
    next
  };
})();

window.Lightbox = Lightbox;
