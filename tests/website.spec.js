import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../server/db.js';
import initSqlJs from 'sql.js';
import { readFile } from 'node:fs/promises';

const routes = ['/home', '/solutions', '/the-crew', '/contact-us', '/projects', '/s-projects-side-by-side', '/english-privacy-policy', '/english-terms-conditions', '/english-refund-policy', '/accessibility-statement'];

test('partnership stages and field filters update content accessibly', async ({ page }) => {
  await page.goto('/home');
  const stages = page.getByRole('group', { name: 'Partnership stages' });
  await stages.getByRole('button', { name: '02 Maintain' }).click();
  await expect(stages.getByRole('button', { name: '02 Maintain' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#process-detail')).toContainText('Restoration is a relationship.');
  await stages.getByRole('button', { name: '03 Educate' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#process-detail')).toContainText('Make stewardship shared.');
  await page.goto('/projects');
  const filters = page.getByRole('group', { name: 'Filter field gallery' });
  await filters.getByRole('button', { name: 'Community', exact: true }).click();
  await expect(page.locator('.field-card')).toHaveCount(1);
  await expect(page.locator('.field-card')).toContainText('Community Outreach & Education');
  await filters.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.field-card')).toHaveCount(3);
});

test('guided contact includes selected services in the mocked enquiry', async ({ page }) => {
  await page.goto('/contact-us');
  await page.getByRole('checkbox', { name: 'Design & Build' }).check();
  await page.getByRole('checkbox', { name: 'Monitoring & Maintenance' }).check();
  await page.getByLabel('First Name').fill('Test');
  await page.getByLabel('Last Name').fill('Visitor');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('Message', { exact: true }).fill('A site to restore.');
  const submission = page.waitForRequest(request => request.url().endsWith('/api/enquiries') && request.method() === 'POST');
  await page.getByRole('button', { name: 'Save Test Enquiry' }).click();
  const data = (await submission).postDataJSON();
  expect(data.message).toBe('Interested in: Design & Build, Monitoring & Maintenance\n\nA site to restore.');
  expect(data.interests).toBeUndefined();
  await expect(page.getByRole('status')).toContainText('No email was sent.');
  await expect(page.getByRole('checkbox', { name: 'Design & Build' })).not.toBeChecked();
});

test('hero respects reduced motion and leads to local enquiry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/home');
  await expect(page.locator('.hero-landscape')).toHaveCSS('animation-name', 'none');
  await page.locator('.studio-hero').getByRole('link', { name: 'Start a Conversation' }).click();
  await expect(page).toHaveURL('/contact-us');
});

test('footer policies render locally with complete content and working section links', async ({ page }) => {
  const pages = [
    { title: 'Privacy Policy', path: '/english-privacy-policy', lastSection: 'What to include in the Privacy Policy', text: 'the specific practices regarding minors\' data collection' },
    { title: 'Terms & Conditions', path: '/english-terms-conditions', lastSection: 'What to include in the T&C document', text: 'the website owner\'s right to suspend or cancel a member\'s account' },
    { title: 'Refund Policy', path: '/english-refund-policy', lastSection: 'What to include in the Refund Policy', text: 'under which conditions will the customer receive a refund' },
    { title: 'Accessibility Statement', path: '/accessibility-statement', lastSection: 'Requests, issues, and suggestions', text: '[Enter any additional contact details if relevant / available]' },
  ];
  const originalSiteRequests = [];
  page.on('request', request => { if (new URL(request.url()).hostname === 'www.synrgy.eco') originalSiteRequests.push(request.url()); });
  for (const policy of pages) {
    await page.goto('/home');
    await page.locator('footer').getByRole('link', { name: policy.title, exact: true }).click();
    await expect(page).toHaveURL(policy.path);
    await expect(page.getByRole('heading', { name: policy.title, level: 1 })).toBeVisible();
    await expect(page.getByRole('article')).toContainText(policy.text);
    await expect(page.locator('a[href*="www.synrgy.eco"]')).toHaveCount(0);
    await page.getByRole('navigation', { name: policy.title + ' sections' }).getByRole('link', { name: policy.lastSection, exact: true }).click();
    await expect(page.getByRole('heading', { name: policy.lastSection, exact: true })).toBeInViewport();
    await page.reload();
    await expect(page.getByRole('article')).toContainText(policy.text);
    await page.getByRole('link', { name: 'Contact Us', exact: true }).filter({ has: page.locator('svg') }).click();
    await expect(page).toHaveURL('/contact-us');
  }
  expect(originalSiteRequests).toEqual([]);
});

test('all existing routes load with usable images and no accessibility violations', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const path of routes) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect.poll(() => page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations, path + ': ' + JSON.stringify(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })))).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('principle cards support keyboard, hover, dismiss, and touch-style clicks', async ({ page }) => {
  await page.goto('/home');
  const card = page.getByRole('button', { name: 'Learn about Biophilic' });
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(card).toHaveAttribute('aria-expanded', 'false');
  await expect(card.locator('.principle-overlay')).toHaveCSS('opacity', '0');
  await page.getByRole('heading', { name: 'Grow Your Vision With Us' }).click();
  await card.hover();
  await expect(card.locator('.principle-overlay')).toHaveCSS('opacity', '1');
  await card.click();
  await expect(card).toHaveAttribute('aria-expanded', 'true');
});

