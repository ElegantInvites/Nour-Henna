/**
 * Golden confetti & floating hearts — Celebration
 */
(function () {
  'use strict';

  const confettiCanvas = document.getElementById('confetti-canvas');
  const heartsCanvas = document.getElementById('hearts-canvas');
  if (!confettiCanvas || !heartsCanvas) return;

  const confettiCtx = confettiCanvas.getContext('2d');
  const heartsCtx = heartsCanvas.getContext('2d');

  let confetti = [];
  let hearts = [];
  let animating = false;
  let rafId = null;

  const GOLD_COLORS = ['#FFD700', '#D4AF37', '#E8D48B', '#C9A227', '#F5E6A3', '#8B6914'];

  function resizeCanvas(cvs, ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = window.innerWidth * dpr;
    cvs.height = window.innerHeight * dpr;
    cvs.style.width = window.innerWidth + 'px';
    cvs.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createConfettiPiece() {
    return {
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 100,
      w: Math.random() * 8 + 4,
      h: Math.random() * 4 + 2,
      color: GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 6,
      speedY: Math.random() * 2 + 1.5,
      speedX: (Math.random() - 0.5) * 3,
      opacity: Math.random() * 0.4 + 0.6,
      wobble: Math.random() * Math.PI * 2
    };
  }

  function createHeart() {
    return {
      x: Math.random() * window.innerWidth,
      y: window.innerHeight + Math.random() * 50,
      size: Math.random() * 14 + 8,
      speedY: -(Math.random() * 1.2 + 0.5),
      speedX: (Math.random() - 0.5) * 0.8,
      opacity: Math.random() * 0.4 + 0.4,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: Math.random() * 0.03 + 0.01
    };
  }

  function drawConfetti() {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confetti.forEach(function (p) {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(p.wobble) * 0.5;
      p.rotation += p.rotationSpeed;
      p.wobble += 0.05;
      p.speedY += 0.02;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rotation * Math.PI) / 180);
      confettiCtx.globalAlpha = p.opacity;
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    });

    confetti = confetti.filter(function (p) {
      return p.y < window.innerHeight + 50;
    });
  }

  function drawHeart(ctx, x, y, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) / 1.2, x, y + size);
    ctx.bezierCurveTo(x, y + (size + topCurveHeight) / 1.2, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.closePath();
  }

  function drawHearts() {
    heartsCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    hearts.forEach(function (h) {
      h.y += h.speedY;
      h.x += h.speedX + Math.sin(h.wobble) * 0.4;
      h.wobble += h.wobbleSpeed;

      heartsCtx.save();
      heartsCtx.globalAlpha = h.opacity;
      heartsCtx.fillStyle = '#A91D45';
      drawHeart(heartsCtx, h.x, h.y, h.size);
      heartsCtx.fill();
      heartsCtx.restore();
    });

    hearts = hearts.filter(function (h) {
      return h.y > -50;
    });
  }

  function loop() {
    if (!animating) return;
    drawConfetti();
    drawHearts();

    if (confetti.length === 0 && hearts.length === 0) {
      animating = false;
      confettiCanvas.classList.remove('active');
      heartsCanvas.classList.remove('active');
      return;
    }

    rafId = requestAnimationFrame(loop);
  }

  window.Celebration = {
    launch: function () {
      resizeCanvas(confettiCanvas, confettiCtx);
      resizeCanvas(heartsCanvas, heartsCtx);

      confetti = [];
      hearts = [];

      const count = window.innerWidth < 480 ? 80 : 150;
      for (let i = 0; i < count; i++) {
        const p = createConfettiPiece();
        p.y = -Math.random() * window.innerHeight;
        confetti.push(p);
      }

      for (let i = 0; i < 25; i++) {
        hearts.push(createHeart());
      }

      confettiCanvas.classList.add('active');
      heartsCanvas.classList.add('active');

      if (!animating) {
        animating = true;
        loop();
      }

      const heartInterval = setInterval(function () {
        if (!animating) {
          clearInterval(heartInterval);
          return;
        }
        for (let i = 0; i < 3; i++) {
          hearts.push(createHeart());
        }
      }, 400);

      setTimeout(function () {
        clearInterval(heartInterval);
      }, 5000);
    }
  };

  window.addEventListener('resize', function () {
    if (animating) {
      resizeCanvas(confettiCanvas, confettiCtx);
      resizeCanvas(heartsCanvas, heartsCtx);
    }
  });
})();
