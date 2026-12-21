const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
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
  '.mp4': 'video/mp4'
};
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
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

(async () => {
  fs.mkdirSync(output, { recursive: true });
  await new Promise(resolve => server.listen(4176, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

  try {
    await page.goto('http://127.0.0.1:4176/index.html?preview=after');
    await page.locator('#surprise-button').click();
    await page.locator('#key-input').fill('25122025');
    await page.locator('#key-input').press('Enter');
    await page.waitForFunction(() => document.querySelector('#story')?.getClientRects().length > 0);
    assert.equal(await page.locator('.chapter').count(), 12);

    const results = [];
    for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [930, 700], [1440, 1000]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => { window.scrollTo(0, 0); window.ScrollTrigger?.refresh(); });
      await page.waitForTimeout(150);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.equal(overflow, false, `overflow horizontal em ${width}px`);

      const chapter07 = page.locator('#chapter-07');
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
      assert.equal(await nina.locator('.memory-photo').count(), 9, `fotos da Nina em ${width}px`);
      assert.equal(await nina.locator('video source').getAttribute('src'), 'assets/nina/nina-momento.mp4');
      const columns = await nina.locator('.memory-gallery').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width >= 850 ? 3 : 2, `colunas da galeria em ${width}px`);

      if (width === 390) {
        const opening = page.locator('#chapter-07');
        await opening.screenshot({ path: path.join(output, 'mobile-chapter-07-390.png') });
        await nina.scrollIntoViewIfNeeded();
        for (const image of await nina.locator('.memory-photo img').all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate(element => element.decode());
        }
        await nina.screenshot({ path: path.join(output, 'mobile-chapter-11-390.png') });
      }
      results.push({ width, height, horizontalOverflow: false, dominoGap: Math.round(spacing.gap), ninaPhotos: 9, galleryColumns: columns });
    }

    assert.deepEqual(errors, [], `erros de console: ${errors.join('; ')}`);
    fs.writeFileSync(path.join(output, 'mobile-media.json'), JSON.stringify({ results, errors }, null, 2));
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
