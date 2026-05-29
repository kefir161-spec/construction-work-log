import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'docs', 'screenshots');
const baseUrl = process.env.APP_URL ?? 'http://localhost:5173';

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  locale: 'ru-RU',
});
const page = await context.newPage();

// 1. Главная — журнал работ
await page.goto(baseUrl, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(outDir, '01-journal.png'), fullPage: true });

// 2. Календарь периода открыт
await page.getByRole('button', { name: /Выберите период|—/ }).first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(outDir, '02-period-picker.png'), fullPage: false });

// 3. Сводка по исполнителю (раскрыть первого)
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
const expandBtn = page.locator('button[aria-expanded]').first();
if (await expandBtn.count()) {
  await expandBtn.click();
  await page.waitForTimeout(400);
}
await page.screenshot({ path: path.join(outDir, '03-performer-detail.png'), fullPage: true });

// 4. Справочник видов работ
await page.goto(`${baseUrl}/work-types`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(outDir, '04-work-types.png'), fullPage: true });

await browser.close();
console.log('Screenshots saved to', outDir);
