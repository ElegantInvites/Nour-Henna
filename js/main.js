/**
 * Luxury Henna Invitation — Master Timeline & Interactions
 */
(function () {
  'use strict';

  const CONFIG = {
    eventDate: new Date('2026-06-20T18:00:00'),
    eventDateText: 'الجمعة، ٢٠ يونيو ٢٠٢٦',
    eventLocation: 'الشيخ زايد',
    musicVolume: 0.35
  };

  let countdownInterval = null;
  let giftChosen = false;
  let musicStarted = false;
  let experienceStarted = false;
  let prevCountdown = { days: '00', hours: '00', minutes: '00', seconds: '00' };

  function initCalligraphyPaths() {
    const strokes = document.querySelectorAll('.calligraphy-stroke');
    const fills = document.querySelectorAll('.calligraphy-fill');

    strokes.forEach(function (stroke) {
      const len = stroke.getComputedTextLength
        ? stroke.getComputedTextLength() * 1.5
        : 800;
      stroke.style.strokeDasharray = len;
      stroke.style.strokeDashoffset = len;
      stroke.dataset.length = len;
    });

    fills.forEach(function (fill) {
      fill.style.opacity = '0';
    });
  }

  function animateCalligraphy() {
    const strokes = document.querySelectorAll('.calligraphy-stroke');
    const fills = document.querySelectorAll('.calligraphy-fill');
    const shimmerRect = document.querySelector('.shimmer-rect');
    const shimmerOverlay = document.querySelector('.shimmer-overlay');

    const tl = gsap.timeline();

    strokes.forEach(function (stroke, i) {
      const len = parseFloat(stroke.dataset.length) || 800;
      tl.to(stroke, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: 'power2.inOut'
      }, i * 0.8);
    });

    const strokeEnd = strokes.length * 0.8 + 2.2;

    fills.forEach(function (fill, i) {
      tl.to(fill, {
        opacity: 1,
        duration: 1.2,
        ease: 'power2.out'
      }, strokeEnd - 0.5 + i * 0.3);
    });

    tl.to(strokes, {
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out'
    }, strokeEnd + 0.5);

    if (shimmerRect && shimmerOverlay) {
      tl.set(shimmerOverlay, { opacity: 0.5 }, strokeEnd + 0.3);
      tl.fromTo(shimmerRect, { attr: { x: -120 } }, {
        attr: { x: 600 },
        duration: 1.8,
        ease: 'power2.inOut'
      }, strokeEnd + 0.5);
      tl.to(shimmerOverlay, { opacity: 0, duration: 0.6 }, strokeEnd + 2);
    }

    return tl;
  }

  function animateFlowers() {
    const leftFlowers = document.querySelectorAll('.floral-border--left .flower-cluster');
    const rightFlowers = document.querySelectorAll('.floral-border--right .flower-cluster');
    const topFlowers = document.querySelectorAll('.floral-border--top .flower-cluster');
    const bottomFlowers = document.querySelectorAll('.floral-border--bottom .flower-cluster');
    const vineLeft = document.querySelector('.vine--left');
    const vineRight = document.querySelector('.vine--right');

    const tl = gsap.timeline();

    leftFlowers.forEach(function (flower, i) {
      tl.fromTo(flower, {
        opacity: 0,
        scale: 0,
        rotation: -30,
        x: -60
      }, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        x: 0,
        duration: 0.8,
        ease: 'back.out(1.4)'
      }, i * 0.25);
    });

    rightFlowers.forEach(function (flower, i) {
      tl.fromTo(flower, {
        opacity: 0,
        scale: 0,
        rotation: 30,
        x: 60
      }, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        x: 0,
        duration: 0.8,
        ease: 'back.out(1.4)'
      }, i * 0.25);
    });

    if (vineLeft) {
      tl.to(vineLeft, {
        opacity: 0.6,
        height: '80%',
        duration: 2,
        ease: 'power2.out'
      }, 0.5);
    }

    if (vineRight) {
      tl.to(vineRight, {
        opacity: 0.6,
        height: '80%',
        duration: 2,
        ease: 'power2.out'
      }, 0.5);
    }

    topFlowers.forEach(function (flower, i) {
      tl.fromTo(flower, {
        opacity: 0,
        scale: 0,
        y: -40
      }, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.7,
        ease: 'back.out(1.2)'
      }, 1.5 + i * 0.2);
    });

    bottomFlowers.forEach(function (flower, i) {
      tl.fromTo(flower, {
        opacity: 0,
        scale: 0,
        y: 40
      }, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.7,
        ease: 'back.out(1.2)'
      }, 2 + i * 0.2);
    });

    return tl;
  }

  function animateHangingDecor() {
    const pieces = document.querySelectorAll('.hanging-piece');
    const tl = gsap.timeline();

    pieces.forEach(function (piece, i) {
      const isCenter = piece.classList.contains('hanging-piece--5');

      if (isCenter) {
        gsap.set(piece, { xPercent: -50 });
      }

      tl.fromTo(piece, {
        opacity: 0,
        y: -100
      }, {
        opacity: 1,
        y: 0,
        duration: 2.2,
        ease: 'power3.out',
        onComplete: function () {
          piece.classList.add('visible');

          const delay = parseFloat(piece.style.getPropertyValue('--swing-delay')) || i * 0.15;
          const swingTo = {
            rotation: 1.1,
            duration: 4.8 + (i % 3) * 0.5,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            transformOrigin: 'top center',
            delay: delay
          };

          if (isCenter) {
            gsap.to(piece, Object.assign({}, swingTo, { xPercent: -50 }));
          } else {
            gsap.to(piece, swingTo);
          }
        }
      }, i * 0.12);
    });

    return tl;
  }

  function hideStartOverlay() {
    const overlay = document.getElementById('start-invitation');
    if (!overlay) return;
    overlay.classList.add('start-overlay--hidden');
    window.setTimeout(function () {
      overlay.remove();
    }, 700);
  }

  function tryPlayMusic() {
    const audio = document.getElementById('bg-music');
    if (!audio) return Promise.resolve(false);

    audio.volume = CONFIG.musicVolume;
    return audio.play().then(function () {
      musicStarted = true;
      return true;
    }).catch(function () {
      return false;
    });
  }

  function startExperience() {
    if (experienceStarted) return;
    experienceStarted = true;
    hideStartOverlay();

    tryPlayMusic().finally(function () {
      buildMasterTimeline();
    });
  }

  function setupMusic() {
    const overlay = document.getElementById('start-invitation');
    const audio = document.getElementById('bg-music');

    if (audio) {
      audio.volume = CONFIG.musicVolume;
      audio.load();
    }

    if (overlay) {
      overlay.addEventListener('click', startExperience);
      overlay.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startExperience();
        }
      });
    }
  }

  function animateBride() {
    const container = document.querySelector('.bride-container');
    const glow = document.querySelector('.bride-glow');
    const shadow = document.querySelector('.bride-shadow');

    const tl = gsap.timeline();

    tl.fromTo(container, {
      x: '100vw'
    }, {
      x: 0,
      duration: 2.5,
      ease: 'power3.out',
      onComplete: function () {
        const photo = container.querySelector('.bride-photo');
        if (photo) photo.classList.add('floating');
      }
    });

    tl.fromTo(shadow, {
      scaleX: 0,
      opacity: 0,
      transformOrigin: 'center bottom'
    }, {
      scaleX: 1,
      opacity: 1,
      duration: 1.5,
      ease: 'power2.out'
    }, 1.5);

    tl.fromTo(glow, {
      scale: 0,
      opacity: 0
    }, {
      scale: 1,
      opacity: 1,
      duration: 1.8,
      ease: 'power2.out'
    }, 2);

    return tl;
  }

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function getTimeRemaining() {
    const now = new Date();
    const diff = CONFIG.eventDate - now;

    if (diff <= 0) {
      return { days: '00', hours: '00', minutes: '00', seconds: '00' };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds)
    };
  }

  function flipCard(unit, newValue) {
    const card = unit.querySelector('.flip-card');
    const topVal = card.querySelector('.flip-card-top .flip-value');
    const bottomVal = card.querySelector('.flip-card-bottom .flip-value');

    if (topVal.textContent === newValue) return;

    bottomVal.textContent = newValue;
    card.classList.add('flipping');

    setTimeout(function () {
      topVal.textContent = newValue;
      card.classList.remove('flipping');
    }, 600);
  }

  function updateCountdown() {
    const time = getTimeRemaining();

    ['days', 'hours', 'minutes', 'seconds'].forEach(function (unit) {
      const el = document.querySelector('.flip-unit[data-unit="' + unit + '"]');
      if (!el) return;

      if (prevCountdown[unit] !== time[unit]) {
        flipCard(el, time[unit]);
        prevCountdown[unit] = time[unit];
      }
    });
  }

  function startCountdown() {
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
  }

  function setupRoseThrowing() {
    if (window.RoseThrow) window.RoseThrow.init();
  }

  function buildMasterTimeline() {
    const master = gsap.timeline({ defaults: { ease: 'power2.out' } });

    master.add(function () {
      if (window.Particles) window.Particles.start();
    }, 0.5);

    master.add(function () {
      if (window.Smoke) window.Smoke.start();
    }, 1);

    master.add(animateFlowers(), 2);
    master.add(animateHangingDecor(), 2);

    master.add(animateBride(), 5);

    master.to('.calligraphy-section', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, 7.8);

    master.add(animateCalligraphy(), 8);

    master.to('.bride-name', {
      opacity: 1,
      scale: 1,
      duration: 1.4,
      ease: 'power3.out',
      onComplete: function () {
        document.querySelector('.bride-name').classList.add('shimmer-play');
      }
    }, 14);

    master.fromTo('.wedding-date', {
      opacity: 0,
      y: 35
    }, {
      opacity: 1,
      y: 0,
      duration: 1.3,
      ease: 'power3.out',
      onComplete: function () {
        const card = document.querySelector('.wedding-date__card');
        if (card) card.classList.add('shimmer-play');
      }
    }, 15.5);

    master.fromTo('.event-location', {
      opacity: 0,
      y: 20
    }, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out'
    }, 16.4);

    master.fromTo('.countdown', {
      opacity: 0,
      y: 25
    }, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power2.out',
      onStart: startCountdown
    }, 16.8);

    master.fromTo('.rose-section', {
      opacity: 0,
      y: 20
    }, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power2.out',
      onComplete: function () {
        if (window.RoseThrow) window.RoseThrow.refresh();
      }
    }, 18);

    return master;
  }

  function init() {
    initCalligraphyPaths();
    setupRoseThrowing();
    setupMusic();

    gsap.set('.wedding-date', { opacity: 0, y: 35 });
    gsap.set('.event-location', { opacity: 0, y: 20 });
    gsap.set('.countdown', { opacity: 0, y: 25 });
    gsap.set('.rose-section', { opacity: 0, y: 20 });
    gsap.set('.bride-name', { opacity: 0, scale: 0.85 });
    gsap.set('.calligraphy-section', { opacity: 0 });
    gsap.set('.hanging-piece', { opacity: 0, y: -100 });

    window.addEventListener('load', function () {
      initCalligraphyPaths();
      tryPlayMusic().then(function (played) {
        if (played) startExperience();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
