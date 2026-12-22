const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root=path.resolve(__dirname,'..'), out=path.join(root,'test-results');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.mp4':'video/mp4'};
const { goToPage } = require('./book-navigation.cjs');
const server=http.createServer((req,res)=>{
  let url=decodeURIComponent(req.url.split('?')[0]).replace(/^\/nosso-dia\//,'/');
  if(url==='/favicon.ico'){res.writeHead(204);return res.end();}
  if(url==='/')url='/index.html'; const file=path.resolve(root,'.'+url);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'Not found':data);});
});
(async()=>{
 fs.mkdirSync(out,{recursive:true}); await new Promise(r=>server.listen(4175,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 const errors=[],results=[]; const base='http://127.0.0.1:4175/nosso-dia/index.html';
 try{
  const contact=await browser.newPage({viewport:{width:1200,height:1600}});
  await contact.goto(base);
  const photoFiles=[...fs.readdirSync(path.join(root,'assets/fotos')).map(n=>`assets/fotos/${n}`),...fs.readdirSync(path.join(root,'assets/nina')).filter(n=>/\.(jpe?g|webp)$/i.test(n)).map(n=>`assets/nina/${n}`),'assets/videos/brincadeiras-casal-poster.jpg'];
  await contact.setContent('<body style="background:#21101e;color:white;font:16px sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:15px">'+photoFiles.map(file=>`<figure style="margin:0"><img src="http://127.0.0.1:4175/${file}" style="width:100%;height:335px;object-fit:contain"><figcaption>${file.split('/').pop()}</figcaption></figure>`).join('')+'</body>');
  await contact.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
  await contact.screenshot({path:path.join(out,'photos.jpg'),fullPage:true});await contact.close();
  for(const width of [320,375,390,430,1440]){
   console.log('Testing width',width);
   const page=await browser.newPage({viewport:{width,height:width===1440?1000:844}});
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await page.goto(base+'?preview=before');await page.waitForTimeout(1800);
   assert.equal(await page.locator('#days').textContent(),'01');
   for(let n=0;n<2;n++){await page.locator('#surprise-button').click();await page.waitForTimeout(1500);assert(await page.locator('#tease-state').isVisible());await page.locator('#wait-button').click();await page.waitForTimeout(1500);}
   assert.equal(await page.locator('.gate-state:visible').count(),1);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.goto(base+'?preview=after');await page.waitForTimeout(1800);await page.locator('#surprise-button').click();await page.waitForTimeout(1500);
   await page.locator('#key-input').fill('00000000');await page.locator('#key-input').press('Enter');assert(await page.locator('#story').isHidden());assert((await page.locator('#key-error').textContent()).includes('Eita'));
   await page.locator('#key-input').fill('25122025');await page.locator('#key-input').press('Enter');await page.waitForTimeout(6000);
   assert(await page.locator('#story').isVisible()); assert.equal(await page.locator('.chapter').count(),12);
   assert(await page.evaluate(()=>!!window.gsap && !!window.ScrollTrigger),'GSAP must load for motion tests');
   await page.screenshot({path:path.join(out,`opening-${width}.png`)});
   for(const chapter of await page.locator('.chapter').all()){
    console.log('chapter',width,await chapter.getAttribute('data-chapter'));
    await goToPage(page, Number(await chapter.getAttribute('data-chapter')));
    await chapter.scrollIntoViewIfNeeded();await page.waitForTimeout(180);
    for(const picture of await chapter.locator('.memory-photo').all()){await picture.scrollIntoViewIfNeeded();await page.waitForTimeout(120);}
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(width===390 || width===1440)await chapter.screenshot({path:path.join(out,`chapter-${await chapter.getAttribute('data-chapter')}-${width}.png`)});
   }
   await goToPage(page, 13);
   await page.locator('#forever-button').click();await page.waitForTimeout(6500);
   assert(await page.locator('#final-reveal').isVisible());
   await page.locator('#final-reveal').screenshot({path:path.join(out,`final-${width}.png`)});
   const broken=await page.locator('#story img').evaluateAll(imgs=>Promise.all(imgs.map(async i=>{await i.decode().catch(()=>{});return i.naturalWidth===0?i.src:null;})));
   assert.equal(broken.filter(Boolean).length,0);
   await page.locator('#replay-button').click();await page.waitForFunction(()=>document.querySelector('#book-position').textContent==='Capa');await page.waitForTimeout(1500);assert(await page.evaluate(()=>scrollY<100));
   results.push({width,chapters:12,images:'loaded',overflow:false,gateCycles:2,unlock:true,finale:true});await page.close();
  }
  const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await reduced.goto(base+'?preview=after');await reduced.locator('#surprise-button').click();await reduced.locator('#key-input').fill('25122025');await reduced.locator('#key-input').press('Enter');assert(await reduced.locator('#story').isVisible());await goToPage(reduced, 13);await reduced.locator('#forever-button').click();assert(await reduced.locator('#final-reveal').isVisible());results.push({reducedMotion:true});await reduced.close();
  const production=await browser.newPage();await production.route('https://maurosantosif.github.io/nosso-dia/**',async route=>{const pathname=new URL(route.request().url()).pathname.replace('/nosso-dia/','');const f=path.join(root,pathname||'index.html');await route.fulfill({path:f,contentType:mime[path.extname(f)]});});
  await production.goto('https://maurosantosif.github.io/nosso-dia/index.html?preview=after');assert.equal(await production.evaluate(()=>AppConfig.preview),'');results.push({publishedPreviewIgnored:true});await production.close();
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify({results,errors},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