test('navigation and skip link manage focus, including service anchors', async ({ page }) => {
  await page.goto('/home');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('link', { name: 'Maintain Long-term' }).click();
  await expect(page).toHaveURL(/solutions#maintain$/);
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('#maintain')).toBeInViewport();
});

test('mock contact saves an enquiry and explains that no email was sent', async ({ page }) => {
  await page.goto('/contact-us');
  await page.getByLabel('First Name').fill('Test');
  await page.getByLabel('Last Name').fill('Visitor');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('Message', { exact: true }).fill('A local test enquiry for restoration support.');
  await page.getByRole('button', { name: 'Save Test Enquiry' }).click();
  await expect(page.getByRole('status')).toHaveText('Test enquiry saved locally. No email was sent.');
  await expect(page.getByLabel('First Name')).toHaveValue('');
});

test('contact validation rejects empty, invalid, and oversized submissions', async ({ request }) => {
  for (const data of [{}, { firstName: ' ', lastName: 'Test', email: 'test@example.com', message: 'Hello' }, { firstName: 'Test', lastName: 'Visitor', email: 'not-an-email', message: 'Hello' }, { firstName: 'Test', lastName: 'Visitor', email: 'test@example.com', message: 'x'.repeat(5001) }]) {
    const response = await request.post('/api/enquiries', { data });
    expect(response.status()).toBe(400);
    expect((await response.json()).error).toBeTruthy();
  }
});

test('contact server errors preserve the message and allow retry', async ({ page }) => {
  await page.goto('/contact-us');
  await page.route('**/api/enquiries', route => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Unable to save your enquiry. Please try again.' }) }));
  await page.getByLabel('First Name').fill('Test');
  await page.getByLabel('Last Name').fill('Visitor');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('Message', { exact: true }).fill('Keep my message.');
  await page.getByRole('button', { name: 'Save Test Enquiry' }).click();
  await expect(page.getByRole('status')).toContainText('Please try again');
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('Keep my message.');
  await expect(page.getByRole('button', { name: 'Save Test Enquiry' })).toBeEnabled();
});

test('saved enquiries persist after reopening the database', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'synrgy-test-'));
  try {
    let store = await createStore(directory);
    store.add({ id: 'test-id', firstName: 'Test', lastName: 'Visitor', email: 'visitor@example.com', message: 'Persistent test', createdAt: new Date().toISOString() });
    store.close();
    store = await createStore(directory);
    store.close();
    const SQL = await initSqlJs();
    const db = new SQL.Database(await readFile(join(directory, 'enquiries.db')));
    expect(db.exec('SELECT message FROM enquiries')[0].values).toEqual([['Persistent test']]);
    db.close();
  } finally { await rm(directory, { recursive: true }); }
});

test('mobile pages fit the viewport and cards work by tap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/home', '/solutions', '/the-crew', '/contact-us', '/english-privacy-policy', '/english-terms-conditions', '/english-refund-policy', '/accessibility-statement']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  }
  await page.goto('/home');
  await page.getByRole('button', { name: 'Learn about Regenerative' }).click();
  await expect(page.getByRole('button', { name: 'Learn about Regenerative' })).toHaveAttribute('aria-expanded', 'true');
  await page.screenshot({ path: 'test-results/mobile-home.png', fullPage: true });
  await page.setViewportSize({ width: 1366, height: 1000 });
  await page.goto('/home');
  await page.screenshot({ path: 'test-results/desktop-home.png', fullPage: true });
  await page.goto('/solutions');
  await page.screenshot({ path: 'test-results/desktop-solutions.png', fullPage: true });
});
