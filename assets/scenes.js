(function () {
  'use strict';
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const ornament = (name, body = '') => `<div class="${name}" aria-hidden="true">${body}</div>`;

  function fireflies(n) {
    return ornament('fireflies', repeat(n, i => `<i class="spark" style="left:${(i * 43 + 5) % 97}%;top:${(i * i * 7 + 12 * i + 6) % 95}%;--i:${i}"></i>`));
  }

  // Cada asa tem seu próprio eixo no ombro e uma fase diferente da batida.
  function birds() {
    return ornament('bluebirds', repeat(2, () => `<svg viewBox="0 0 120 100">
      <g class="far-wing">
        <path d="M69 61Q48 23 69 5Q66 16 82 38L78 62Z" fill="#225580"/>
        <path d="M67 15Q65 33 77 44" fill="none" stroke="#70badf" stroke-width="3"/>
      </g>
      <path d="M52 64Q22 74 2 94L26 88L16 97Q42 90 65 69" fill="#163c6a"/>
      <path d="M16 89L53 66L23 84" fill="#62bfe2"/>
      <path d="M30 76Q44 51 66 46C74 21 102 29 101 50Q100 91 30 76" fill="#1d6596"/>
      <path d="M36 73Q48 86 82 75Q99 70 101 49Q92 41 80 50Q71 55 55 67" fill="#e9914b"/>
      <path d="M36 72Q64 76 92 65Q77 87 36 72" fill="#fff4ce"/>
      <path d="M72 40Q81 26 96 38Q86 34 72 45" fill="#87cdf2"/>
      <path d="M99 43L117 49L99 52Z" fill="#5b361e"/>
      <circle cx="91" cy="43" r="4" fill="#060e20"/><circle cx="92" cy="42" r="1.4" fill="white"/>
      <g class="near-wing">
        <path d="M73 60C57 26 27 38 6 6Q7 22 18 30L11 28Q15 39 26 43L17 41Q22 52 34 55L27 56Q41 70 73 60" fill="#163c73"/>
        <path d="M71 56C60 26 28 41 7 8Q26 43 47 44L20 35Q32 47 50 51L28 48Q52 65 71 56" fill="#458ac9"/>
        <path d="M72 56Q65 31 31 33Q51 43 55 52" fill="#78ceeb"/>
      </g>
    </svg>`));
  }

  function bulbs(n) {
    return ornament('garland', repeat(n, i => `<i style="--i:${i};left:${100 * i/(n - 1)}%;top:${Math.round(98*Math.sin(Math.PI*i/(n-1)))}%"></i>`));
  }

  function flowers() {
    return ornament('flowers', '<i class="rose"></i><i class="sun"></i><i class="rose"></i><i class="sun"></i>');
  }

  function petals() {
    return ornament('petals', repeat(12, i => `<i style="left:${(i*31+7)%96}%;--i:${i}"></i>`));
  }

  function lanterns(n) {
    return ornament('lanterns', repeat(n, i => `<i style="left:${(i*37+4)%93}%;--i:${i};--height:${22+(i*23)%48}%;--size:${1+(i%5)*.63}%"></i>`));
  }

  function litHeart() {
    // Os dois traços começam no centro e se encontram na ponta do coração.
    const sparks = repeat(84, i => {
      const angle = Math.PI * (i % 42) / 42;
      const x = 50 + (i < 42 ? 1 : -1) * 48 * Math.sin(angle) ** 3;
      const y = 41 - 3.15 * (13*Math.cos(angle) - 5*Math.cos(2*angle) - 2*Math.cos(3*angle) - Math.cos(4*angle));
      return `<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--i:${i%42}"></i>`;
    });
    return ornament('lit-heart', sparks + '<b></b>');
  }

  function clothesline(photos) {
    return ornament('clothesline', photos.map((p,i) =>
      `<div class="snapshot" style="--i:${i}"><img loading="lazy" src="${p.src}" alt=""></div>`
    ).join('') + bulbs(10) + (photos.length > 3 ? bulbs(10) : ''));
  }

  function domino() {
    return ornament('chapter__domino', [1,3,2,5,6].map((count,i) =>
      `<i style="--i:${i}"><span class="dots-${count}"></span><span class="dots-${6-i}"></span></i>`
    ).join(''));
  }

  function illustrate(effect, media) {
    const glints = fireflies(18);
    switch (effect) {
      case 'opening':
        return glints + lanterns(11) + bulbs(10);
      case 'album':
        return ornament('lace', `<svg viewBox="0 0 300 272">
          <path d="M150 256C132 230 -37 117 32 42Q85 -15 150 47Q215 -15 268 42C337 117 168 230 150 256Z"
            fill="#fff2d9" stroke="#fff2d9" stroke-width="15" stroke-linecap="round" stroke-dasharray="1 9"/>
          <path d="M150 239C128 218 -20 116 42 50Q88 1 150 64Q212 1 258 50C320 116 172 218 150 239Z"
            fill="none" stroke="#b9895c" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/>
        </svg>`) + ornament('keepsakes', ['09','31','10','02'].map((number, i) =>
          `<img loading="lazy" style="--i:${i}" src="${media.photo(number).src}" alt="">`
        ).join('')) + birds() + ornament('ribbon') + glints;
      case 'cupcake':
        return glints + ornament('sugar', repeat(6, i => `<i style="--i:${i}"></i>`));
      case 'kiss':
        return petals() + ornament('roses', '<i class="rose"></i><i class="rose"></i>') + glints;
      case 'night':
        return glints + bulbs(15) + ornament('ribbon');
      case 'memories':
        return ornament('booth', '<i></i><i></i>') + ornament('camera-flash');
      case 'domino':
        return glints + ornament('notes', '<i>♫</i><i>♪</i><i>♩</i>');
      case 'polaroids':
        return clothesline(media.chapters['08'].photos) + glints;
      case 'quiet':
        return petals() + birds() + glints;
      case 'sunflowers':
        return ornament('bouquet', '<i class="rose"></i><i class="sun"></i><i class="rose"></i>') + petals() + glints;
      case 'memorial':
        return clothesline(media.chapters['11'].photos.slice(0,6)) + glints;
      case 'dreams':
        return litHeart() + lanterns(20) + fireflies(42);
      default:
        return '';
    }
  }
  function terrace() {
    return petals() + fireflies(25) + birds() + bulbs(12);
  }
  window.AlbumScenes = { fireflies, flowers, illustrate, domino, terrace };
}());
