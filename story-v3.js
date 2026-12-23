(function () {
  'use strict';
  const media = window.StoryMedia;
  const scenes = window.AlbumScenes;
  const $ = selector => document.querySelector(selector);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);

  function photo(p, caption = '', eager = false) {
    return `<figure class="memory-photo">
      <div class="photo-mask"><img src="${escape(p.src)}" alt="${escape(p.alt)}"
        style="object-position:${escape(p.position)}" loading="${eager ? 'eager' : 'lazy'}"
        decoding="async" width="${p.width}" height="${p.height}"></div>
      ${caption ? `<figcaption>${escape(caption)}</figcaption>` : ''}
    </figure>`;
  }

  function video(m) {
    return `<figure class="memory-video">
      <video controls playsinline preload="none" aria-label="${escape(m.videoLabel)}" poster="${escape(m.poster)}">
        <source src="${escape(m.video)}" type="video/mp4"><a href="${escape(m.video)}">Assistir ao vídeo</a>
      </video><figcaption>${escape(m.videoCaption)}</figcaption>
    </figure>`;
  }

  function chapter(c) {
    const m = media.chapters[c.id];
    const title = c.id === '06' ? 'Nossos momentos felizes' : c.title;
    const paragraphs = c.text.split(/(?<=[.!?])\s+(?!KKK)/);
    if (c.id === '08') paragraphs.push('E essa dancinha: “Olha o que aprendi enquanto estava dormindo.” KKKKK, Bem!');
    const photos = m.photos.map((p,i) => photo(p, m.captions?.[i])).join('');
    const gallery = photos ? `<div class="memory-gallery" role="group"
      aria-label="${escape(m.galleryLabel || `Fotografias do capítulo ${c.id}`)}">${photos}${m.video ? video(m) : ''}</div>` : '';
    // Reservamos a página inteira para a galeria da Nina e para o vídeo vertical.
    const separate = m.effect === 'memorial' || m.effect === 'polaroids';
    return `<article id="chapter-${c.id}" class="chapter scene-${m.effect}" data-chapter="${c.id}"
      aria-labelledby="title-${c.id}" hidden>
      <div class="spread">
        <div class="plate">
          <span class="chapter__number">Capítulo ${c.id}</span>
          <h3 id="title-${c.id}" class="chapter__title">${escape(title)}</h3>
          ${scenes.illustrate(m.effect, media)}
          ${separate || m.effect === 'dreams' ? '' : gallery}
          ${c.date ? `<p class="chapter__date">${escape(c.date)}</p>` : ''}
        </div>
        <div class="letter chapter__content">
          ${m.quote ? `<blockquote class="chapter-quote">${escape(m.quote)}</blockquote>` : ''}
          ${paragraphs.map(t => `<p class="chapter__text">${escape(t)}</p>`).join('')}
          ${m.effect === 'domino' ? scenes.domino() : ''}
          ${m.effect === 'dreams' ? gallery : ''}
          ${separate ? '<a class="gallery-link" href="#album-' + c.id + '">Ver ' + (m.video ? 'fotos e vídeo' : 'as nove fotos') + ' ↓</a>' : ''}
          <span class="folio-number" aria-hidden="true">${c.id}</span>
        </div>
      </div>
      ${separate ? `<div class="album-extra" id="album-${c.id}">${gallery}</div>` : ''}
      <footer class="book-folio"><button type="button" data-turn="1">${c.id === '12' ? 'Ler a carta' : 'Virar a página'} <span aria-hidden="true">→</span></button></footer>
    </article>`;
  }

  function render(chapters) {
    $('#opening-photo').innerHTML = photo(media.opening, '', true);
    $('.cover').insertAdjacentHTML('afterbegin', scenes.fireflies(26));
    $('#declaration-photo').innerHTML = photo(media.declaration);
    $('.terrace').insertAdjacentHTML('beforeend', scenes.terrace());
    $('.gate__scene').insertAdjacentHTML('beforeend', scenes.fireflies(28));
    $('#unlock-flash').insertAdjacentHTML('afterbegin', scenes.fireflies(16));
    $('#chapters').innerHTML = chapters.filter(c => c.id !== '11' || media.ninaEnabled).map(chapter).join('');
    $('.final-flowers').innerHTML = scenes.flowers() + scenes.fireflies(30);
    const positions = [[18,14],[34,10],[66,10],[82,14],[10,32],[26,30],[42,28],[58,28],[74,30],[90,32],[20,50],[40,50],[60,50],[80,50],[30,68],[50,68],[70,68],[50,86]];
    const photos = media.heart;
    $('.photo-heart').innerHTML = positions.map(([x,y],i) =>
      `<img src="${photos[i%photos.length].src}" alt="" loading="lazy" style="--x:${x}%;--y:${y}%;--i:${i}">`
    ).join('');
  }

  function finale() {
    const final = $('#final-reveal');
    if (!final.hidden) return;
    final.hidden = false;
    $('#forever-button').disabled = true;
    $('#forever-button').textContent = 'Sempre nós, Bem ♡';
    final.tabIndex = -1;
    final.focus({preventScroll:true});
    final.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'start'});
  }

  function resetFinale() {
    $('#final-reveal').hidden = true;
    $('#forever-button').disabled = false;
    $('#forever-button').innerHTML = 'Sempre, amor <span aria-hidden="true">♡</span>';
  }

  async function playAudio(audio, src) {
    if (!src) return;
    if (!audio.hasAttribute('src')) audio.src = src;
    try {
      audio.volume = .55;
      await audio.play();
    } catch {
      audio.dispatchEvent(new Event('pause'));
    }
  }

  function audio(audio, button, src) {
    if (!src) return;
    audio.loop = true;
    button.hidden = false;
    const sync = () => {
      const label = audio.paused ? 'Tocar Te Vivo' : 'Pausar Te Vivo';
      button.textContent = audio.paused ? '▷ Te Vivo' : 'Ⅱ Te Vivo';
      button.setAttribute('aria-label', label + ', de Luan Santana');
      button.setAttribute('aria-pressed', String(!audio.paused));
      button.title = label;
    };
    sync();
    button.addEventListener('click', () => audio.paused ? playAudio(audio,src) : audio.pause());
    audio.addEventListener('play',sync);
    audio.addEventListener('pause',sync);
    audio.addEventListener('error', () => {button.textContent = 'Áudio indisponível'; button.disabled = true;});
  }
  window.StoryV3 = {render, finale, resetFinale, audio, playAudio};
}());
