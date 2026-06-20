/**
 * Incense smoke — Scene 2
 * Uses uploaded incense burner + smoke overlay assets
 */
(function () {
  'use strict';

  const scene = document.getElementById('smoke-scene');
  if (!scene) return;

  let animating = false;
  let smokeTween = null;
  let driftTween = null;
  let incenseTween = null;

  function getElements() {
    return {
      scene: scene,
      overlay: scene.querySelector('.smoke-overlay-img'),
      incense: scene.querySelector('.incense-img')
    };
  }

  window.Smoke = {
    start: function () {
      if (animating) return;
      animating = true;

      const els = getElements();
      if (!els.overlay || !els.incense) return;

      gsap.set(els.scene, { opacity: 0 });
      gsap.set(els.incense, { y: 30, opacity: 0 });
      gsap.set(els.overlay, { y: '8%', scale: 1.02, opacity: 0 });

      gsap.to(els.scene, { opacity: 1, duration: 2, ease: 'power2.out' });
      gsap.to(els.incense, { y: 0, opacity: 1, duration: 2.4, ease: 'power2.out', delay: 0.2 });

      smokeTween = gsap.to(els.overlay, {
        opacity: 0.2,
        duration: 2.5,
        ease: 'power2.out',
        delay: 0.4
      });

      driftTween = gsap.fromTo(els.overlay,
        { y: '4%', scale: 1 },
        {
          y: '-2%',
          scale: 1.02,
          duration: 12,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true
        }
      );

      incenseTween = gsap.to(els.incense, {
        y: -4,
        duration: 4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 2
      });
    },
    stop: function () {
      animating = false;
      if (smokeTween) smokeTween.kill();
      if (driftTween) driftTween.kill();
      if (incenseTween) incenseTween.kill();
    }
  };
})();
