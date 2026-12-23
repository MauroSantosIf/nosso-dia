const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const output = path.resolve(__dirname, '../test-results');
const preview = pathToFileURL(path.resolve(__dirname, '../index.html')).href + '?preview=after';
const record = process.argv.includes('--record');

async function review(browser, width, height) {
  const viewport = {width, height};
  const saveVideo = record && width === 390;
  const page = await browser.newPage({
    viewport, reducedMotion: 'no-preference',
    recordVideo: saveVideo ? { dir: output, size: viewport } : undefined
  });
  const errors = [];
  const capture = state => page.screenshot({path: path.join(output, `album-${width}-${state}.png`)});
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', req => {
    if (req.failure().errorText.includes('FILE_NOT_FOUND')) errors.push(req.url());
  });
  page.setDefaultTimeout(9000);
  try {
    await page.goto(preview);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    await capture('entrada');
    await page.click('#surprise-button');
    await page.waitForTimeout(1400);
    await page.fill('#key-input','11111111');
    await page.press('#key-input','Enter');
    assert.equal(await page.getAttribute('#key-input','aria-invalid'),'true');
    await page.waitForTimeout(650);
    await capture('erro');
    await page.fill('#key-input','25122025');
    assert.equal(await page.getAttribute('#key-input','aria-invalid'), null);
    assert.equal(await page.textContent('#key-error'), '');
    await page.press('#key-input','Enter');
    await page.waitForSelector('.cover');
    await page.waitForTimeout(1500);
    await capture('capa');
    if (!saveVideo) {
      await page.click('#music-toggle');
      assert(await page.evaluate(() => document.querySelector('audio').paused));
      await page.click('#music-toggle');
    }

    for (let i = 1; i <= 13; i++) {
      if (i === 2) {
        await page.waitForFunction(() => getComputedStyle(document.querySelector('#chapter-01 .memory-gallery')).opacity === '1');
      }
      await page.click(i === 1 ? '.book-open' : '#book-next');
      if (i === 2) {
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.book-leaf')).getPropertyValue('--fold')) > .16);
        assert.equal(await page.locator('#chapter-01 .memory-gallery').evaluate(e => getComputedStyle(e).opacity), '1', 'A virada deve preservar a fotografia até a folha sair');
        assert(await page.locator('#chapter-02 .bluebirds').evaluate(e => e.getAnimations().some(a => a.playState === 'paused')), 'A chegada dos pássaros aguarda a virada');
        await capture('virada');
      }
      const id = i === 13 ? 'story-ending' : 'chapter-' + String(i).padStart(2, '0');
      await page.waitForFunction(id => document.activeElement.id === id, id);
      assert.equal(await page.locator('.arriving').count(), 0);
      const panel = page.locator('#' + id + ' .plate');
      const initial = await panel.evaluate(el => {
        const img = getComputedStyle(el).backgroundImage;
        return {img, animations: el.getAnimations({subtree:true}).map(a => a.animationName)};
      });
      assert(initial.img.includes('/album/'), 'Ilustração ausente em ' + id);
      const check = {1:'light', 2:'carry', 3:'wisp', 4:'fall', 5:'hang', 6:'develop', 8:'illuminate', 9:'flap', 10:'pick', 11:'illuminate', 12:'release', 13:'fly-in'};
      if (check[i]) assert(initial.animations.includes(check[i]), 'Efeito ausente em ' + id);
      if (i === 2 || i === 12) {
        await page.waitForTimeout(1100);
        await capture('movimento-' + i);
      }
      await page.waitForTimeout(saveVideo ? 3200 : [2,6,10,11,12,13].includes(i) ? 2600 : 1300);
      assert(await panel.evaluate(el => el.getAnimations({subtree:true}).every(a => a.playState !== 'paused')));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await capture(i);
    }
    assert(await page.evaluate(() => !document.querySelector('audio').paused));
    await page.click('#forever-button');
    await page.waitForTimeout(4800);
    assert(await page.isVisible('.love-lock'));
    await capture('fim');
    await page.click('#replay-button');
    await page.waitForFunction(() => document.activeElement.id === 'story-start');
    assert(await page.isHidden('#final-reveal'));
    assert(await page.isEnabled('#forever-button'));
    assert.deepEqual(errors, []);
    console.log('OK', width, height, 'acesso, virada, 12 cenas, carta, música e replay');
  } finally {
    const video = page.video();
    await page.close();
    if (video) {
      await video.saveAs(path.join(output,'album.webm'));
      await video.delete();
    }
  }
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH});
  try {
    await Promise.all([review(browser, 390, 844), review(browser, 1440, 1000)]);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
