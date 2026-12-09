/**
 * Playful Ground - Interactive WebGL Background & Dreamy Pastel Sky Transition
 * Pastel Sky Blue, Iridescent Soap-Bubble Prism & Starlight Shimmer Shader
 */

class WebGLBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.gl = this.canvas.getContext('webgl', { alpha: true, antialias: true });
    this.mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    this.startTime = performance.now();
    this.transitionFactor = 0.0;
    this.isIntroActive = true;

    if (this.gl) {
      this.initGL();
      this.bindEvents();
      this.render();
    } else {
      this.init2DFallback();
    }
  }

  initGL() {
    const gl = this.gl;

    const vsSource = `
      attribute vec2 position;
      varying vec2 vUv;
      void main() {
        vUv = position * 0.5 + 0.5;
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    // Dreamy Pastel Sky + Iridescent Bubble Light Caustics Shader
    const fsSource = `
      precision highp float;
      uniform float time;
      uniform vec2 resolution;
      uniform vec2 mouse;
      uniform float transition;
      varying vec2 vUv;

      vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod(i, 289.0);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m; m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 a0 = x - floor(x + 0.5);
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x = a0.x * x0.x + h.x * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / resolution.xy;
        float aspect = resolution.x / resolution.y;
        vec2 p = uv - 0.5;
        p.x *= aspect;

        vec2 m = mouse - 0.5;
        m.x *= aspect;

        // 1. Reference Pastel Sky Gradient (Luminous Sky Blue)
        vec3 skyTop    = vec3(0.42, 0.77, 0.99);   // #6bc4fd
        vec3 skyMid    = vec3(0.56, 0.85, 1.00);   // #8fd9ff
        vec3 skyBottom = vec3(0.75, 0.92, 1.00);   // #bfebff

        vec3 baseSky = mix(skyBottom, skyMid, smoothstep(0.0, 0.55, uv.y));
        baseSky = mix(baseSky, skyTop, smoothstep(0.45, 1.0, uv.y));

        // 2. Soft Drifting Cloud / Dreamy Mist Glow
        float n1 = snoise(p * 1.45 + vec2(time * 0.04, -time * 0.03));
        float n2 = snoise(p * 2.60 + vec2(-time * 0.05, time * 0.04));
        float cloudMist = smoothstep(-0.1, 0.85, n1 * 0.65 + n2 * 0.35);

        vec3 cloudWhite   = vec3(1.00, 1.00, 1.00);
        vec3 pastelPink   = vec3(1.00, 0.80, 0.90); // #ffcce6
        vec3 pastelLav    = vec3(0.86, 0.81, 1.00); // #dbcfff
        vec3 pastelMint   = vec3(0.76, 0.98, 0.92); // #c2faeb
        vec3 pastelLemon  = vec3(1.00, 0.97, 0.78); // #fff7c7

        // 3. Soft Iridescent Soap-Bubble Ribbons
        float wave1 = sin(p.y * 5.0 + n1 * 2.8 + time * 0.35);
        float wave2 = cos(p.x * 4.5 - n2 * 2.4 + time * 0.28);
        float ribbon1 = smoothstep(0.28, 0.0, abs(wave1)) * 0.16;
        float ribbon2 = smoothstep(0.28, 0.0, abs(wave2)) * 0.14;

        float prismMix = sin(p.x * 2.2 + p.y * 1.6 + time * 0.3) * 0.5 + 0.5;
        vec3 prismColor = mix(pastelPink, pastelLav, prismMix);
        prismColor = mix(prismColor, pastelMint, cos(p.y * 2.5 - time * 0.25) * 0.3 + 0.3);

        // 4. Floating Translucent Ambient Bubble Orbs in Distance
        vec2 orbPos1 = vec2(-0.55 * aspect + sin(time * 0.25) * 0.12, 0.28 + cos(time * 0.2) * 0.08);
        vec2 orbPos2 = vec2( 0.52 * aspect + cos(time * 0.22) * 0.10, -0.25 + sin(time * 0.24) * 0.08);
        float orb1 = smoothstep(0.55, 0.0, length(p - orbPos1));
        float orb2 = smoothstep(0.62, 0.0, length(p - orbPos2));

        // 5. Interactive Pearl-White + Pastel Mouse Aura
        float distToMouse = length(p - m);
        float mouseGlow = smoothstep(0.55, 0.0, distToMouse);
        vec3 mouseTint = mix(cloudWhite, pastelPink, 0.25);

        // 6. Subtle Twinkling Sky Stardust (Reference tiny white sparkles)
        vec2 starGrid = uv * vec2(18.0 * aspect, 18.0);
        vec2 starId = floor(starGrid);
        vec2 starUv = fract(starGrid) - 0.5;
        float rnd = hash21(starId);
        float twinkle = 0.5 + 0.5 * sin(time * (1.8 + rnd * 2.5) + rnd * 6.28);
        float starMask = step(0.84, rnd);
        float starDot = smoothstep(0.075, 0.01, length(starUv)) * starMask * twinkle * 0.72;

        // Compose dreamy pastel sky
        vec3 finalColor = baseSky;
        finalColor = mix(finalColor, cloudWhite, cloudMist * 0.22);
        finalColor = mix(finalColor, prismColor, clamp(ribbon1 + ribbon2, 0.0, 0.28));
        finalColor = mix(finalColor, mix(pastelPink, cloudWhite, 0.5), orb1 * 0.22);
        finalColor = mix(finalColor, mix(pastelLav, pastelLemon, 0.4), orb2 * 0.20);
        finalColor = mix(finalColor, mouseTint, mouseGlow * 0.34);
        finalColor += vec3(starDot);

        // Gentle luminous intro bloom
        if (transition < 1.0) {
          float circleRadius = transition * 1.8;
          float circleDist = length(p);
          float edge = smoothstep(circleRadius, circleRadius - 0.25, circleDist);
          finalColor = mix(finalColor, mix(skyMid, cloudWhite, 0.35), (1.0 - edge) * 0.22);
        }

        gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 0.95);
      }
    `;

    const createShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    this.program = program;
    this.uniforms = {
      time: gl.getUniformLocation(program, 'time'),
      resolution: gl.getUniformLocation(program, 'resolution'),
      mouse: gl.getUniformLocation(program, 'mouse'),
      transition: gl.getUniformLocation(program, 'transition'),
    };

    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.gl) {
      this.gl.viewport(0, 0, width, height);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = e.clientX / window.innerWidth;
      this.mouse.targetY = 1.0 - e.clientY / window.innerHeight;
    });
  }

  triggerIntroTransition() {
    const start = performance.now();
    const duration = 1200;

    const step = (now) => {
      const progress = Math.min(1.0, (now - start) / duration);
      this.transitionFactor = progress;
      if (progress < 1.0) {
        requestAnimationFrame(step);
      } else {
        this.isIntroActive = false;
      }
    };
    requestAnimationFrame(step);
  }

  render() {
    const gl = this.gl;
    if (!gl || !this.program) return;

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08;

    const time = (performance.now() - this.startTime) * 0.001;

    gl.useProgram(this.program);
    gl.uniform1f(this.uniforms.time, time);
    gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.uniforms.mouse, this.mouse.x, this.mouse.y);
    gl.uniform1f(this.uniforms.transition, this.transitionFactor);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(() => this.render());
  }

  init2DFallback() {
    const ctx = this.canvas.getContext('2d');
    const draw = () => {
      const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
      grad.addColorStop(0, '#6bc4fd');
      grad.addColorStop(0.5, '#8fd9ff');
      grad.addColorStop(1, '#c2ebff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      requestAnimationFrame(draw);
    };
    draw();
  }
}

window.webGLBackground = null;
document.addEventListener('DOMContentLoaded', () => {
  window.webGLBackground = new WebGLBackground('bg-canvas');
});
