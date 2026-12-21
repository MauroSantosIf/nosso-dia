(function () {
  'use strict';
  const media = window.StoryMedia;
  const $ = s => document.querySelector(s);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let motionContext;
  let completed = false;
  function photo(p, caption = '', eager = false) {
    return `<figure class="memory-photo"><div class="photo-mask"><img src="${escape(p.src)}" alt="${escape(p.alt)}" style="object-position:${escape(p.position)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" width="900" height="1200"></div>${caption ? `<figcaption>${escape(caption)}</figcaption>` : ''}</figure>`;
  }
  function flower() {
    return `<svg class="sunflower" viewBox="0 0 160 220" aria-hidden="true"><path d="M80 90 Q68 155 82 218" fill="none" stroke="#717347" stroke-width="3"/><path d="M77 178 Q30 171 35 140 Q74 142 77 178 M78 158 Q121 152 128 126 Q89 126 78 158" fill="#515d3d"/>${Array.from({length:12},(_,i)=>`<ellipse cx="80" cy="41" rx="11" ry="31" fill="${i%2 ? '#e9b85c':'#c98b32'}" transform="rotate(${i*30} 80 80)"/>`).join('')}<circle cx="80" cy="80" r="25" fill="#4a2e22"/><circle cx="80" cy="80" r="17" fill="#6c4427" stroke="#a9763b" stroke-dasharray="1 4" stroke-width="6"/></svg>`;
  }
  function night() {
    return `<div class="glow-festival" aria-hidden="true">${Array.from({length:5},(_,i)=>`<div class="hot-balloon" style="--i:${i}"><span class="envelope"></span><span class="basket"></span></div>`).join('')}<div class="festival-ground"></div></div>`;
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
      let decor = ['night','dreams'].includes(m.effect) ? night() + sparks() : '';
      if (['sunflowers','memorial','dreams'].includes(m.effect)) decor += `<div class="flower-garden">${flower()}${m.effect === 'memorial' ? '' : flower()}</div>`;
      if (m.effect === 'opening') decor += sparks();
      const domino = m.effect === 'domino' ? '<div class="chapter__domino" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' : '';
      const cupcake = m.effect === 'cupcake' ? '<svg class="cupcake" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 65 Q8 42 37 38 Q35 10 60 22 Q88 14 88 39 Q116 50 92 65" fill="#f9a8d4"/><path d="M28 65 L38 106 H83 L94 65Z" fill="#e9b85c"/><path d="M42 71 L47 100 M60 71 V100 M78 71 L73 100" stroke="#9e6237" stroke-width="2"/><circle cx="62" cy="19" r="6" fill="#ec4899"/></svg>' : '';
      const video = m.video ? `<figure class="memory-video"><video controls playsinline preload="none" aria-label="Vídeo de Viviane com Nina" ${m.poster ? `poster="${escape(m.poster)}"` : ''}><source src="${escape(m.video)}" type="video/mp4"><a href="${escape(m.video)}">Assistir ao vídeo</a></video>${m.videoCaption ? `<figcaption>${escape(m.videoCaption)}</figcaption>` : ''}</figure>` : '';
      const galleryClass = c.id === '11' ? ' memory-gallery--nina' : '';
      const galleryA11y = m.photos.length || m.video ? ` role="group" aria-label="${c.id === '11' ? 'Fotografias e vídeo da Nina' : `Fotografias do capítulo ${c.id}`}"` : '';
      return `<article id="chapter-${c.id}" class="chapter chapter--${c.theme} chapter--${c.align} scene-${m.effect}" data-chapter="${c.id}" data-effect="${m.effect}" aria-labelledby="title-${c.id}"><div class="chapter__wash"></div>${decor}<div class="chapter__layout"><div class="chapter__content"><span class="chapter__number">${c.id} / 12</span><h3 id="title-${c.id}" class="chapter__title">${escape(title)}</h3>${cupcake}${m.quote ? `<blockquote class="chapter-quote phrase">${escape(m.quote)}</blockquote>` : ''}${paragraphs}${extra}${domino}${c.date ? `<p class="chapter__date">${escape(c.date)}</p>` : ''}</div><div class="memory-gallery${galleryClass}"${galleryA11y}>${m.photos.map((p,i)=>photo(p,m.captions?.[i] || '')).join('')}${video}</div></div></article>`;
    }).join('');
    $('.night-glow').innerHTML = night() + sparks();
    $('.final-night').innerHTML = night();
    $('.final-flowers').innerHTML = flower() + flower();
    const positions = [[18,14],[34,10],[66,10],[82,14],[10,32],[26,30],[42,28],[58,28],[74,30],[90,32],[20,50],[40,50],[60,50],[80,50],[30,68],[50,68],[70,68],[50,86]];
    $('.photo-heart').innerHTML = positions.map(([x,y],i)=>`<img src="${media.heart[i%media.heart.length].src}" alt="" loading="lazy" style="--x:${x}%;--y:${y}%">`).join('');
  }
  function motion() {
    if (!window.gsap || !window.ScrollTrigger || reduced()) return;
    const g = window.gsap;
    g.registerPlugin(window.ScrollTrigger);
    motionContext?.revert();
    motionContext = g.context(() => {
      const intro = g.timeline();
      intro.fromTo('.opening-photo', {opacity:0, clipPath:'inset(10% 12% 10% 12%)'}, {opacity:1, clipPath:'inset(0% 0% 0% 0%)', duration:1.4, ease:'power2.out'})
        .fromTo('.story-intro > :not(.opening-photo)', {opacity:0,y:20}, {opacity:1,y:0,stagger:.25,duration:.8}, '-=.7');
      g.to('.intro-sky__far',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.story-intro',start:'top top',end:'bottom top',scrub:1}});
      g.to('.intro-sky__near',{yPercent:24,scale:1.08,ease:'none',scrollTrigger:{trigger:'.story-intro',start:'top top',end:'bottom top',scrub:1}});
      g.to('.intro-glow',{y:55,opacity:.45,ease:'none',scrollTrigger:{trigger:'.story-intro',start:'top top',end:'bottom top',scrub:1}});
      g.to('.intro-star',{opacity:.12,stagger:{each:.01,from:'random'},duration:.4,repeat:1,yoyo:true,repeatDelay:.3});
      document.querySelectorAll('.chapter').forEach(chapter => {
        const effect = chapter.dataset.effect;
        const pictures = chapter.querySelectorAll('.memory-photo');
        const quiet = ['quiet','memorial'].includes(effect);
        const tl = g.timeline({scrollTrigger:{trigger:chapter,start:'top 78%',once:true},defaults:{ease:'power2.out',duration:quiet ? 1.1 : .8}});
        tl.from(chapter.querySelector('.chapter__number'), {opacity:0,y:12});
        if (effect === 'album') tl.from(pictures,{opacity:0,x:-24,rotation:-5}, '-=.4');
        if (effect === 'night') tl.from(chapter.querySelector('.chapter__date'),{opacity:0,scale:.94,duration:1.2});
        tl.from(chapter.querySelector('.chapter__title'), {opacity:0,y:18}, '-=.35');
        chapter.querySelectorAll('.phrase').forEach(p => {
          g.from(p,{opacity:0,y:quiet ? 8 : 18,duration:.9,scrollTrigger:{trigger:p,start:'top 90%',once:true}});
        });
        if (effect === 'domino') {
          const tiles = chapter.querySelectorAll('.chapter__domino i');
          if (tiles.length) g.from(tiles,{opacity:0,y:18,rotation:-12,stagger:.12,duration:.55,ease:'back.out(1.5)',scrollTrigger:{trigger:chapter.querySelector('.chapter__domino'),start:'top 90%',once:true}});
        }
        pictures.forEach((p,i) => {
          const tilt = effect==='polaroids' ? (i%2 ? 4 : -4) : effect==='album' ? -2 : 0;
          const photoFlow = g.timeline({scrollTrigger:{trigger:p,start:'top 96%',end:'bottom 8%',scrub:quiet ? .8 : 1.1}});
          photoFlow.fromTo(p,{opacity:.08,y:38,rotation:tilt,clipPath:'inset(0% 0% 100% 0%)',scale:.96},{opacity:1,y:0,rotation:0,clipPath:'inset(0% 0% 0% 0%)',scale:1,duration:.34,ease:'power2.out'});
          photoFlow.to(p,{opacity:1,y:-9,scale:1.025,duration:.4,ease:'none'});
          photoFlow.to(p,{opacity:.12,y:-32,scale:.98,clipPath:'inset(0% 0% 100% 0%)',duration:.26,ease:'power1.in'});
          if (!quiet) g.fromTo(p.querySelector('img'),{scale:1.02},{scale:1.08,ease:'none',scrollTrigger:{trigger:p,start:'top bottom',end:'bottom top',scrub:1}});
        });
        if (!quiet) {
          g.fromTo(chapter.querySelector('.chapter__wash'),{opacity:.15},{opacity:.75,ease:'none',scrollTrigger:{trigger:chapter,start:'top bottom',end:'bottom top',scrub:1}});
          chapter.querySelectorAll('.sunflower, .sparks').forEach(layer => g.fromTo(layer,{y:12},{y:-12,ease:'none',scrollTrigger:{trigger:chapter,start:'top bottom',end:'bottom top',scrub:1}}));
        }
        chapter.querySelectorAll('.sunflower, .hot-balloon, .cupcake').forEach((item,i)=>g.from(item,{opacity:0,y:12,duration:1,delay:i*.12,scrollTrigger:{trigger:item,start:'top 95%',once:true}}));
        if (effect==='opening') g.to(chapter.querySelector('.memory-gallery'),{opacity:.3,scrollTrigger:{trigger:chapter,start:'bottom 35%',end:'bottom top',scrub:1}});
      });
      document.querySelectorAll('.ending-copy > *, .ending-question').forEach(p => g.from(p,{opacity:0,y:20,duration:1,scrollTrigger:{trigger:p,start:'top 88%',once:true}}));
      g.from('.night-glow .hot-balloon',{opacity:.15,stagger:.2,duration:1.4,scrollTrigger:{trigger:'.night-glow',start:'top 80%',once:true}});
      g.fromTo('.night-glow .glow-festival',{yPercent:9,ease:'none',scrollTrigger:{trigger:'.story-ending',start:'top bottom',end:'bottom top',scrub:1}});
    }, $('#story'));
    document.querySelectorAll('#story img').forEach(img => { if(!img.complete) img.addEventListener('load',()=>window.ScrollTrigger.refresh(),{once:true}); });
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
      .fromTo('.final-night .glow-festival',{opacity:.04},{opacity:.9,duration:1.5})
      .fromTo('.final-night .hot-balloon',{opacity:.08},{opacity:1,stagger:.22,duration:1},'-=1')
      .fromTo('.final-flowers .sunflower',{opacity:0,y:25},{opacity:1,y:0,stagger:.15,duration:1},'-=.4')
      .fromTo('.photo-heart img',{opacity:0,scale:.4,y:25},{opacity:1,scale:1,y:0,stagger:.06,duration:.7,ease:'power2.out'},'-=.5')
      .fromTo('.final-date, .final-signature',{opacity:0,y:12},{opacity:1,y:0,stagger:.4,duration:.8});
  }
  async function playAudio(audio, src) {
    if(!src) return;
    try { audio.volume=0; await audio.play(); if(window.gsap && !reduced()) window.gsap.to(audio,{volume:.5,duration:2}); else audio.volume=.5; }
    catch { $('#music-toggle').setAttribute('aria-label','Reproduzir música'); }
  }
  function audio(audio,button,src) {
    if(!src) return;
    audio.src=src; audio.loop=true; button.hidden=false;
    const sync=()=>{button.textContent=audio.paused?'♫ Te Vivo':'Ⅱ Te Vivo';button.setAttribute('aria-label',audio.paused?'Reproduzir música':'Pausar música');button.setAttribute('aria-pressed',String(!audio.paused));};
    button.addEventListener('click',()=>audio.paused?playAudio(audio,src):audio.pause());
    audio.addEventListener('play',sync); audio.addEventListener('pause',sync);
    audio.addEventListener('error',()=>{button.textContent='Áudio indisponível';button.disabled=true;});
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{if(reduced()) motionContext?.revert();});
  window.StoryV3={render,motion,finale,audio,playAudio};
}());
