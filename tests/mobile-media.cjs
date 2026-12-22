const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { goToPage, verifyTouchReader } = require('./book-navigation.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'test-results');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4'
};
async function fulfillProjectFile(route) {
  const pathname = decodeURIComponent(new URL(route.request().url()).pathname);
  if (pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
  const localPath = pathname === '/' ? '/index.html' : pathname.replace(/^\/nosso-dia\//, '/');
  const file = path.resolve(root, `.${localPath}`);
  if (!file.startsWith(root + path.sep)) return route.fulfill({ status: 403, body: '' });
  try {
    return route.fulfill({ status: 200, contentType: mime[path.extname(file)] || 'application/octet-stream', body: await fs.promises.readFile(file) });
  } catch {
    return route.fulfill({ status: 404, body: 'Not found' });
  }
}
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  const file = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!file.startsWith(root + path.sep)) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(file, (error, data) => {
    response.writeHead(error ? 404 : 200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    response.end(error ? 'Not found' : data);
  });
});

async function verifyAnniversary(browser) {
  const url = 'http://127.0.0.1:4176/';
  const page = await browser.newPage({timezoneId:'America/Maceio', viewport:{width:390,height:844}, reducedMotion:'reduce'});
  const audioRequests = [];
  page.on('request', req => { if (req.url().endsWith('/te-vivo.mp3')) audioRequests.push(req.url()); });
  try {
    await page.clock.setFixedTime(new Date('2026-12-24T23:59:59.999-03:00'));
    await page.goto(url);
    assert.equal(await page.evaluate(() => AppConfig.preview), '');
    assert.equal(await page.locator('#seconds').textContent(), '01');
    await page.click('#surprise-button');
    assert(await page.locator('#tease-state').isVisible());
    await page.clock.setFixedTime(new Date('2026-12-25T00:00:00.000-03:00'));
    await page.locator('#countdown-state').waitFor({state:'visible'});
    assert(await page.locator('#countdown').isHidden());
    assert.match(await page.locator('#countdown-title').textContent(), /chegou/);
    await page.click('#surprise-button');
    await page.fill('#key-input', '00000000');
    await page.press('#key-input', 'Enter');
    assert(await page.locator('#story').isHidden());
    assert.equal(audioRequests.length, 0);
    await page.fill('#key-input', '25122025');
    await page.press('#key-input', 'Enter');
    await page.waitForFunction(() => document.querySelector('#love-audio').currentTime > 0);
    assert(await page.locator('#story').isVisible());
    await page.clock.setFixedTime(new Date('2026-12-25T09:00:00-03:00'));
    await page.reload();
    assert(await page.locator('#countdown').isHidden());
    await page.click('#surprise-button');
    assert(await page.locator('#unlock-state').isVisible());
    console.log('Sem preview: bloqueio, virada à meia-noite de Alagoas, senha, música e abertura na manhã do dia 25 OK.');
  } finally {
    await page.close();
  }
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  await new Promise(resolve => server.listen(4176, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  let mainFrameNavigations = 0;
  page.on('framenavigated', frame => { if (frame === page.mainFrame()) mainFrameNavigations += 1; });
  page.on('pageerror', error => errors.push({ type: 'pageerror', message: error.message, stack: error.stack }));
  page.on('console', message => { if (message.type() === 'error') errors.push({ type: 'console', message: message.text(), location: message.location() }); });

  try {
    await verifyAnniversary(browser);
    await verifyTouchReader(browser, 'http://127.0.0.1:4176/index.html?preview=after');
    const lanPreview = await browser.newPage();
    await lanPreview.route('http://192.168.1.42:4177/**', fulfillProjectFile);
    await lanPreview.goto('http://192.168.1.42:4177/index.html?preview=after');
    assert.equal(await lanPreview.evaluate(() => AppConfig.preview), 'after', 'preview=after deve funcionar por IPv4 privado');
    await lanPreview.close();

    const publishedPreview = await browser.newPage();
    await publishedPreview.route('https://maurosantosif.github.io/nosso-dia/**', fulfillProjectFile);
    await publishedPreview.goto('https://maurosantosif.github.io/nosso-dia/index.html?preview=after');
    assert.equal(await publishedPreview.evaluate(() => AppConfig.preview), '', 'preview=after segue desativado no domínio publicado');
    await publishedPreview.close();

    const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    reduced.on('pageerror', error => errors.push({ type: 'reduced-motion-pageerror', message: error.message }));
    await reduced.goto('http://127.0.0.1:4176/index.html?preview=after');
    await reduced.locator('#surprise-button').click();
    await reduced.locator('#key-input').fill('25122025');
    await reduced.locator('#key-input').press('Enter');
    await reduced.waitForFunction(() => !document.querySelector('#story').hidden);
    assert.equal(await reduced.evaluate(() => getComputedStyle(document.querySelector('#chapter-11 .chapter__title')).opacity), '1');
    await goToPage(reduced, 13);
    await reduced.locator('#forever-button').click();
    assert.equal(await reduced.locator('#final-reveal').isVisible(), true, 'a revelação deve continuar visível com movimento reduzido');
    await reduced.close();

    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('http://127.0.0.1:4176/index.html?preview=before');
    await page.locator('#surprise-button').click();
    await page.locator('#tease-state').waitFor({ state: 'visible' });
    await page.waitForTimeout(1350);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'a mensagem de espera não pode estourar a largura do celular');
    const navigationCount = mainFrameNavigations;
    await page.locator('#wait-button').click();
    await page.locator('#countdown-state').waitFor({ state: 'visible' });
    await page.waitForTimeout(1350);
    assert.equal(await page.locator('.gate-state:not(.gate-state--hidden)').count(), 1);
    assert.equal(mainFrameNavigations, navigationCount, 'voltar ao contador não deve recarregar a página');

    await page.goto('http://127.0.0.1:4176/index.html?preview=after');
    await page.locator('#surprise-button').click();
    await page.locator('#unlock-state').waitFor({ state: 'visible' });
    await page.locator('#key-input').fill('00000000');
    await page.locator('#key-input').press('Enter');
    await page.waitForTimeout(250);
    assert((await page.locator('#key-error').textContent()).includes('Eita'));
    assert.equal(await page.locator('#story').isHidden(), true, 'senha incorreta não abre a história');
    await page.locator('#key-input').fill('25122025');
    await page.locator('#key-input').press('Enter');
    await page.waitForFunction(() => document.querySelector('#story')?.getClientRects().length > 0);
    assert.equal(await page.locator('.chapter').count(), 12);
    await page.waitForTimeout(1800);
    console.log('História desbloqueada; validando larguras.');

    const results = [];
    for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [930, 700], [1440, 1000]]) {
      console.log(`Validando ${width} × ${height}`);
      await page.setViewportSize({ width, height });
      await goToPage(page, 0);
      await page.evaluate(() => { window.scrollTo(0, 0); window.ScrollTrigger?.refresh(); });
      await page.waitForTimeout(150);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.equal(overflow, false, `overflow horizontal em ${width}px`);
      if (width <= 430) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const cue = await page.locator('.book-open').boundingBox();
        assert(cue && cue.y + cue.height <= height + 1, `indicador de rolagem cortado em ${width} × ${height}px: ${JSON.stringify(cue)}`);
      }
      if (width === 320) await page.screenshot({ path: path.join(output, 'mobile-opening-320.png'), animations: 'disabled' });

      const chapter07 = page.locator('#chapter-07');
      await goToPage(page, 7);
      assert.equal(await chapter07.locator('.memory-photo').count(), 1, 'a foto do casal deve permanecer no capítulo do dominó');
      await chapter07.locator('.chapter__domino').scrollIntoViewIfNeeded();
      await page.waitForTimeout(950);
      const spacing = await chapter07.evaluate(chapter => {
        const paragraphs = [...chapter.querySelectorAll('.chapter__text')];
        const tiles = [...chapter.querySelectorAll('.chapter__domino i')];
        const lastTextBottom = Math.max(...paragraphs.map(item => item.getBoundingClientRect().bottom));
        const firstTileTop = Math.min(...tiles.map(item => item.getBoundingClientRect().top));
        return { lastTextBottom, firstTileTop, gap: firstTileTop - lastTextBottom };
      });
      assert(spacing.gap >= 8, `dominó encostou no texto em ${width}px: ${JSON.stringify(spacing)}`);

      const nina = page.locator('#chapter-11');
      await goToPage(page, 11);
      assert.equal(await nina.locator('.memory-photo').count(), 9, `fotos da Nina em ${width}px`);
      assert.equal(await nina.locator('video').count(), 0, 'a homenagem à Nina deve permanecer sem o vídeo das brincadeiras do casal');
      const columns = await nina.locator('.memory-gallery').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width >= 850 ? 3 : 2, `colunas da galeria em ${width}px`);
      const playful = page.locator('#chapter-08');
      await goToPage(page, 8);
      assert.equal(await playful.locator('.chapter__title').textContent(), 'Nossas brincadeiras');
      assert.equal(await playful.locator('.memory-photo').count(), 3);
      assert.equal(await playful.locator('.memory-video video').getAttribute('aria-label'), 'Mauro e Viviane brincando de lutinha');
      assert.equal(await playful.locator('video source').getAttribute('src'), 'assets/videos/brincadeiras-casal.mp4');
      assert.equal(await playful.locator('video').getAttribute('poster'), 'assets/videos/brincadeiras-casal-poster.jpg');
      const player = await playful.locator('video').evaluate(video => ({ width: video.getBoundingClientRect().width, controls: video.controls, inline: video.playsInline, preload: video.preload }));
      assert(player.width <= width && player.controls && player.inline, `player de vídeo fora dos limites ou sem controles móveis em ${width}px`);
      if (width === 390) assert.equal(player.preload, 'none', 'o vídeo não deve iniciar o download antes de ser aberto');
      const playfulColumns = await playful.locator('.memory-gallery').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
      assert.equal(playfulColumns, 2, `grade de brincadeiras fora do esperado em ${width}px`);
      if (width <= 430) {
        const videoPoster = await page.request.get(`http://127.0.0.1:4176/${await playful.locator('video').getAttribute('poster')}`);
        assert.equal(videoPoster.status(), 200, 'a capa vertical do vídeo deve estar acessível no servidor estático');
        assert((await videoPoster.body()).length < 100_000, 'a capa deve permanecer leve para a rede móvel');
      }

      if (width === 390) {
        const imageAssets = await page.locator('#story img').evaluateAll(async images => {
          for (const image of images) image.loading = 'eager';
          await Promise.all(images.map(image => image.decode()));
          return [...new Map(images.filter(image => image.hasAttribute('width') && image.hasAttribute('height')).map(image => [image.currentSrc, { src: new URL(image.currentSrc).pathname.replace(/^\//, ''), width: image.naturalWidth, height: image.naturalHeight, reservedWidth: Number(image.getAttribute('width')), reservedHeight: Number(image.getAttribute('height')) }])).values()];
        });
        assert.equal(imageAssets.length, 23, 'todas as 14 fotos do casal e 9 da Nina devem carregar');
        assert(imageAssets.every(image => image.width > 0 && image.height > 0), 'as imagens devem carregar com dimensões válidas');
        const incorrectReservations = imageAssets.filter(image => image.width !== image.reservedWidth || image.height !== image.reservedHeight);
        assert.equal(incorrectReservations.length, 0, `as fotos devem reservar a proporção intrínseca para evitar saltos: ${JSON.stringify(incorrectReservations)}`);
        await goToPage(page, 7);
        await chapter07.locator('.memory-photo img').evaluate(element => element.decode());
        results.push({ width, chapter07Layout: await chapter07.evaluate(chapter => Object.fromEntries(['.chapter__content', '.memory-gallery', '.memory-photo', '.memory-photo img'].map(selector => {
          const element = chapter.querySelector(selector);
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return [selector, { top: rect.top, bottom: rect.bottom, height: rect.height, complete: element.complete, naturalWidth: element.naturalWidth, opacity: style.opacity, clipPath: style.clipPath }];
        }))) });
        await chapter07.locator('.memory-photo').scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);
        const photoState = await chapter07.locator('.memory-photo').evaluate(element => ({ opacity: Number(getComputedStyle(element).opacity), clipPath: getComputedStyle(element).clipPath }));
        assert(photoState.opacity >= 0.95 && !photoState.clipPath.includes('100%'), `foto do casal não permaneceu visível: ${JSON.stringify(photoState)}`);
        await chapter07.screenshot({ path: path.join(output, 'mobile-chapter-07-390.png'), animations: 'disabled', timeout: 12000 });
        await nina.evaluate(chapter => {
          const images = [...chapter.querySelectorAll('.memory-photo img')];
          images.forEach(image => { image.loading = 'eager'; });
          return Promise.all(images.map(image => image.decode()));
        });
        await goToPage(page, 8);
        await playful.locator('video').scrollIntoViewIfNeeded();
        const videoMetadata = await playful.locator('video').evaluate(video => new Promise(resolve => {
          const timeout = setTimeout(() => resolve({ loaded: false, reason: 'timeout' }), 8000);
          video.addEventListener('loadedmetadata', () => { clearTimeout(timeout); resolve({ loaded: true, width: video.videoWidth, height: video.videoHeight }); }, { once: true });
          video.addEventListener('error', () => { clearTimeout(timeout); resolve({ loaded: false, reason: `media-error-${video.error?.code}` }); }, { once: true });
          video.preload = 'metadata';
          video.load();
        }));
        assert(videoMetadata.loaded && videoMetadata.width > 0 && videoMetadata.height > 0, `vídeo não carregou metadados: ${JSON.stringify(videoMetadata)}`);
        await playful.screenshot({ path: path.join(output, 'mobile-chapter-08-390.png'), animations: 'disabled', timeout: 12000 });
        await goToPage(page, 11);
        await nina.locator('.memory-photo').first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(900);
        await nina.screenshot({ path: path.join(output, 'mobile-chapter-11-390.png'), animations: 'disabled', timeout: 12000 });
        results.push({ width, imageAssets });
      }
      results.push({ width, height, horizontalOverflow: false, dominoGap: Math.round(spacing.gap), ninaPhotos: 9, galleryColumns: columns });
    }

    fs.writeFileSync(path.join(output, 'mobile-media.json'), JSON.stringify({ lanPreview: true, publishedPreviewIgnored: true, reducedMotion: true, results, errors }, null, 2));
    assert.deepEqual(errors, [], `erros de console: ${JSON.stringify(errors)}`);
    console.log(JSON.stringify({ results, errors }, null, 2));
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  server.close();
  process.exitCode = 1;
});
