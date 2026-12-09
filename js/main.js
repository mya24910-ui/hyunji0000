/**
 * Playful Ground x Kim Hyunji Webtoon Portfolio - Main Application
 * 3D Flip Cards & Continuous HD Smartphone Reader Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lightbox with Portfolio Works
  if (window.Lightbox && typeof PORTFOLIO_DATA !== 'undefined') {
    window.Lightbox.init(PORTFOLIO_DATA.works);
  }

  // 2. Initialize Webtoon Reader View Switcher
  if (window.WebtoonReader) {
    window.WebtoonReader.init();
  }

  // 3. Render 10 Strips as 3D Interactive Flip Cards (1page ~ 10page)
  const stripsContainer = document.getElementById('works-strips-container');
  if (stripsContainer && typeof PORTFOLIO_DATA !== 'undefined') {
    stripsContainer.innerHTML = '';
    PORTFOLIO_DATA.works.forEach((w, idx) => {
      const pageNum = idx + 1;
      const cardWrap = document.createElement('div');
      cardWrap.className = 'flip-card-wrapper';
      cardWrap.setAttribute('role', 'button');
      cardWrap.setAttribute('tabindex', '0');
      cardWrap.setAttribute('title', `클릭하여 ${pageNum}page 고화질 확대보기`);

      cardWrap.innerHTML = `
        <div class="flip-card-inner">
          <!-- Front Face: Webtoon Strip Art -->
          <div class="flip-card-front">
            <img src="${w.src}" alt="${w.alt}" loading="lazy" />
          </div>
          <!-- Back Face: 3D Flip Page Badge -->
          <div class="flip-card-back">
            <span class="flip-badge">EPISODE 01</span>
            <div class="flip-page-num">${pageNum}page</div>
            <p class="flip-hint">클릭하여<br/>확대보기</p>
            <div class="flip-icon">🔍</div>
          </div>
        </div>
      `;

      cardWrap.addEventListener('click', () => {
        if (window.Lightbox) window.Lightbox.open(idx);
      });

      cardWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (window.Lightbox) window.Lightbox.open(idx);
        }
      });

      stripsContainer.appendChild(cardWrap);
    });
  }

  // 4. Render Continuous Ultra-Crisp Smartphone Webtoon Reader
  const smartphoneContainer = document.getElementById('smartphone-strips-list');
  if (smartphoneContainer && typeof PORTFOLIO_DATA !== 'undefined') {
    smartphoneContainer.innerHTML = '';
    PORTFOLIO_DATA.works.forEach((w) => {
      const img = document.createElement('img');
      img.src = w.src;
      img.alt = w.alt;
      img.loading = 'lazy';
      img.style.width = '100%';
      img.style.height = 'auto';
      img.style.display = 'block';
      smartphoneContainer.appendChild(img);
    });
  }

  // 5. Custom Iridescent 3D Soap-Bubble Cursor (단일 깔끔한 비눗방울 + 클릭 팝)
  const cursorDot = document.getElementById('custom-cursor-dot');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  const spawnMiniBubble = (x, y, opts = {}) => {
    if (!isFinePointer) return;
    const b = document.createElement('span');
    b.className = 'cursor-trail-bubble';
    const size = opts.size ?? (6 + Math.random() * 9);
    const dx = opts.dx ?? ((Math.random() - 0.5) * 28);
    const dy = opts.dy ?? (-18 - Math.random() * 26);
    const dur = opts.dur ?? (0.65 + Math.random() * 0.45);
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    b.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    b.style.setProperty('--dur', `${dur.toFixed(2)}s`);
    document.body.appendChild(b);
    setTimeout(() => b.remove(), dur * 1000 + 60);
  };

  const spawnClickBubbleBurst = (x, y) => {
    if (!isFinePointer) return;
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.45;
      const dist = 22 + Math.random() * 22;
      spawnMiniBubble(x, y, {
        size: 6 + Math.random() * 7,
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist - 10,
        dur: 0.55 + Math.random() * 0.25,
      });
    }
    for (let s = 0; s < 2; s++) {
      const sp = document.createElement('span');
      sp.className = 'cursor-pop-sparkle';
      sp.textContent = '✦';
      const ang = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 18;
      sp.style.left = `${x}px`;
      sp.style.top = `${y}px`;
      sp.style.setProperty('--dx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
      sp.style.setProperty('--dy', `${(Math.sin(ang) * dist - 6).toFixed(1)}px`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 600);
    }
  };

  if (isFinePointer) {
    window.addEventListener('mousemove', (e) => {
      if (cursorDot) {
        cursorDot.style.left = `${e.clientX}px`;
        cursorDot.style.top = `${e.clientY}px`;
        cursorDot.classList.add('visible');
      }
    });

    document.addEventListener('mouseleave', () => {
      cursorDot?.classList.remove('visible');
    });

    document.addEventListener('mouseenter', () => {
      cursorDot?.classList.add('visible');
    });

    window.addEventListener('mousedown', (e) => {
      if (cursorDot) {
        cursorDot.classList.remove('popping');
        void cursorDot.offsetWidth;
        cursorDot.classList.add('popping');
      }
      spawnClickBubbleBurst(e.clientX, e.clientY);
    });
  }

  // Attach hover sounds & bubble cursor inflation
  const attachInteractiveSounds = () => {
    const interactiveElements = document.querySelectorAll(
      'a, button, .flip-card-wrapper, .name-flip-card, .btn-choice, .ctrl-btn, .cover-card-box, .nb-polaroid-card, .nb-tag-hl, .bubble-letter, .cover-enter-action, .slide-preview-box, .project-stat-box'
    );
    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursorDot?.classList.add('active');
        if (window.soundEngine) window.soundEngine.playHover();
      });
      el.addEventListener('mouseleave', () => {
        cursorDot?.classList.remove('active');
      });
      el.addEventListener('click', () => {
        if (window.soundEngine) window.soundEngine.playClick();
      });
    });
  };
  attachInteractiveSounds();

  // 5.4 Dynamic Header Frosted-Glass Adaptation for Cover Section
  const siteHeader = document.querySelector('.header');
  const coverSection = document.getElementById('cover');
  if (siteHeader && coverSection) {
    const updateHeaderStyle = () => {
      const rect = coverSection.getBoundingClientRect();
      if (rect.bottom > 74) {
        siteHeader.classList.add('header-cover');
      } else {
        siteHeader.classList.remove('header-cover');
      }
    };
    window.addEventListener('scroll', updateHeaderStyle, { passive: true });
    updateHeaderStyle();
  }

  // 5.5 Initialize Fullscreen Cover Floating & Popping Bubble Engine
  if (window.CoverBubbleEngine) {
    window.coverBubble = new window.CoverBubbleEngine('cover-bubble-canvas', 'cover');
  }

  // 5.55 Cover Animated Artwork PV: Smooth Camera Parallax & Play/Pause Control
  const coverBackdrop = document.getElementById('cover-anime-backdrop');
  const coverStage = document.getElementById('cover-anime-stage');
  const coverPvToggle = document.getElementById('cover-pv-toggle');

  if (coverSection && coverStage) {
    let targetPX = 0;
    let targetPY = 0;
    let curPX = 0;
    let curPY = 0;

    coverSection.addEventListener('mousemove', (e) => {
      const rect = coverSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetPX = -nx * 28;
      targetPY = -ny * 20;
    });

    coverSection.addEventListener('mouseleave', () => {
      targetPX = 0;
      targetPY = 0;
    });

    const animateCoverParallax = () => {
      curPX += (targetPX - curPX) * 0.06;
      curPY += (targetPY - curPY) * 0.06;
      coverStage.style.setProperty('--pv-px', `${curPX.toFixed(2)}px`);
      coverStage.style.setProperty('--pv-py', `${curPY.toFixed(2)}px`);
      requestAnimationFrame(animateCoverParallax);
    };
    animateCoverParallax();
  }

  if (coverPvToggle && coverBackdrop) {
    coverPvToggle.addEventListener('click', () => {
      const isPaused = coverBackdrop.classList.toggle('paused');
      coverPvToggle.classList.toggle('is-paused', isPaused);
      const label = coverPvToggle.querySelector('.pv-toggle-label');
      if (label) {
        label.textContent = isPaused ? 'PLAY PV' : 'LIVE PV';
      }
    });
  }

  // 5.6 Initialize Cute Drifting Bubble Letters ('PORTFOLIO')
  const bubbleLetters = document.querySelectorAll('.bubble-letter');
  
  const triggerLetterDrift = (letter, idx, e) => {
    if (e) {
      e.stopPropagation();
    }
    if (letter.classList.contains('bubble-drift')) return;

    // 1. Musical melodic chime
    if (window.soundEngine) {
      if (window.soundEngine.ctx && window.soundEngine.ctx.state === 'suspended') {
        window.soundEngine.ctx.resume();
      }
      if (typeof window.soundEngine.playBubbleLetterChime === 'function') {
        window.soundEngine.playBubbleLetterChime(idx);
      }
    }

    // 2. Spawn cute bubble burst near letter position
    if (window.coverBubble) {
      const rect = letter.getBoundingClientRect();
      const canvas = document.getElementById('cover-bubble-canvas');
      if (canvas) {
        const canvasRect = canvas.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - canvasRect.left;
        const y = rect.top + rect.height / 2 - canvasRect.top;
        window.coverBubble.spawnTapBubble(x, y);
      }
    }

    // 3. Upward floating drift animation
    letter.classList.add('bubble-drift');

    // 4. Graceful landing return
    setTimeout(() => {
      letter.classList.remove('bubble-drift');
      letter.classList.add('bubble-land');

      setTimeout(() => {
        letter.classList.remove('bubble-land');
      }, 600);
    }, 1800);
  };

  bubbleLetters.forEach((letter, idx) => {
    letter.addEventListener('pointerdown', (e) => {
      triggerLetterDrift(letter, idx, e);
    });
  });

  // 6. Sound Consent Modal & WebGL Transition
  const soundModal = document.getElementById('sound-modal');
  const btnYes = document.getElementById('btn-sound-yes');
  const btnNo = document.getElementById('btn-sound-no');
  const soundToggleBtn = document.getElementById('sound-toggle');

  const startExperience = (soundEnabled) => {
    if (window.soundEngine) {
      window.soundEngine.enable(soundEnabled);
    }
    if (soundToggleBtn) {
      if (soundEnabled) {
        soundToggleBtn.classList.remove('muted');
        soundToggleBtn.querySelector('.sound-status').textContent = 'SOUND ON';
      } else {
        soundToggleBtn.classList.add('muted');
        soundToggleBtn.querySelector('.sound-status').textContent = 'SOUND OFF';
      }
    }

    if (window.webGLBackground) {
      window.webGLBackground.triggerIntroTransition();
    }

    soundModal?.classList.add('hidden');
  };

  btnYes?.addEventListener('click', () => startExperience(true));
  btnNo?.addEventListener('click', () => startExperience(false));

  soundToggleBtn?.addEventListener('click', () => {
    if (window.soundEngine) {
      const isEnabled = window.soundEngine.toggle();
      if (isEnabled) {
        soundToggleBtn.classList.remove('muted');
        soundToggleBtn.querySelector('.sound-status').textContent = 'SOUND ON';
      } else {
        soundToggleBtn.classList.add('muted');
        soundToggleBtn.querySelector('.sound-status').textContent = 'SOUND OFF';
      }
    }
  });

  // 7. Right Scroll Progress Soda Tube
  const gaugeFill = document.getElementById('gauge-fill');
  const gaugeBadge = document.getElementById('gauge-badge');

  window.addEventListener('scroll', () => {
    const totalHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollPos = window.scrollY;
    const progress = Math.min(100, Math.max(0, (scrollPos / totalHeight) * 100));

    if (gaugeFill) {
      gaugeFill.style.height = `${progress}%`;
    }
    if (gaugeBadge) {
      gaugeBadge.textContent = `${Math.round(progress)}%`;
    }
  });

  // 8. Interactive Sandbox Tab Switcher
  const ctrlBtns = document.querySelectorAll('.ctrl-btn');
  ctrlBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      ctrlBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.getAttribute('data-mode');
      if (window.interactiveLab) {
        window.interactiveLab.setMode(mode);
      }
    });
  });

  // 9. Toast Notification System
  const toastContainer = document.getElementById('toast-container');

  window.showToast = (title, desc, icon = '✨', duration = 3000) => {
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('role', 'alert');

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${desc}</div>
      </div>
      <button class="toast-close" title="닫기" aria-label="닫기">✕</button>
      <div class="toast-progress" style="animation-duration: ${duration}ms;"></div>
    `;

    toastContainer.appendChild(toast);

    // Audio chime
    if (window.soundEngine && typeof window.soundEngine.playToast === 'function') {
      window.soundEngine.playToast();
    }

    // Trigger enter transition
    requestAnimationFrame(() => {
      toast.classList.add('active');
    });

    const closeToast = () => {
      toast.classList.remove('active');
      toast.classList.add('exit');
      setTimeout(() => {
        toast.remove();
      }, 400);
    };

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn?.addEventListener('click', closeToast);

    // Auto dismiss
    setTimeout(closeToast, duration);
  };

  // 10. Copy Email Address Action with Toast Notification
  const copyEmailBtn = document.getElementById('btn-copy-email');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'hyunji0000@naver.com';
      try {
        await navigator.clipboard.writeText(email);
        window.showToast(
          '이메일 주소 복사 완료! 📋',
          `<strong>${email}</strong> 이 클립보드에 안전하게 복사되었습니다. 편하게 문의주세요!`,
          '✉️',
          3500
        );
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);

        window.showToast(
          '이메일 주소 복사 완료! 📋',
          `<strong>${email}</strong> 이 클립보드에 복사되었습니다!`,
          '✉️',
          3500
        );
      }
    });
  }
});

