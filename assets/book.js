(function () {
  'use strict';

  function bindReader() {
    const story = document.querySelector('#story');
    const pages = [...story.querySelectorAll('#story-start, .chapter, #story-ending')];
    const section = story.querySelector('#book-section');
    const bookmark = story.querySelector('#book-home');
    const ticks = story.querySelector('.ticks');
    ticks.innerHTML = pages.map(() => '<i></i>').join('');
    const leaf = story.querySelector('.book-leaf');
    const previous = story.querySelector('#book-prev');
    const next = story.querySelector('#book-next');
    const position = story.querySelector('#book-position');
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    const shade = story.querySelector('.book-shade');
    let activeTurn;
    let gesture;
    let galleryMotion;
    pages.forEach((page, index) => {
      page.hidden = index !== current;
      page.tabIndex = -1;
    });

    function updateControls() {
      previous.disabled = current === 0;
      next.disabled = current === pages.length - 1;
      bookmark.disabled = current === 0;
      section.textContent = current === 0 ? 'para Viviane' : current === pages.length - 1 ? 'A carta' : pages[current].querySelector('h3').textContent;
      [...ticks.children].forEach((tick, i) => tick.classList.toggle('read', i <= current));
      position.textContent = current === 0 ? 'Capa' : current === pages.length - 1 ? 'Carta' : pages[current].dataset.chapter + ' / ' + String(pages.length - 2);
      // Só antecipa a primeira foto da próxima folha, enquanto a leitora está nesta.
      const nextPhoto = pages[current + 1]?.querySelector('.memory-photo img');
      if (nextPhoto) nextPhoto.loading = 'eager';
    }

    function revealGallery() {
      galleryMotion?.revert();
      const gallery = pages[current].querySelector('.album-extra');
      if (!gallery || !window.gsap || !window.ScrollTrigger || motionPreference.matches) return;
      galleryMotion = gsap.context(() => {
        for (const item of gallery.querySelectorAll('figure')) {
          gsap.from(item, { opacity: .3, y: 18, duration: .65, clearProps:'opacity,transform',
            scrollTrigger: { trigger: item, start: 'top 96%', once: true } });
        }
      }, gallery);
    }

    function beginTurn(target) {
      if (activeTurn || target === current || !pages[target]) return null;
      const from = pages[current];
      const to = pages[target];
      const forward = target > current;
      const sheet = forward ? from : to;
      const under = forward ? to : from;
      const scrollBefore = window.scrollY;
      let timeline;
      let motion;
      let settleTween;
      from.querySelectorAll('video').forEach(video => video.pause());

      function finish(commit) {
        settleTween?.kill();
        motion?.revert();
        sheet.classList.remove('folding');
        under.classList.remove('beneath');
        leaf.hidden = shade.hidden = true;
        from.hidden = commit;
        to.hidden = !commit;
        to.classList.remove('arriving');
        if (commit) current = target;
        if (current === 0) window.StoryV3.resetFinale();
        window.scrollTo({ top: commit ? 0 : scrollBefore, behavior: 'instant' });
        updateControls();
        pages[current].focus({ preventScroll: true });
        if (commit) revealGallery();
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
            duration: Math.max(.16, .84 * distance), ease: 'power2.inOut',
            onComplete: () => finish(commit)
          });
        }
      };
      activeTurn = turn;
      if (!window.gsap || motionPreference.matches) return turn;
      // As folhas permanecem no DOM para que recuar o dedo preserve a cena.
      const rect = from.getBoundingClientRect();
      to.classList.add('arriving');
      to.hidden = false;
      leaf.hidden = shade.hidden = false;
      motion = gsap.context(() => {
        gsap.set(from, {position:'fixed', top:rect.top, left:rect.left, width:rect.width, margin:0});
        window.scrollTo({top:0, behavior:'instant'});
        const bounds = sheet.getBoundingClientRect();
        const spread = matchMedia('(min-width:850px)').matches && sheet.id !== 'story-start' && under.id !== 'story-start' && scrollBefore < 20;
        const face = spread ? sheet.querySelector('.plate') : sheet;
        const paper = face.getBoundingClientRect();
        const turnRect = {top:paper.top, left:paper.left, width:paper.width, height:Math.min(paper.height, innerHeight - paper.top)};
        gsap.set(sheet, {zIndex:5, position:'fixed', top:bounds.top, left:bounds.left, width:bounds.width, margin:0});
        gsap.set([leaf,shade], turnRect);
        timeline = gsap.timeline({paused:true, defaults:{ease:'none',duration:1}});
        function fold(node, a, b, duration=1, start=0) {
          timeline.fromTo(node, forward ? a : b, {...(forward ? b : a), duration}, forward ? start : 1-start-duration);
        }
        const flat = {rotationY:0, transformPerspective:1700};
        const edge = {rotationY:-94, transformPerspective:1700};
        const duration = spread ? .52 : 1;
        fold(leaf, {...flat, '--fold':0}, {...edge, '--fold':1}, duration);
        fold(shade, {opacity:.8}, {opacity:0}, duration);
        if (spread) {
          // À direita sai a ilustração. À esquerda pousa o verso com a nova carta.
          gsap.set(face, {transformOrigin:'left center', backfaceVisibility:'hidden'});
          fold(face, flat, edge, duration);
          const verso = under.querySelector('.letter');
          gsap.set(verso, {transformOrigin:'right center', backfaceVisibility:'hidden'});
          fold(verso, {...flat, rotationY:94}, flat, .52, .48);
          fold(sheet.querySelector('.letter'), {opacity:1}, {opacity:0}, .06, .94);
          fold(sheet.querySelector('.book-folio, .replay-button'), {opacity:1}, {opacity:0}, .2);
          fold(sheet, {zIndex:5}, {zIndex:0}, .01, .52);
        } else {
          // A medição de transform de um nó fixo pelo GSAP pode reiniciar as
          // animações CSS dos filhos. Animar as variáveis mantém a foto no papel.
          sheet.classList.add('folding');
          under.classList.add('beneath');
          fold(sheet, {'--angle':'0deg'}, {'--angle':'-94deg'});
          fold(under, {'--scale':.965}, {'--scale':1});
        }
      }, story);
      return turn;
    }
    function turnTo(target) { beginTurn(target)?.settle(true); }
    motionPreference.addEventListener('change', () => {
      if (motionPreference.matches && activeTurn) {
        activeTurn.finish(activeTurn.commit === true);
        gesture = null;
      }
      revealGallery();
    });
    window.addEventListener('resize', () => {
      if (!activeTurn) return;
      activeTurn.finish(activeTurn.commit === true);
      gesture = null;
    });
    previous.addEventListener('click', () => turnTo(current - 1));
    next.addEventListener('click', () => turnTo(current + 1));
    bookmark.addEventListener('click', () => turnTo(0));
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
