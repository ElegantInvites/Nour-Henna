/**
 * Golden luxury particles — Scene 1
 * Uses uploaded particles asset as luminous sprites
 */
(function () {
  'use strict';

  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const PARTICLE_IMG = 'assets/particles.png';

  let particles = [];
  let animating = false;
  let rafId = null;
  let sprite = null;
  let spriteReady = false;

  const MAX_PARTICLES = window.innerWidth < 480 ? 28 : 48;
  const CROP_REGIONS = [
    { sx: 0.42, sy: 0.02, sw: 0.16, sh: 0.12 },
    { sx: 0.48, sy: 0.08, sw: 0.14, sh: 0.1 },
    { sx: 0.38, sy: 0.12, sw: 0.12, sh: 0.08 },
    { sx: 0.52, sy: 0.18, sw: 0.1, sh: 0.08 }
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loadSprite() {
    return new Promise(function (resolve) {
      if (spriteReady) {
        resolve();
        return;
      }
      sprite = new Image();
      sprite.onload = function () {
        spriteReady = true;
        resolve();
      };
      sprite.onerror = function () {
        spriteReady = false;
        resolve();
      };
      sprite.src = PARTICLE_IMG;
    });
  }

  function createParticle() {
    const crop = CROP_REGIONS[Math.floor(Math.random() * CROP_REGIONS.length)];
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 14 + 6,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: -(Math.random() * 0.35 + 0.08),
      opacity: Math.random() * 0.35 + 0.15,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.015 + 0.004,
      crop: crop
    };
  }

  function init() {
    particles = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push(createParticle());
    }
  }

  function drawFallbackParticle(p) {
    const alpha = p.opacity * (0.55 + 0.45 * Math.sin(p.twinkle));
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
    grad.addColorStop(0, 'rgba(255, 215, 0, ' + alpha + ')');
    grad.addColorStop(0.5, 'rgba(212, 175, 55, ' + (alpha * 0.5) + ')');
    grad.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawSpriteParticle(p) {
    const iw = sprite.naturalWidth;
    const ih = sprite.naturalHeight;
    const c = p.crop;
    const sx = c.sx * iw;
    const sy = c.sy * ih;
    const sw = c.sw * iw;
    const sh = c.sh * ih;
    const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.twinkle));

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(sprite, sx, sy, sw, sh, -p.size / 2, -p.size / 2, p.size, p.size);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalCompositeOperation = 'source-over';

    particles.forEach(function (p) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotSpeed;
      p.twinkle += p.twinkleSpeed;

      if (p.y < -20) {
        p.y = window.innerHeight + 20;
        p.x = Math.random() * window.innerWidth;
      }
      if (p.x < -20) p.x = window.innerWidth + 20;
      if (p.x > window.innerWidth + 20) p.x = -20;

      if (spriteReady && sprite) {
        drawSpriteParticle(p);
      } else {
        drawFallbackParticle(p);
      }
    });

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function loop() {
    if (!animating) return;
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.Particles = {
    start: function () {
      if (animating) return;
      resize();
      loadSprite().then(function () {
        init();
        if (!animating) {
          animating = true;
          loop();
        }
      });
    },
    stop: function () {
      animating = false;
      if (rafId) cancelAnimationFrame(rafId);
    }
  };

  window.addEventListener('resize', function () {
    if (animating) resize();
  });
})();
