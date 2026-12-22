(function () {
  'use strict';
  const media = window.StoryMedia;
  const $ = s => document.querySelector(s);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let motionContext;
  let completed = false;
  function photo(p, caption = '', eager = false) {
    return `<figure class="memory-photo"><div class="photo-mask"><img src="${escape(p.src)}" alt="${escape(p.alt)}" style="object-position:${escape(p.position)}" loading="${eager ? 'eager' : 'lazy'}" fetchpriority="${eager ? 'high' : 'auto'}" decoding="async" width="${p.width || 900}" height="${p.height || 1600}"></div>${caption ? `<figcaption>${escape(caption)}</figcaption>` : ''}</figure>`;
  }
  function flower() {
    const petals = (count, offset, color, vein) => Array.from({length: count}, (_, i) =>
      `<g transform="rotate(${offset + i * 360 / count} 80 77)"><path d="M77 59 Q60 36 78 5 Q96 29 84 59Z" fill="${color}"/><path d="M80 51 Q74 30 78 13" fill="none" stroke="${vein}" stroke-width="1.3"/></g>`).join('');
    const seeds = Array.from({length: 95}, (_, i) => {
      const radius = 2 * Math.sqrt(i);
      const angle = i * 2.4;
      return `<circle cx="${(80 + radius * Math.cos(angle)).toFixed(1)}" cy="${(77 + radius * Math.sin(angle)).toFixed(1)}" r="1.15" fill="${i % 3 ? '#af7632' : '#dfa24a'}"/>`;
    }).join('');
    return `<svg class="sunflower" viewBox="0 0 160 212" aria-hidden="true"><path d="M80 86 Q68 152 85 211" fill="none" stroke="#59683e" stroke-width="4"/><path d="M77 175 Q38 170 27 135 Q62 131 77 175 M76 153 Q109 146 128 119 Q88 117 76 153" fill="#76814b"/><path d="M31 139 L76 174 M123 122 L77 152" stroke="#a9a665" fill="none"/>${petals(18, 9, '#d49327', '#a46925')}${petals(16, 0, '#ffce54', '#e7a333')}<circle cx="80" cy="77" r="23" fill="#55321e"/>${seeds}</svg>`;
  }
  function sparks() { return `<div class="sparks" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i class="spark" style="left:${8+(i*31)%85}%;top:${12+(i*17)%72}%"></i>`).join('')}</div>`; }
  function introStars() {
    const holder = $('.intro-stars');
    if (!holder || holder.childElementCount) return;
    let seed = 1701;
    const random = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    holder.innerHTML = Array.from({length:54},()=>`<i class="intro-star" style="left:${(4+random()*92).toFixed(1)}%;top:${(4+random()*70).toFixed(1)}%;--twinkle:${(1.8+random()*3).toFixed(2)}s"></i>`).join('');
  }
  function render(chapters) {
    $('#opening-photo').innerHTML = photo(media.opening, '', true);
    introStars();
    $('#declaration-photo').innerHTML = photo(media.declaration);
    $('#unlock-flash').insertAdjacentHTML('afterbegin', sparks());
    $('#chapters').innerHTML = chapters.filter(c => c.id !== '11' || media.ninaEnabled).map(c => {
      const m = media.chapters[c.id];
      const title = c.id === '06' ? 'Nossos momentos felizes' : c.title;
      const paragraphs = c.text.split(/(?<=[.!?])\s+(?!KKK)/).map(t => `<p class="chapter__text phrase">${escape(t)}</p>`).join('');
      const extra = c.id === '08' ? '<p class="chapter__text phrase">E essa dancinha: “Olha o que aprendi enquanto estava dormindo.” KKKKK, Bem!</p>' : '';
      let decor = ['night','dreams'].includes(m.effect) ? '<div class="balloon-plate" aria-hidden="true"></div>' : '';
      if (['sunflowers','memorial','dreams'].includes(m.effect)) decor += `<div class="flower-garden">${flower()}${m.effect === 'memorial' ? '' : flower()}</div>`;
      const domino = m.effect === 'domino' ? '<div class="chapter__domino" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' : '';
      const cupcake = m.effect === 'cupcake' ? '<svg class="cupcake" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 65 Q8 42 37 38 Q35 10 60 22 Q88 14 88 39 Q116 50 92 65" fill="#f9a8d4"/><path d="M28 65 L38 106 H83 L94 65Z" fill="#e9b85c"/><path d="M42 71 L47 100 M60 71 V100 M78 71 L73 100" stroke="#9e6237" stroke-width="2"/><circle cx="62" cy="19" r="6" fill="#ec4899"/></svg>' : '';
      const video = m.video ? `<figure class="memory-video"><video controls playsinline preload="none" aria-label="${escape(m.videoLabel || `Vídeo do capítulo ${c.id}`)}" ${m.poster ? `poster="${escape(m.poster)}"` : ''}><source src="${escape(m.video)}" type="video/mp4"><a href="${escape(m.video)}">Assistir ao vídeo</a></video>${m.videoCaption ? `<figcaption>${escape(m.videoCaption)}</figcaption>` : ''}</figure>` : '';
      const galleryClass = c.id === '11' ? ' memory-gallery--nina' : '';
      const galleryA11y = m.photos.length || m.video ? ` role="group" aria-label="${escape(m.galleryLabel || `Fotografias do capítulo ${c.id}`)}"` : '';
      return `<article id="chapter-${c.id}" class="chapter chapter--${c.theme} chapter--${c.align} scene-${m.effect}" data-chapter="${c.id}" data-effect="${m.effect}" aria-labelledby="title-${c.id}"><div class="chapter__wash"></div><div class="chapter__layout"><div class="chapter__content"><span class="chapter__number">Capítulo ${c.id}</span><h3 id="title-${c.id}" class="chapter__title">${escape(title)}</h3>${decor}${cupcake}${m.quote ? `<blockquote class="chapter-quote phrase">${escape(m.quote)}</blockquote>` : ''}${paragraphs}${extra}${domino}${c.date ? `<p class="chapter__date">${escape(c.date)}</p>` : ''}</div><div class="memory-gallery${galleryClass}"${galleryA11y}>${m.photos.map((p,i)=>photo(p,m.captions?.[i] || '')).join('')}${video}</div></div><footer class="book-folio"><button type="button" data-turn="1">${c.id === '12' ? 'Ler a carta' : 'Virar a página'} <span aria-hidden="true">→</span></button></footer></article>`;
    }).join('');
    $('.night-glow').innerHTML = sparks();
    $('.final-flowers').innerHTML = flower() + flower();
    const positions = [[18,14],[34,10],[66,10],[82,14],[10,32],[26,30],[42,28],[58,28],[74,30],[90,32],[20,50],[40,50],[60,50],[80,50],[30,68],[50,68],[70,68],[50,86]];
    $('.photo-heart').innerHTML = positions.map(([x,y],i)=>`<img src="${media.heart[i%media.heart.length].src}" alt="" loading="lazy" style="--x:${x}%;--y:${y}%">`).join('');
  }
  function stopMotion() {
    motionContext?.revert();
    motionContext = null;
  }
  function pageEntrance(page) {
    const g = window.gsap;
    const ink = g.timeline({paused:true, defaults:{ease:'power2.out'}});
    const lines = page.querySelectorAll('.chapter__number, .chapter__title, .chapter__content .phrase, .chapter__date');
    if (lines.length) {
      ink.from(lines, {opacity:.12, y:14, stagger:.075, duration:.52}, 0);
      const art = page.querySelector('.chapter__wash');
      ink.from(art, {opacity:.3, y:-9, duration:.72}, 0);
      const photo = page.querySelector('.memory-photo');
      if (photo) ink.from(photo, {opacity:.28, y:16, rotation:-1.8, duration:.62}, .16);
    } else if (page.id === 'story-start') {
      ink.from(page.querySelector('.opening-photo'), {opacity:.08, rotation:-9, y:24, duration:.85}, 0);
      ink.from(page.querySelectorAll('p, h2, .book-open'), {opacity:.1, y:14, stagger:.1, duration:.55}, .15);
    } else {
      ink.from(page.querySelector('.night-glow'), {scale:1.05, opacity:.42, duration:.9}, 0);
    }
    return ink;
  }
  function motion(page = $('#story-start'), entered = false) {
    stopMotion();
    if (!window.gsap || !window.ScrollTrigger || reduced()) return;
    const g = window.gsap;
    g.registerPlugin(window.ScrollTrigger);
    motionContext = g.context(() => {
      if (!entered) pageEntrance(page).play();
      const sky = page.querySelector('.intro-sky__far, .night-glow');
      if (sky) g.to(sky, {y:22, ease:'none', scrollTrigger:{trigger:page, start:'top top', end:'bottom top', scrub:true}});
      const memories = page.querySelectorAll('.memory-photo, .memory-video, .ending-copy > p, .ending-question');
      memories.forEach((item, index) => {
        if (item.getBoundingClientRect().top < innerHeight * .94) return;
        g.from(item, {opacity:.18, y:24, rotation: item.matches('figure') && !page.matches('.scene-memorial') ? (index % 2 ? 1.8 : -1.8) : 0,
          duration:.78, ease:'power2.out', clearProps:'opacity,transform', scrollTrigger:{trigger:item,start:'top 96%',once:true}});
      });
    }, page);
    window.ScrollTrigger.refresh();
  }
  function finale() {
    if(completed) return;
    completed = true;
    const final = $('#final-reveal');
    final.hidden = false;
    $('#forever-button').disabled = true;
    $('#forever-button').textContent = 'Sempre nós, Bem ♡';
    final.setAttribute('tabindex','-1');
    final.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
    final.focus({preventScroll:true});
    if(!window.gsap || reduced()) return;
    const g=window.gsap;
    g.timeline().to('#ending-question',{opacity:.45,duration:.5})
      .fromTo('.final-night',{opacity:.45,y:12},{opacity:1,y:0,duration:1.2})
      .fromTo('.final-flowers .sunflower',{opacity:0,y:25},{opacity:1,y:0,stagger:.15,duration:1},'-=.4')
      .fromTo('.photo-heart img',{opacity:0,scale:.4,y:25},{opacity:1,scale:1,y:0,stagger:.06,duration:.7,ease:'power2.out'},'-=.5')
      .fromTo('.final-date, .final-signature',{opacity:0,y:12},{opacity:1,y:0,stagger:.4,duration:.8});
  }
  async function playAudio(audio, src) {
    if(!src) return;
    if (!audio.hasAttribute('src')) audio.src = src;
    try {
      audio.volume = .55;
      await audio.play();
    } catch {
      // O controle continua disponível quando o navegador exige um toque no player.
      audio.dispatchEvent(new Event('pause'));
    }
  }
  function audio(audio,button,src) {
    if(!src) return;
    audio.loop=true; button.hidden=false;
    const sync = () => {
      const label = audio.paused ? 'Tocar Te Vivo' : 'Pausar Te Vivo';
      button.textContent = audio.paused ? '▷ Te Vivo' : 'Ⅱ Te Vivo';
      button.setAttribute('aria-label', label + ', de Luan Santana');
      button.setAttribute('aria-pressed', String(!audio.paused));
      button.title = label;
    };
    sync();
    button.addEventListener('click',()=>audio.paused?playAudio(audio,src):audio.pause());
    audio.addEventListener('play',sync); audio.addEventListener('pause',sync);
    audio.addEventListener('error',()=>{button.textContent='Áudio indisponível';button.disabled=true;});
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{if(reduced()) motionContext?.revert();});
  window.StoryV3={render,motion,stopMotion,pageEntrance,finale,audio,playAudio};
}());
