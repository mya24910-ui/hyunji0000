/**
 * Playful Ground - Interactive Lab Experiments Suite
 * Dreamy Pastel Sky Bubble Edition (Sky Blue, Pastel Pink, Lavender, Mint, Starlight Lemon)
 */

class InteractiveLab {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.activeMode = 'laser';
    this.mouse = { x: 0, y: 0, px: 0, py: 0, isDown: false };
    this.time = 0;

    this.initSimulations();
    this.bindEvents();
    this.resize();
    this.loop();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * window.devicePixelRatio;
    this.canvas.height = rect.height * window.devicePixelRatio;
    this.ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    this.width = rect.width;
    this.height = rect.height;
  }

  setMode(mode) {
    this.activeMode = mode;
    this.time = 0;
    if (mode === 'sequin') this.initSequins();
    if (mode === 'embroidery') this.embroideryStitches = [];
    if (window.soundEngine) window.soundEngine.playLaser();
  }

  initSimulations() {
    const petalPalette = [
      'rgba(244, 138, 190, 0.85)', // pastel pink
      'rgba(255, 255, 255, 0.90)', // cloud white
      'rgba(182, 165, 255, 0.85)', // lavender
      'rgba(126, 234, 206, 0.85)', // mint
      'rgba(254, 232, 132, 0.88)', // starlight lemon
    ];
    this.petals = [];
    for (let i = 0; i < 70; i++) {
      this.petals.push({
        x: Math.random() * 800,
        y: Math.random() * 500,
        size: 6 + Math.random() * 10,
        angle: Math.random() * Math.PI * 2,
        speed: 1 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2,
        color: petalPalette[i % petalPalette.length],
      });
    }

    this.initSequins();
    this.embroideryStitches = [];

    this.mimic = {
      x: 200,
      y: 200,
      vx: 0,
      vy: 0,
      tentacles: Array.from({ length: 8 }, () => ({
        points: Array.from({ length: 12 }, () => ({ x: 200, y: 200 })),
      })),
    };

    this.lasers = [];
  }

  initSequins() {
    this.sequins = [];
    const cols = 28;
    const rows = 14;
    const types = ['sky', 'pink', 'lavender', 'lemon'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.sequins.push({
          x: 40 + c * 26,
          y: 40 + r * 26,
          flipped: 0.0,
          targetFlipped: 0.0,
          colorType: types[(r + c) % types.length],
        });
      }
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    const updateMousePos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.px = this.mouse.x;
      this.mouse.py = this.mouse.y;
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    };

    this.canvas.addEventListener('mousemove', (e) => {
      updateMousePos(e);
      if (this.activeMode === 'sequin' && this.mouse.isDown) {
        this.flipSequinsNearMouse();
      }
      if (this.activeMode === 'embroidery' && this.mouse.isDown) {
        this.addEmbroideryStitch();
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      this.mouse.isDown = true;
      updateMousePos(e);
      if (this.activeMode === 'laser') {
        this.fireLaser();
      }
      if (this.activeMode === 'sequin') {
        this.flipSequinsNearMouse();
      }
      if (this.activeMode === 'embroidery') {
        this.addEmbroideryStitch();
      }
    });

    window.addEventListener('mouseup', () => {
      this.mouse.isDown = false;
    });
  }

  fireLaser() {
    this.lasers.push({
      x: this.mouse.x,
      y: this.mouse.y,
      radius: 0,
      alpha: 1.0,
    });
    if (window.soundEngine) window.soundEngine.playLaser();
  }

  drawLaser() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Soft white-sky grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Dreamy White & Sky Crosshair Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = 'rgba(14, 165, 233, 0.55)';
    ctx.shadowBlur = 10;

    // Horizontal
    ctx.beginPath();
    ctx.moveTo(0, this.mouse.y);
    ctx.lineTo(this.mouse.x - 20, this.mouse.y);
    ctx.moveTo(this.mouse.x + 20, this.mouse.y);
    ctx.lineTo(w, this.mouse.y);
    ctx.stroke();

    // Vertical
    ctx.beginPath();
    ctx.moveTo(this.mouse.x, 0);
    ctx.lineTo(this.mouse.x, this.mouse.y - 20);
    ctx.moveTo(this.mouse.x, this.mouse.y + 20);
    ctx.lineTo(this.mouse.x, h);
    ctx.stroke();

    // Target bubble ring
    ctx.beginPath();
    ctx.arc(this.mouse.x, this.mouse.y, 25, 0, Math.PI * 2);
    ctx.strokeStyle = '#0284c7';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.mouse.x, this.mouse.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#f472b6';
    ctx.shadowColor = 'rgba(244, 114, 182, 0.7)';
    ctx.shadowBlur = 8;
    ctx.fill();

    // HUD Text
    ctx.font = '600 13px "Fredoka", "Nunito", sans-serif';
    ctx.fillStyle = '#0c3b5e';
    ctx.shadowBlur = 0;
    ctx.fillText(
      `X: ${Math.round(this.mouse.x)}  Y: ${Math.round(this.mouse.y)} [BUBBLE LOCK]`,
      this.mouse.x + 35,
      this.mouse.y - 15
    );

    // Expanding Pastel Bubble Shockwaves
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      l.radius += 10;
      l.alpha -= 0.03;
      if (l.alpha <= 0) {
        this.lasers.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${l.alpha})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(244, 114, 182, ${l.alpha * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.radius * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(167, 139, 250, ${l.alpha * 0.75})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.radius * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawPetalWave() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    const waveColors = [
      'rgba(255, 255, 255, 0.72)',
      'rgba(244, 114, 182, 0.45)',
      'rgba(167, 139, 250, 0.45)',
      'rgba(56, 189, 248, 0.50)',
      'rgba(94, 234, 212, 0.52)',
    ];

    for (let j = 0; j < 5; j++) {
      ctx.strokeStyle = waveColors[j % waveColors.length];
      ctx.lineWidth = 2;

      ctx.beginPath();
      for (let x = 0; x < w; x += 10) {
        const dist = Math.abs(x - this.mouse.x);
        const mouseLift = Math.exp(-dist / 80) * 50;
        const y =
          h * 0.5 +
          Math.sin(x * 0.015 + this.time * 2 + j) * 40 +
          Math.cos(x * 0.03 + j) * 20 -
          mouseLift;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    this.petals.forEach((p) => {
      p.x += Math.sin(p.phase + this.time) * 1.5;
      p.y += p.speed;
      if (p.y > h + 20) p.y = -20;
      if (p.x > w + 20) p.x = -20;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle + this.time);
      ctx.fillStyle = p.color;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  flipSequinsNearMouse() {
    this.sequins.forEach((s) => {
      const dist = Math.hypot(s.x - this.mouse.x, s.y - this.mouse.y);
      if (dist < 38) {
        s.targetFlipped = s.targetFlipped > 0.5 ? 0.0 : 1.0;
        if (window.soundEngine && Math.random() > 0.7) {
          window.soundEngine.playHover();
        }
      }
    });
  }

  drawSequin() {
    const ctx = this.ctx;
    const fillMap = {
      sky: '#38bdf8',
      pink: '#f472b6',
      lavender: '#a78bfa',
      lemon: '#fde047',
    };
    const glowMap = {
      sky: 'rgba(56, 189, 248, 0.55)',
      pink: 'rgba(244, 114, 182, 0.55)',
      lavender: 'rgba(167, 139, 250, 0.55)',
      lemon: 'rgba(253, 224, 71, 0.65)',
    };

    this.sequins.forEach((s) => {
      s.flipped += (s.targetFlipped - s.flipped) * 0.25;

      const scaleX = Math.cos(s.flipped * Math.PI);
      const isFront = scaleX >= 0;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(Math.abs(scaleX) || 0.05, 1);

      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);

      if (isFront) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
      } else {
        ctx.fillStyle = fillMap[s.colorType] || '#38bdf8';
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = glowMap[s.colorType] || 'rgba(56, 189, 248, 0.55)';
        ctx.shadowBlur = 10;
      }

      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fillStyle = isFront ? '#7dd3fc' : '#ffffff';
      ctx.fill();

      ctx.restore();
    });

    ctx.font = '600 13px "Fredoka", "Nunito", sans-serif';
    ctx.fillStyle = '#0c3b5e';
    ctx.fillText('CLICK & DRAG TO FLIP PASTEL SEQUINS', 20, this.height - 20);
  }

  addEmbroideryStitch() {
    if (Math.hypot(this.mouse.x - this.mouse.px, this.mouse.y - this.mouse.py) > 15) {
      const threadColors = [
        'rgba(244, 114, 182, 0.90)',
        'rgba(14, 165, 233, 0.90)',
        'rgba(167, 139, 250, 0.90)',
        'rgba(45, 212, 191, 0.90)',
      ];
      this.embroideryStitches.push({
        x1: this.mouse.px,
        y1: this.mouse.py,
        x2: this.mouse.x,
        y2: this.mouse.y,
        tension: Math.random() * 8,
        color: threadColors[this.embroideryStitches.length % threadColors.length],
      });
      if (window.soundEngine && Math.random() > 0.6) {
        window.soundEngine.playClick();
      }
    }
  }

  drawEmbroidery() {
    const ctx = this.ctx;
    ctx.lineWidth = 2.4;

    this.embroideryStitches.forEach((st) => {
      ctx.strokeStyle = st.color;
      ctx.beginPath();
      ctx.moveTo(st.x1, st.y1);
      const cx = (st.x1 + st.x2) / 2 + (Math.random() - 0.5) * st.tension;
      const cy = (st.y1 + st.y2) / 2 + (Math.random() - 0.5) * st.tension;
      ctx.quadraticCurveTo(cx, cy, st.x2, st.y2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(st.x2, st.y2, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = '600 13px "Fredoka", "Nunito", sans-serif';
    ctx.fillStyle = '#0c3b5e';
    ctx.fillText('DRAG ON CANVAS TO STITCH PASTEL THREADS', 20, this.height - 20);
  }

  drawHologram() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.translate(w / 2, h / 2);

    const rotX = (this.mouse.y - h / 2) * 0.005;
    const rotY = (this.mouse.x - w / 2) * 0.005;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    for (let y = -h / 2; y < h / 2; y += 5) {
      ctx.beginPath();
      ctx.moveTo(-w / 2, y);
      ctx.lineTo(w / 2, y);
      ctx.stroke();
    }

    const ringColors = ['#0ea5e9', '#f472b6', '#a78bfa', '#2dd4bf'];
    let idx = 0;
    for (let r = 30; r <= 120; r += 30) {
      ctx.strokeStyle = ringColors[idx % ringColors.length];
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowBlur = 12;

      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += Math.PI / 3) {
        const px = Math.cos(a + this.time + rotY) * r;
        const py = Math.sin(a + this.time + rotX) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      idx++;
    }

    const sweepY = ((this.time * 200) % h) - h / 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.fillRect(-w / 2, sweepY, w, 16);

    ctx.restore();
  }

  drawMimic() {
    const ctx = this.ctx;
    const m = this.mimic;

    const dx = this.mouse.x - m.x;
    const dy = this.mouse.y - m.y;
    m.vx += dx * 0.005;
    m.vy += dy * 0.005;
    m.vx *= 0.88;
    m.vy *= 0.88;
    m.x += m.vx;
    m.y += m.vy;

    const ribbonColors = [
      'rgba(14, 165, 233, 0.78)',
      'rgba(244, 114, 182, 0.78)',
      'rgba(167, 139, 250, 0.78)',
      'rgba(255, 255, 255, 0.92)',
    ];

    m.tentacles.forEach((t, tidx) => {
      let prev = { x: m.x, y: m.y };
      const baseAngle = (tidx / m.tentacles.length) * Math.PI * 2 + this.time * 2;

      ctx.beginPath();
      ctx.moveTo(m.x, m.y);

      t.points.forEach((pt, pidx) => {
        const wave = Math.sin(this.time * 4 + pidx * 0.5 + tidx) * 6;
        const targetX = prev.x + Math.cos(baseAngle) * 12 + wave;
        const targetY = prev.y + Math.sin(baseAngle) * 12 + wave;

        pt.x += (targetX - pt.x) * 0.35;
        pt.y += (targetY - pt.y) * 0.35;

        ctx.lineTo(pt.x, pt.y);
        prev = pt;
      });

      ctx.strokeStyle = ribbonColors[tidx % ribbonColors.length];
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });

    // Translucent Glossy Bubble Body
    ctx.beginPath();
    ctx.arc(m.x, m.y, 19, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
    ctx.shadowBlur = 12;
    ctx.stroke();

    const eyeDist = Math.hypot(dx, dy);
    const eyeX = m.x + (eyeDist > 0 ? (dx / eyeDist) * 6 : 0);
    const eyeY = m.y + (eyeDist > 0 ? (dy / eyeDist) * 6 : 0);

    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f472b6';
    ctx.shadowColor = 'rgba(244, 114, 182, 0.65)';
    ctx.shadowBlur = 8;
    ctx.fill();
  }

  loop() {
    this.time += 0.02;
    this.ctx.clearRect(0, 0, this.width, this.height);

    switch (this.activeMode) {
      case 'laser':
        this.drawLaser();
        break;
      case 'wave':
        this.drawPetalWave();
        break;
      case 'sequin':
        this.drawSequin();
        break;
      case 'embroidery':
        this.drawEmbroidery();
        break;
      case 'hologram':
        this.drawHologram();
        break;
      case 'mimic':
        this.drawMimic();
        break;
    }

    requestAnimationFrame(() => this.loop());
  }
}

window.interactiveLab = null;
document.addEventListener('DOMContentLoaded', () => {
  window.interactiveLab = new InteractiveLab('live-sandbox-canvas');
});
