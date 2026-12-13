import { chromium } from '@playwright/test';

const BASE = 'https://aura-ui-jet.vercel.app';
const size = { width: 1280, height: 720 };

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: size,
  colorScheme: 'dark',
  recordVideo: { dir: 'videos', size },
});
const page = await context.newPage();
const wait = (ms = 2500) => page.waitForTimeout(ms);
const open = async (path) => {
  await page.goto(BASE + path, { waitUntil: 'load' });
  await wait();
};
const scroll = async () => {
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 150);
    await wait(250);
  }
  await wait();
};

await open('/en');
await scroll();

await open('/en/shipments');
await page.getByPlaceholder('Search shipments').last()
  .pressSequentially('AUR-2489', { delay: 150 });
await wait();
await page.getByText('Delayed', { exact: true }).first().click();
await wait();

await open('/en/warehouses');
await open('/en/analytics');

await open('/en');
await page.getByText('العربية', { exact: true }).first().click();
await wait(4000);
await scroll();

await context.close(); // saves the video
await browser.close();
