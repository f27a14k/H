class SceneCanvasManager {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.animId = null;
    this.particles = new Array();
    this.currentConfig = {
      genre: window.AppConfig.story.defaultGenre,
      chapter: 1,
      title: 'เริ่มต้นเหตุการณ์',
      time: '21:30 น.',
      accent: '#e63946'
    };

    // ชุดสีพื้นหลังและเอฟเฟกต์ (ดึงสีหลักจาก AppConfig อัตโนมัติ)
    this.motifs = {
      horror: { bg1: '#09090b', bg2: '#270910', type: 'moon_fog' },
      karma: { bg1: '#14110b', bg2: '#2c1e0a', type: 'temple_lotus' },
      detective: { bg1: '#09101a', bg2: '#0f2537', type: 'radar_rain' },
      drama: { bg1: '#160c14', bg2: '#2e1026', type: 'window_shadow' },
      scifi: { bg1: '#090818', bg2: '#1a103c', type: 'cyber_grid' },
      fantasy: { bg1: '#061410', bg2: '#0c2e24', type: 'mystic_orbs' }
    };
  }

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initParticles();
    this.startLoop();
  }

  resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width || 600;
    this.canvas.height = 170;
  }

  initParticles() {
    this.particles = new Array();
    const w = this.canvas ? this.canvas.width : 600;
    for (let i = 0; i < 38; i++) {
      this.particles.push({
        x: Math.random() * w,
        y: Math.random() * 170,
        r: Math.random() * 2.5 + 0.8,
        vx: (Math.random() - 0.5) * 0.6,
        vy: Math.random() * 1.2 + 0.3,
        alpha: Math.random() * 0.6 + 0.2
      });
    }
  }

  updateScene(config) {
    this.currentConfig = Object.assign({}, this.currentConfig, config);
  }

  getPalette(genreId) {
    const genreCfg = window.AppConfig.genres[genreId] || window.AppConfig.genres.horror;
    const motifCfg = this.motifs[genreId] || this.motifs.horror;
    return {
      bg1: motifCfg.bg1,
      bg2: motifCfg.bg2,
      accent: genreCfg.color,
      motif: motifCfg.type
    };
  }

  drawMotif(palette, w, h, t) {
    const ctx = this.ctx;
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.48;

    if (palette.motif === 'moon_fog') {
      const pulse = Math.sin(t * 0.002) * 4;
      const grad = ctx.createRadialGradient(cx, cy - 10, 5, cx, cy - 10, 48 + pulse);
      grad.addColorStop(0, palette.accent);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 48 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef2f2';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy - 10, 18, 0, Math.PI * 2);
      ctx.fill();
    } else if (palette.motif === 'temple_lotus') {
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.25 / i;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 20 * i + Math.sin(t * 0.003 + i) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (palette.motif === 'radar_rain') {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      const scanX = (t * 0.08) % w;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, Math.PI * 2);
      ctx.stroke();
    } else if (palette.motif === 'cyber_grid') {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      const offset = (t * 0.03) % 25;
      for (let y = offset; y < h; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 65, 22, Math.sin(t * 0.001) * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  render(t) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const palette = this.getPalette(this.currentConfig.genre);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, palette.bg1);
    bgGrad.addColorStop(1, palette.bg2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    this.drawMotif(palette, w, h, t);

    this.particles.forEach(p => {
      if (palette.motif === 'radar_rain') {
        p.y += p.vy * 3.5;
        p.x -= 0.8;
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = p.alpha * 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + 8);
        ctx.stroke();
      } else {
        p.y -= p.vy * 0.4;
        p.x += p.vx;
        ctx.fillStyle = palette.accent;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
    });

    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, h - 38, w, 38);

    ctx.fillStyle = palette.accent;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`บทที่ ${this.currentConfig.chapter} • ${this.currentConfig.time}`, 14, h - 15);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px sans-serif';
    const titleText = this.currentConfig.title || '';
    ctx.fillText(titleText.substring(0, 42), 135, h - 15);

    this.animId = requestAnimationFrame((now) => this.render(now));
  }

  startLoop() {
    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = requestAnimationFrame((now) => this.render(now));
  }
}

window.SceneCanvas = new SceneCanvasManager();
              
