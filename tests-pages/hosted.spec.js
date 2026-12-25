import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('hosted pages support navigation, deep links, assets and section links', async ({ page }) => {
  for (const route of ['home', 'solutions', 'the-crew', 'projects', 'contact-us', 'english-privacy-policy', 'english-terms-conditions', 'english-refund-policy', 'accessibility-statement']) {
    await page.goto('#/' + route);
    await expect(page.locator('h1')).toBeVisible();
    await expect.poll(() => page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
    await page.reload();
    await expect(page.locator('h1')).toBeVisible();
  }
  await page.getByRole('navigation', { name: 'Accessibility Statement sections' }).getByRole('link', { name: 'Requests, issues, and suggestions' }).click();
  await expect(page.getByRole('heading', { name: 'Requests, issues, and suggestions' })).toBeInViewport();
  await page.goto('#/home');
  await page.getByRole('link', { name: 'Maintain Long-term' }).click();
  await expect(page).toHaveURL(/#\/solutions#maintain$/);
  await expect(page.locator('#maintain')).toBeInViewport();
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('hosted mock enquiry persists in browser without API traffic', async ({ page }) => {
  const requests = [];
  page.on('request', request => { if (request.url().includes('/api/')) requests.push(request.url()); });
  await page.goto('#/contact-us');
  await expect(page.locator('.preview-notice')).toContainText('browser only');
  await page.getByLabel('First Name').fill('Test');
  await page.getByLabel('Last Name').fill('Visitor');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('Message', { exact: true }).fill('Hosted preview test.');
  await page.getByRole('button', { name: 'Save Test Enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Test enquiry saved in this browser only. No email was sent.');
  await page.reload();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('synrgy-preview-enquiries'))[0].message)).toBe('Hosted preview test.');
  expect(requests).toEqual([]);
});
