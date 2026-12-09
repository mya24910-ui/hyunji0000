/**
 * cover-bubble.js — Dreamy Pastel Sky Bubble Engine
 * 레퍼런스 1:1 완벽 복제:
 * - 거대하고 완전 투명한 유리 비눗방울 (테두리만 무지개 프리즘)
 * - 비눗방울 내부 반짝이 별 ✦
 * - 파스텔 미니 풍선 (핑크·노랑·민트·피치)
 * - 클릭 즉시 톡 터짐 (+40px 판정), 별빛 파티클 폭발
 * - 도망가지 않음!
 */

class CoverBubbleEngine {
  constructor(canvasId, sectionId) {
    this.canvas = document.getElementById(canvasId);
    this.section = document.getElementById(sectionId) || this.canvas?.parentElement;
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.bubbles = [];
    this.popParticles = [];
    this.shockwaves = [];
    this.balloons = [];
    this.sparkles = [];
    this.mouse = { x: -9999, y: -9999 };
    this.isRunning = false;
    this.animId = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.t = 0;

    this.resize();
    this.createScene();
    this.bindEvents();
    this.setupIO();
  }

  /* ─── RESIZE ─────────────────────────────────────────────── */
  resize() {
    if (!this.canvas) return;
    const r = this.canvas.getBoundingClientRect();
    this.W = r.width  || window.innerWidth;
    this.H = r.height || window.innerHeight;
    this.canvas.width  = this.W * this.dpr;
    this.canvas.height = this.H * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    // 앵커 버블 위치 재계산
    for (const b of this.bubbles) {
      if (b.anchor) {
        b.cx = this.W * b.ax;
        b.cy = this.H * b.ay;
      }
    }
  }

  /* ─── SCENE SETUP ─────────────────────────────────────────── */
  createScene() {
    this.bubbles = [];
    this.balloons = [];
    this.sparkles = [];

    // 1. 레퍼런스 구도 앵커 버블 (좌상단·우하단·좌하단·우상단 거대 비눗방울)
    const anchors = [
      { ax: 0.08, ay: 0.14, r: 0.21, spd: 0.009 },
      { ax: 0.88, ay: 0.78, r: 0.26, spd: 0.008 },
      { ax: 0.80, ay: 0.22, r: 0.13, spd: 0.013 },
      { ax: 0.18, ay: 0.80, r: 0.14, spd: 0.011 },
    ];
    for (const a of anchors) {
      const radius = Math.max(70, Math.min(240, this.W * a.r));
      this.bubbles.push({
        anchor: true,
        ax: a.ax, ay: a.ay,
        cx: this.W * a.ax,
        cy: this.H * a.ay,
        x: this.W * a.ax,
        y: this.H * a.ay,
        r: radius,
        phase: Math.random() * Math.PI * 2,
        spd: a.spd,
        amp: 18 + Math.random() * 20,
        scale: 1, targetScale: 1,
        dead: false, respawn: false,
        starOX: (Math.random() - 0.5) * radius * 0.45,
        starOY: (Math.random() - 0.5) * radius * 0.45,
        starSz: 10 + Math.random() * 8,
        starCol: Math.random() > 0.4 ? '#fff777' : '#ffffff',
        gradA: Math.random() * Math.PI * 2,
      });
    }

    // 2. 천천히 떠오르는 부유 버블 (2~3개)
    const floatN = Math.max(2, Math.min(3, Math.floor(this.W / 500)));
    for (let i = 0; i < floatN; i++) {
      this.bubbles.push(this.mkFloat(true));
    }

    // 3. 파스텔 미니 풍선 (레퍼런스: 핑크·노랑·민트·피치·라벤더·스카이)
    const colors = ['#ffb7d2','#ffe885','#9ff3d1','#ffd3b0','#c9bfff','#aee6fe'];
    const ballN = Math.max(5, Math.min(9, Math.floor(this.W / 200)));
    for (let i = 0; i < ballN; i++) {
      this.balloons.push({
        x: Math.random() * this.W,
        y: Math.random() * this.H,
        r: 10 + Math.random() * 14,
        vy: 0.3 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        wSpd: 0.014 + Math.random() * 0.014,
        col: colors[i % colors.length],
        a: 0.6 + Math.random() * 0.3,
      });
    }

    // 4. 하늘 반짝이 별 ✦ (대기 sparkle)
    for (let i = 0; i < 16; i++) {
      this.sparkles.push({
        x: Math.random() * this.W,
        y: Math.random() * this.H,
        r: 2.5 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        tSpd: 0.025 + Math.random() * 0.03,
        vy: 0.07 + Math.random() * 0.1,
        vx: (Math.random() - 0.5) * 0.06,
        col: Math.random() > 0.4 ? '#fff666' : '#ffffff',
      });
    }
  }

