// Section-by-section screenshots for the E-Leaders client pages.
// Usage: node shoot.js <baseUrl> <route> <outDir> [labelsCsv]
const { chromium } = require('playwright');
const fs = require('fs');

const BASE   = process.argv[2];
const ROUTE  = process.argv[3];
const OUTDIR = process.argv[4];
const LABELS = (process.argv[5] || '').split(',').map(s => s.trim()).filter(Boolean);

function slug(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')   // strip accents
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 42) || 'section';
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let y = 0;
      const step = 400;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        y += step;
        if (y >= document.body.scrollHeight + 1000) { clearInterval(timer); resolve(); }
      }, 120);
    });
  });
  await page.evaluate(() => window.scrollTo(0, 0));
}

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });

  console.log('→', BASE + ROUTE);
  await page.goto(BASE + ROUTE, { waitUntil: 'networkidle', timeout: 90000 });

  // Force every scroll-reveal (AOS) element to its final visible state, and stop smooth-scroll.
  await page.addStyleTag({ content: `
    [data-aos]{opacity:1!important;transform:none!important;transition:none!important;}
    html,body{scroll-behavior:auto!important;}
  `});

  await autoScroll(page);                 // trigger lazy images
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2500);        // settle images/fonts

  const sections = await page.$$('section');
  let i = 0;
  for (const sec of sections) {
    const box = await sec.boundingBox();
    if (!box || box.height < 90) continue;     // skip tiny/hidden wrappers
    i++;
    let name = LABELS[i - 1];
    if (!name) {
      name = await sec.evaluate(el => {
        const h = el.querySelector('h1,h2,h3');
        return (h && h.innerText.trim()) || (el.className || '').split(' ')[0] || '';
      });
      name = slug(name);
    }
    const file = `${OUTDIR}/${String(i).padStart(2, '0')}-${name}.png`;
    await sec.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    try { await sec.screenshot({ path: file }); console.log('  saved', file); }
    catch (e) { console.log('  skip', name, e.message); }
  }

  // Whole-page reference shot
  await page.screenshot({ path: `${OUTDIR}/00-full-page.png`, fullPage: true });
  console.log('  saved', `${OUTDIR}/00-full-page.png`);

  await browser.close();
  console.log('DONE:', i, 'sections');
})().catch(e => { console.error('ERROR', e); process.exit(1); });
