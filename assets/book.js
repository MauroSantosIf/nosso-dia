(function () {
  'use strict';

  function bindReader() {
    const story = document.querySelector('#story');
    const pages = [...story.querySelectorAll('#story-start, .chapter, #story-ending')];
    const bar = story.querySelector('.story-topbar');
    const leaf = story.querySelector('.book-leaf');
    const previous = story.querySelector('#book-prev');
    const next = story.querySelector('#book-next');
    const position = story.querySelector('#book-position');
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    const shade = story.querySelector('.book-shade');
    let activeTurn;
    let gesture;
    pages.forEach((page, index) => {
      page.hidden = index !== current;
      page.tabIndex = -1;
    });

    function updateControls() {
      previous.disabled = current === 0;
      next.disabled = current === pages.length - 1;
      bar.style.setProperty('--read', current / (pages.length - 1));
      position.textContent = current === 0 ? 'Capa' : current === pages.length - 1 ? 'Carta' : pages[current].dataset.chapter + ' / ' + String(pages.length - 2);
      // Só antecipa a primeira foto da próxima folha, enquanto a leitora está nesta.
      const nextPhoto = pages[current + 1]?.querySelector('.memory-photo img');
      if (nextPhoto) nextPhoto.loading = 'eager';
    }

    function beginTurn(target) {
      if (activeTurn || target === current || !pages[target]) return null;
      const from = pages[current];
      const to = pages[target];
      const forward = target > current;
      const sheet = forward ? from : to;
      const marker = document.createComment('book-page');
      const scrollBefore = window.scrollY;
      const top = bar.getBoundingClientRect().bottom;
      const offset = forward ? from.getBoundingClientRect().top - top : 0;
      let timeline;
      let ink;
      let settleTween;
      from.querySelectorAll('video').forEach(video => video.pause());
      window.StoryV3.stopMotion();

      function finish(commit) {
        settleTween?.kill();
        timeline?.kill();
        ink?.revert();
        if (marker.parentNode) {
          marker.replaceWith(sheet);
          sheet.style.removeProperty('margin-top');
        }
        leaf.hidden = shade.hidden = true;
        leaf.removeAttribute('style');
        shade.removeAttribute('style');
        from.hidden = commit;
        to.hidden = !commit;
        if (commit) current = target;
        window.scrollTo({ top: commit ? 0 : scrollBefore, behavior: 'instant' });
        updateControls();
        pages[current].focus({ preventScroll: true });
        window.StoryV3.motion(pages[current], true);
        activeTurn = null;
      }
      const turn = {
        progress(fraction) { timeline?.progress(Math.min(1, Math.max(0, fraction))); },
        finish,
        settle(commit) {
          turn.commit = commit;
          if (!timeline || motionPreference.matches) { finish(commit); return; }
          const destination = commit ? 1 : 0;
          const distance = Math.abs(timeline.progress() - destination);
          settleTween = timeline.tweenTo(destination, {
            duration: Math.max(.16, .92 * distance), ease: 'power2.inOut',
            onComplete: () => finish(commit)
          });
        }
      };
      activeTurn = turn;
      if (!window.gsap || motionPreference.matches) return turn;
      sheet.before(marker);
      leaf.style.top = shade.style.top = top + 'px';
      leaf.append(sheet);
      sheet.style.marginTop = offset + 'px';
      to.hidden = false;
      leaf.hidden = shade.hidden = false;
      if (forward) window.scrollTo({ top: 0, behavior: 'instant' });
      ink = window.StoryV3.pageEntrance(to);

      const flat = { rotationY: 0, rotationZ: 0, '--fold': 0 };
      const edge = { rotationY: -94, rotationZ: -.8, '--fold': .95 };
      timeline = window.gsap.timeline({paused:true, defaults:{duration:1, ease:'none'}});
      timeline.fromTo(leaf, forward ? flat : edge, {
        ...(forward ? edge : flat), transformPerspective: 1900
      }, 0).fromTo(shade, {opacity: forward ? .76 : 0}, {opacity: forward ? 0 : .76}, 0)
        .fromTo(ink, {progress:0}, {progress:1, duration:.8, ease:'power1.out'}, .20);
      return turn;
    }
    function turnTo(target) { beginTurn(target)?.settle(true); }
    motionPreference.addEventListener('change', () => {
      if (motionPreference.matches && activeTurn) {
        activeTurn.finish(activeTurn.commit === true);
        gesture = null;
      }
    });
    previous.addEventListener('click', () => turnTo(current - 1));
    next.addEventListener('click', () => turnTo(current + 1));
    story.querySelector('#book-home').addEventListener('click', () => turnTo(0));
    story.querySelector('#replay-button').addEventListener('click', () => turnTo(0));
    story.addEventListener('click', event => {
      const button = event.target.closest('[data-turn]');
      if (button) turnTo(current + Number(button.dataset.turn));
    });
    const interactive = 'button, a, video, audio, input, textarea, select, [contenteditable="true"]';
    document.addEventListener('keydown', event => {
      if (story.hidden || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video, audio, input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        turnTo(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    story.addEventListener('pointerdown', event => {
      if (activeTurn || !event.isPrimary || event.pointerType !== 'touch' || event.target.closest(interactive)) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    story.addEventListener('pointermove', event => {
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.turn) {
        if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) { gesture = null; return; }
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
        gesture.step = dx < 0 ? 1 : -1;
        story.setPointerCapture(event.pointerId);
        gesture.turn = beginTurn(current + gesture.step);
        if (!gesture.turn) { gesture = null; return; }
      }
      gesture.turn.progress(-dx * gesture.step / (story.clientWidth * .8));
    });
    function release(event) {
      if (gesture?.id !== event.pointerId) return;
      if (event.type === 'lostpointercapture' && event.target !== story) return;
      const { turn, step, x } = gesture;
      gesture = null;
      const distance = (x - event.clientX) * step;
      turn?.settle(event.type === 'pointerup' && distance >= Math.min(70, story.clientWidth * .2));
    }
    story.addEventListener('pointerup', release);
    story.addEventListener('pointercancel', release);
    story.addEventListener('lostpointercapture', release);
    updateControls();
  }
  window.StoryBook = { bindReader };
}());