  mkFloat(init = false) {
    const r = 60 + Math.random() * 50;
    return {
      anchor: false,
      x: 80 + Math.random() * (this.W - 160),
      y: init ? Math.random() * this.H : this.H + r + 30,
      r,
      vy: 0.4 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      wSpd: 0.012 + Math.random() * 0.012,
      scale: 1, targetScale: 1,
      dead: false,
      starOX: (Math.random() - 0.5) * r * 0.5,
      starOY: (Math.random() - 0.5) * r * 0.5,
      starSz: 7 + Math.random() * 6,
      starCol: Math.random() > 0.4 ? '#fff666' : '#ffffff',
      gradA: Math.random() * Math.PI * 2,
    };
  }

  /* ─── EVENTS ──────────────────────────────────────────────── */
  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    const pos = (e) => {
      const rc = this.canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: cx - rc.left, y: cy - rc.top };
    };

    this.canvas.addEventListener('mousemove', (e) => {
      const p = pos(e);
      this.mouse.x = p.x; this.mouse.y = p.y;
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.mouse.x = -9999; this.mouse.y = -9999;
    });

    const tap = (p) => {
      let hit = false;
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        const bx = b.anchor ? b.x : b.x;
        const by = b.anchor ? b.y : b.y;
        const dist = Math.hypot(p.x - bx, p.y - by);
        if (dist <= b.r * b.scale + 40 && !b.dead && !b.respawn) {
          this.pop(i);
          hit = true;
          break;
        }
      }
      if (!hit) this.spawn(p.x, p.y);
    };

    this.canvas.addEventListener('click', (e) => tap(pos(e)));
    this.canvas.addEventListener('touchstart', (e) => {
      const p = pos(e);
      this.mouse.x = p.x; this.mouse.y = p.y;
      tap(p);
    }, { passive: true });
  }

  setupIO() {
    if (!('IntersectionObserver' in window) || !this.section) {
      this.start(); return;
    }
    new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? this.start() : this.stop());
    }, { threshold: 0.05 }).observe(this.section);
  }

  /* ─── POP & SPAWN ─────────────────────────────────────────── */
  pop(i) {
    const b = this.bubbles[i];
    if (!b) return;

    if (window.soundEngine?.playBubblePop) window.soundEngine.playBubblePop();

    // 파티클 — 물방울 + 별빛
    const n = Math.floor(16 + b.r * 0.22);
    for (let k = 0; k < n; k++) {
      const ang = (Math.PI * 2 * k) / n + (Math.random() - 0.5) * 0.5;
      const spd = 2.5 + Math.random() * 5;
      const star = k % 3 === 0;
      this.popParticles.push({
        x: b.x ?? b.cx, y: b.y ?? b.cy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: star ? 5 + Math.random() * 5 : 2 + Math.random() * 3.5,
        a: 1, da: 0.035 + Math.random() * 0.025,
        star,
        col: star
          ? '#fff466'
          : ['#ffffff','#9ff3ff','#ffbce1','#ffe07a','#d0b4ff'][Math.floor(Math.random() * 5)],
        g: 0.1,
      });
    }

    // 충격파 링
    this.shockwaves.push({
      x: b.x ?? b.cx, y: b.y ?? b.cy,
      r: b.r * 0.3, maxR: b.r * 1.6, a: 0.9,
    });

    // 앵커: 잠깐 사라졌다 복귀
    if (b.anchor) {
      b.dead = true; b.respawn = true; b.scale = 0; b.targetScale = 0;
      setTimeout(() => {
        b.dead = false; b.respawn = false;
        b.scale = 0.1; b.targetScale = 1;
        b.starOX = (Math.random() - 0.5) * b.r * 0.45;
        b.starOY = (Math.random() - 0.5) * b.r * 0.45;
      }, 2500);
    } else {
      b.dead = true;
      this.bubbles.splice(i, 1);
      setTimeout(() => {
        if (this.bubbles.filter(x => !x.anchor).length < 3)
          this.bubbles.push(this.mkFloat(false));
      }, 1500 + Math.random() * 1500);
    }
  }

  spawnTapBubble(x, y) {
    this.spawn(x, y);
  }

  spawn(x, y) {
    if (this.bubbles.filter(b => !b.anchor).length >= 5) return;
    if (window.soundEngine?.playHover) window.soundEngine.playHover();
    const r = 55 + Math.random() * 35;
    this.bubbles.push({
      anchor: false,
      x, y, r,
      vy: 0.4 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      wSpd: 0.013 + Math.random() * 0.013,
      scale: 0.2, targetScale: 1,
      dead: false,
      starOX: 0, starOY: 0,
      starSz: 7 + Math.random() * 5,
      starCol: '#fff466',
      gradA: Math.random() * Math.PI * 2,
    });
  }

  /* ─── UPDATE ──────────────────────────────────────────────── */
  update() {
    this.t++;

    // 하늘 별 sparkle
    for (const s of this.sparkles) {
      s.phase += s.tSpd;
      s.y -= s.vy; s.x += s.vx;
      if (s.y < -20) { s.y = this.H + 10; s.x = Math.random() * this.W; }
    }

    // 미니 풍선
    for (const b of this.balloons) {
      b.y -= b.vy; b.phase += b.wSpd;
      b.x += Math.sin(b.phase) * 0.4 + b.vx;
      if (b.y < -b.r - 20) { b.y = this.H + b.r + 10; b.x = Math.random() * this.W; }
    }

    // 버블
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.phase += b.wSpd || b.spd;

      if (b.anchor) {
        b.x = b.cx + Math.sin(b.phase) * b.amp;
        b.y = b.cy + Math.cos(b.phase * 0.75) * (b.amp * 0.6);
      } else {
        b.y -= b.vy; b.x += Math.sin(b.phase) * 0.45 + b.vx;
        if (b.y < -b.r - 40) {
          this.bubbles.splice(i, 1);
          if (this.bubbles.filter(x => !x.anchor).length < 3)
            this.bubbles.push(this.mkFloat(false));
          continue;
        }
      }

      // 마우스 호버 살짝 부풀기 (도망 없음)
      if (!b.dead && !b.respawn) {
        const bx = b.anchor ? b.x : b.x;
        const by = b.anchor ? b.y : b.y;
        const d = Math.hypot(bx - this.mouse.x, by - this.mouse.y);
        b.targetScale = d < b.r + 40 ? 1.12 : 1;
      }
      b.scale += (b.targetScale - b.scale) * 0.12;
    }

    // 파티클
    for (let i = this.popParticles.length - 1; i >= 0; i--) {
      const p = this.popParticles[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.96; p.a -= p.da;
      if (p.a <= 0) this.popParticles.splice(i, 1);
    }

    // 충격파
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.18 + 0.6;
      sw.a -= 0.058;
      if (sw.a <= 0 || sw.r >= sw.maxR) this.shockwaves.splice(i, 1);
    }
  }

  /* ─── DRAW ────────────────────────────────────────────────── */
  drawStar(x, y, spikes, ro, ri, col) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    let rot = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.moveTo(x + Math.cos(rot) * ro, y + Math.sin(rot) * ro);
    for (let i = 0; i < spikes; i++) {
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * ri, y + Math.sin(rot) * ri);
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * ro, y + Math.sin(rot) * ro);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.shadowColor = col; ctx.shadowBlur = 14;
    ctx.fill();
    ctx.restore();
  }

  drawBubble(b) {
    if (b.dead || b.scale <= 0.04) return;
    const ctx = this.ctx;
    const bx = b.x;
    const by = b.y;
    const r  = b.r;
    const sc = b.scale;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(sc, sc);

    // ① 완전 투명 본체: 아주 얇은 반투명 채우기
    const fill = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.05, 0, 0, r);
    fill.addColorStop(0,    'rgba(255,255,255,0.28)');
    fill.addColorStop(0.4,  'rgba(220,245,255,0.07)');
    fill.addColorStop(0.75, 'rgba(180,230,255,0.08)');
    fill.addColorStop(1,    'rgba(200,195,255,0.22)');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();

    // ② 무지개 프리즘 테두리 — 여러 색의 얇은 stroke 중첩
    const rimColors = [
      `rgba(255,200,220,0.75)`,   // 핑크
      `rgba(180,245,255,0.75)`,   // 스카이
      `rgba(220,200,255,0.65)`,   // 라벤더
      `rgba(255,245,160,0.6)`,    // 레몬
    ];
    for (let ri2 = 0; ri2 < rimColors.length; ri2++) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = rimColors[ri2];
      ctx.lineWidth = ri2 === 0 ? 2.8 : 1.4;
      ctx.shadowColor = rimColors[ri2];
      ctx.shadowBlur = 10;
      ctx.stroke();
    }

    // ③ 순백 테두리 (가장 외곽 광택)
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 12;
    ctx.stroke();

    // ④ 초승달 하이라이트 (좌상단 광택 호)
    ctx.beginPath();
    ctx.arc(-r * 0.1, -r * 0.1, r * 0.75, Math.PI * 1.07, Math.PI * 1.68);
    ctx.strokeStyle = 'rgba(255,255,255,0.97)';
    ctx.lineWidth = Math.max(2.6, r * 0.07);
    ctx.lineCap = 'round';
    ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
    ctx.stroke();

    // ⑤ 하이라이트 점
    ctx.beginPath();
    ctx.arc(-r * 0.46, -r * 0.46, Math.max(2, r * 0.07), 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.shadowBlur = 8; ctx.fill();

    // ⑥ 하단 무지개 플레어 (우하단)
    ctx.beginPath();
    ctx.arc(r * 0.07, r * 0.07, r * 0.78, Math.PI * 0.14, Math.PI * 0.65);
    ctx.strokeStyle = 'rgba(255,180,220,0.72)';
    ctx.lineWidth = Math.max(1.8, r * 0.05);
    ctx.lineCap = 'round';
    ctx.stroke();

    // ⑦ 내부 반짝이 별 ✦
    this.drawStar(b.starOX, b.starOY, 4, b.starSz, b.starSz * 0.33, b.starCol);

    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.W, this.H);

    // 1. 하늘 sparkle
    for (const s of this.sparkles) {
      const a = 0.3 + Math.sin(s.phase) * 0.3;
      if (a <= 0.05) continue;
      ctx.save(); ctx.globalAlpha = a;
      this.drawStar(s.x, s.y, 4, s.r, s.r * 0.3, s.col);
      ctx.restore();
    }

    // 2. 미니 풍선 (타원형 + 반짝이 + 꼭지점)
    for (const b of this.balloons) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = b.a;
      // 타원
      ctx.beginPath();
      ctx.ellipse(0, 0, b.r * 0.75, b.r, 0, 0, Math.PI * 2);
      ctx.fillStyle = b.col;
      ctx.shadowColor = b.col; ctx.shadowBlur = 10;
      ctx.fill();
      // 반짝이 점
      ctx.beginPath();
      ctx.arc(-b.r * 0.22, -b.r * 0.28, b.r * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 0; ctx.fill();
      // 꼭지
      ctx.beginPath();
      ctx.moveTo(-2, b.r * 1.0); ctx.lineTo(2, b.r * 1.0); ctx.lineTo(0, b.r * 1.12);
      ctx.closePath(); ctx.fillStyle = b.col; ctx.fill();
      ctx.restore();
    }

    // 3. 충격파
    for (const sw of this.shockwaves) {
      ctx.save();
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${sw.a * 0.88})`;
      ctx.lineWidth = 3; ctx.shadowColor = 'rgba(160,240,255,0.8)'; ctx.shadowBlur = 14;
      ctx.stroke(); ctx.restore();
    }

    // 4. 파티클
    for (const p of this.popParticles) {
      ctx.save(); ctx.globalAlpha = p.a;
      if (p.star) {
        this.drawStar(p.x, p.y, 4, p.r, p.r * 0.35, p.col);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.col; ctx.shadowColor = p.col; ctx.shadowBlur = 7; ctx.fill();
      }
      ctx.restore();
    }

    // 5. 비눗방울
    for (const b of this.bubbles) this.drawBubble(b);
  }

  /* ─── LOOP ────────────────────────────────────────────────── */
  start() {
    if (this.isRunning) return;
    this.isRunning = true; this.loop();
  }
  stop() {
    this.isRunning = false;
    if (this.animId) { cancelAnimationFrame(this.animId); this.animId = null; }
  }
  loop() {
    if (!this.isRunning) return;
    this.update(); this.draw();
    this.animId = requestAnimationFrame(() => this.loop());
  }
}

window.CoverBubbleEngine = CoverBubbleEngine;
