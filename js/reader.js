/**
 * Playful Ground x Kim Hyunji Portfolio - Webtoon View Mode Switcher
 */

const WebtoonReader = (() => {
  let currentMode = 'grid'; // 'grid' | 'reader'

  function init() {
    const gridBtn = document.getElementById('view-grid-btn');
    const readerBtn = document.getElementById('view-reader-btn');

    if (gridBtn) {
      gridBtn.addEventListener('click', () => switchMode('grid'));
    }
    if (readerBtn) {
      readerBtn.addEventListener('click', () => switchMode('reader'));
    }
  }

  function switchMode(mode) {
    currentMode = mode;
    const gridView = document.getElementById('works-grid-view');
    const readerView = document.getElementById('works-reader-view');
    const gridBtn = document.getElementById('view-grid-btn');
    const readerBtn = document.getElementById('view-reader-btn');

    if (!gridView || !readerView || !gridBtn || !readerBtn) return;

    if (mode === 'grid') {
      gridView.style.display = 'block';
      readerView.style.display = 'none';

      gridBtn.classList.add('active');
      readerBtn.classList.remove('active');
    } else {
      gridView.style.display = 'none';
      readerView.style.display = 'flex';

      gridBtn.classList.remove('active');
      readerBtn.classList.add('active');

      const screen = document.getElementById('smartphone-reader-screen');
      if (screen) {
        screen.scrollTop = 0;
      }
    }

    if (window.soundEngine) window.soundEngine.playClick();
  }

  return {
    init,
    switchMode
  };
})();

window.WebtoonReader = WebtoonReader;
