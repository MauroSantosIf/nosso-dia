const assert = require('node:assert/strict');

async function goToPage(page, target) {
  const position = page.locator('#book-position');
  const labels = ['Capa', ...Array.from({length:12}, (_, i) => String(i + 1).padStart(2, '0') + ' / 12'), 'Carta'];
  let current = labels.indexOf(await position.textContent());
  assert(current >= 0 && labels[target]);
  while (current !== target) {
    const step = Math.sign(target - current);
    await page.locator(target === 0 ? '#book-home' : step > 0 ? '#book-next' : '#book-prev').click();
    current = target === 0 ? 0 : current + step;
    await page.waitForFunction(label => document.querySelector('#book-position').textContent === label, labels[current]);
  }
}
async function verifyTouchReader(browser, url) {
  const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true, isMobile:true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#surprise-button').click();
    await page.locator('#key-input').fill('25122025');
    await page.locator('#key-input').press('Enter');
    await page.locator('.book-open').click();
    await page.waitForFunction(() => document.activeElement.id === 'chapter-01');
    const client = await page.context().newCDPSession(page);
    const send = (type, points) => client.send('Input.dispatchTouchEvent', {type, touchPoints:points});
    async function swipe(x, y, dx, dy) {
      await send('touchStart', [{x, y}]);
      for (let i = 1; i <= 6; i++) {
        await send('touchMove', [{x:x + dx*i/6, y:y + dy*i/6}]);
      }
      await send('touchEnd', []);
    }
    await send('touchStart', [{x:290,y:425}]);
    await send('touchMove', [{x:198,y:425}]);
    await page.waitForFunction(() => {
      const leaf = document.querySelector('.book-leaf');
      return !leaf.hidden && Number(getComputedStyle(leaf).getPropertyValue('--fold')) > .12;
    });
    await send('touchMove', [{x:275,y:425}]);
    await send('touchEnd', []);
    await page.waitForFunction(() => document.querySelector('.book-leaf').hidden);
    assert.equal(await page.locator('#book-position').textContent(), '01 / 12', 'recuar o dedo devolve a mesma página');
    await swipe(295, 425, -200, 5);
    await page.waitForFunction(() => document.activeElement.id === 'chapter-02');
    await swipe(80, 425, 190, -5);
    await page.waitForFunction(() => document.activeElement.id === 'chapter-01');
    await swipe(185, 550, 4, -300);
    await page.waitForFunction(() => window.scrollY > 40);
    assert.equal(await page.locator('#book-position').textContent(), '01 / 12');
    await page.locator('#chapter-01 .book-folio button').click();
    await page.waitForFunction(() => document.activeElement.id === 'chapter-02' && scrollY === 0);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(() => document.activeElement.id === 'chapter-01');
    assert.equal(await page.locator('.chapter:visible').count(), 1);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
module.exports = { goToPage, verifyTouchReader };
