const puppeteer = require('puppeteer');

(async () => {
  const url = process.env.APP_URL || 'http://localhost:3000';
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();

  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  // If already authenticated, clear token to force login
  await page.evaluate(() => { localStorage.removeItem('token'); sessionStorage.removeItem('token'); });
  await page.reload({ waitUntil: 'networkidle2' });

  await page.screenshot({ path: 'login-desktop.png', fullPage: true });

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await page.reload({ waitUntil: 'networkidle2' });
  await page.screenshot({ path: 'login-mobile.png', fullPage: true });

  await browser.close();
  console.log('Screenshots saved: login-desktop.png, login-mobile.png');
})();
