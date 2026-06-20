/**
 * Luxury rose throwing — interactive guest experience
 */
(function () {
  'use strict';

  const INITIAL_COUNT = 127;
  const GOLD = ['#E8D48B', '#D4AF37', '#FFD700', '#C9A227', '#F5E6A3'];

  let flowerCount = INITIAL_COUNT;
  let flightLayer = null;
  let counterValueEl = null;
  let counterWrap = null;
  let throwBtn = null;
  let bound = false;
  let ambientTimer = null;

  function hasGsap() {
    return typeof window.gsap !== 'undefined';
  }

  function roseSvg() {
    const id = 'r' + Math.random().toString(36).slice(2, 9);
    return (
      '<svg class="flying-rose__svg" viewBox="0 0 72 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + id + 'p" cx="50%" cy="40%" r="55%">' +
            '<stop offset="0%" stop-color="#E8344A"/>' +
            '<stop offset="45%" stop-color="#C41E3A"/>' +
            '<stop offset="100%" stop-color="#8B1538"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#3D7A3A"/>' +
            '<stop offset="100%" stop-color="#2A5528"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path d="M36 42 Q34 58 36 88 Q38 58 36 42Z" fill="url(#' + id + 's)"/>' +
        '<ellipse cx="28" cy="72" rx="9" ry="4" fill="#4A8F45" transform="rotate(-25 28 72)"/>' +
        '<circle cx="36" cy="28" r="14" fill="url(#' + id + 'p)" opacity="0.92"/>' +
        '<path d="M36 14 C28 18 24 28 26 36 C22 30 18 32 20 40 C16 36 14 42 18 46 C14 50 16 56 22 54 C20 60 26 62 30 58 C28 66 36 68 42 62 C46 66 52 62 50 56 C56 58 58 50 54 46 C58 42 56 36 52 40 C54 32 50 30 46 36 C48 28 44 18 36 14Z" fill="url(#' + id + 'p)"/>' +
        '<circle cx="36" cy="30" r="5" fill="#6B0F2A" opacity="0.35"/>' +
      '</svg>'
    );
  }

  function ensureLayer() {
    if (flightLayer && flightLayer.parentNode === document.body) {
      return flightLayer;
    }

    flightLayer = document.getElementById('rose-flight-layer');
    if (!flightLayer) {
      flightLayer = document.createElement('div');
      flightLayer.id = 'rose-flight-layer';
      flightLayer.setAttribute('aria-hidden', 'true');
    }

    document.body.appendChild(flightLayer);
    return flightLayer;
  }

  function setCounterValue(value) {
    if (counterValueEl) {
      counterValueEl.textContent = String(value);
    }
  }

  function animateCounter(from, to) {
    setCounterValue(to);

    if (!hasGsap() || !counterWrap) return;

    gsap.fromTo(counterWrap, { scale: 1 }, {
      scale: 1.07,
      duration: 0.16,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1
    });

    const counterObj = { val: from };
    gsap.fromTo(counterObj, { val: from }, {
      val: to,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: function () {
        setCounterValue(Math.round(counterObj.val));
      }
    });
  }

  function spawnTrailParticle(x, y) {
    if (!hasGsap() || Math.random() > 0.5) return;

    const p = document.createElement('span');
    p.className = 'rose-trail-particle';
    p.style.background = GOLD[Math.floor(Math.random() * GOLD.length)];
    ensureLayer().appendChild(p);

    gsap.set(p, {
      left: x,
      top: y,
      xPercent: -50,
      yPercent: -50,
      scale: Math.random() * 0.5 + 0.45,
      opacity: 0.85
    });

    gsap.to(p, {
      left: x + (Math.random() - 0.5) * 22,
      top: y + Math.random() * 16 + 10,
      opacity: 0,
      scale: 0,
      duration: 0.65 + Math.random() * 0.35,
      ease: 'power2.out',
      onComplete: function () { p.remove(); }
    });
  }

  function spawnSparkle(x, y) {
    if (!hasGsap()) return;

    const s = document.createElement('span');
    s.className = 'rose-sparkle';
    ensureLayer().appendChild(s);

    const angle = Math.random() * Math.PI * 2;
    const dist = 10 + Math.random() * 14;

    gsap.set(s, {
      left: x,
      top: y,
      xPercent: -50,
      yPercent: -50,
      scale: 0,
      opacity: 0
    });

    gsap.timeline({ onComplete: function () { s.remove(); } })
      .to(s, { scale: 1, opacity: 1, duration: 0.14, ease: 'power2.out' })
      .to(s, {
        left: x + Math.cos(angle) * dist,
        top: y + Math.sin(angle) * dist,
        opacity: 0,
        scale: 0.15,
        duration: 0.48,
        ease: 'power2.in'
      }, '-=0.04');
  }

  function showSuccessMessage() {
    if (!hasGsap()) return;

    const msg = document.createElement('div');
    msg.className = 'rose-success-msg';
    msg.textContent = 'وصلت وردتك لنور ❤️';
    ensureLayer().appendChild(msg);

    gsap.set(msg, {
      left: '50%',
      top: '18%',
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
      scale: 0.88
    });

    gsap.timeline({ onComplete: function () { msg.remove(); } })
      .to(msg, { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' })
      .to({}, { duration: 2 })
      .to(msg, {
        opacity: 0,
        scale: 0.96,
        top: '16%',
        duration: 0.5,
        ease: 'power2.in'
      });
  }

  function throwRose(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (!throwBtn) {
      throwBtn = document.getElementById('throw-rose-btn');
    }
    if (!throwBtn || !hasGsap()) return;

    const rect = throwBtn.getBoundingClientRect();
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const curveX = startX + (Math.random() > 0.5 ? 1 : -1) * (55 + Math.random() * 45);
    const midY = startY - window.innerHeight * 0.45;
    const endX = startX + (Math.random() - 0.5) * 60;
    const endY = Math.max(40, startY - window.innerHeight * 0.72);
    const rotDelta = (110 + Math.random() * 40) * (Math.random() > 0.5 ? 1 : -1);

    const prev = flowerCount;
    flowerCount += 1;
    animateCounter(prev, flowerCount);

    gsap.fromTo(throwBtn, { scale: 1 }, {
      scale: 0.96,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut'
    });

    const rose = document.createElement('div');
    rose.className = 'flying-rose';
    rose.innerHTML = roseSvg();
    ensureLayer().appendChild(rose);

    gsap.set(rose, {
      left: startX,
      top: startY,
      xPercent: -50,
      yPercent: -50,
      scale: 0.5,
      rotation: -10,
      opacity: 1
    });

    gsap.to(rose, { scale: 1, duration: 0.3, ease: 'power2.out' });

    const motion = { t: 0 };
    gsap.to(motion, {
      t: 1,
      duration: 2,
      ease: 'power1.inOut',
      onUpdate: function () {
        const t = motion.t;
        const u = 1 - t;
        const x = u * u * startX + 2 * u * t * curveX + t * t * endX;
        const y = u * u * startY + 2 * u * t * midY + t * t * endY;

        gsap.set(rose, {
          left: x,
          top: y,
          rotation: -10 + t * rotDelta
        });

        spawnTrailParticle(x, y);
        if (Math.random() > 0.7) spawnSparkle(x, y);
      },
      onComplete: function () {
        showSuccessMessage();
        rose.remove();
      }
    });

    gsap.to(rose, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      delay: 1.45
    });
  }

  function spawnAmbientPetal(section) {
    if (!hasGsap() || !section) return;

    const petal = document.createElement('span');
    petal.className = 'rose-ambient-petal';
    section.appendChild(petal);

    const startX = 10 + Math.random() * 80;
    gsap.set(petal, {
      left: startX + '%',
      bottom: '-8%',
      opacity: 0,
      rotation: Math.random() * 360
    });

    gsap.timeline({ onComplete: function () { petal.remove(); } })
      .to(petal, { opacity: 0.3 + Math.random() * 0.2, duration: 0.7 })
      .to(petal, {
        bottom: '105%',
        rotation: '+=' + (70 + Math.random() * 100),
        x: (Math.random() - 0.5) * 50,
        opacity: 0,
        duration: 5 + Math.random() * 3,
        ease: 'sine.inOut'
      }, '-=0.15');
  }

  function startAmbientPetals() {
    if (ambientTimer) return;

    const section = document.querySelector('.rose-section');
    if (!section || !hasGsap()) return;

    spawnAmbientPetal(section);
    ambientTimer = window.setInterval(function () {
      if (!document.hidden) spawnAmbientPetal(section);
    }, 2800);
  }

  function bindEvents() {
    throwBtn = document.getElementById('throw-rose-btn');
    counterValueEl = document.getElementById('rose-counter-value');
    counterWrap = document.querySelector('.rose-counter');

    if (counterValueEl) {
      setCounterValue(flowerCount);
    }

    if (!throwBtn || throwBtn.dataset.roseBound === '1') return;

    throwBtn.addEventListener('click', throwRose);
    throwBtn.dataset.roseBound = '1';
    bound = true;
  }

  function init() {
    ensureLayer();
    bindEvents();
    startAmbientPetals();
  }

  function refresh() {
    bindEvents();
  }

  window.RoseThrow = {
    init: init,
    refresh: refresh,
    throwRose: throwRose
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
