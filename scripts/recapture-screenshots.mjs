/**
 * Automated Screenshot Recapture Pipeline
 *
 * 1. Cleans old screenshot directories under public/portfolio_projects/ (preserving stitch/banner.png)
 * 2. Wakes up live deployments (including cold-starting backends)
 * 3. Authenticates into protected apps (Soloflow, Splitwiser) using demo credentials
 * 4. Captures fresh 1280x800 desktop & 390x844 mobile screenshots
 *
 * Usage:
 *   npm run screenshots:recapture
 */

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';

const ROOT = process.cwd();
const OUT_BASE = path.join(ROOT, 'public', 'portfolio_projects');

const DEMO_USER = {
  name: process.env.DEMO_USER_NAME || 'Mohit Demo',
  email: process.env.DEMO_USER_EMAIL || 'mohit.showcase.demo2026@example.com',
  password: process.env.DEMO_USER_PASSWORD || 'Showcase2026!',
};

const CLEAN_DIRS = ['soloflow', 'optikit', 'splitwiser', 'nexus', 'ekovym'];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanOldScreenshots() {
  for (const dir of CLEAN_DIRS) {
    const target = path.join(OUT_BASE, dir);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
    ensureDir(target);
  }
  console.log('[clean] Removed old screenshots for:', CLEAN_DIRS.join(', '));
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function captureViewport(page, url, outFile, { width = 1280, height = 800, settleMs = 1500 } = {}) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
  await wait(settleMs);
  await page.screenshot({ path: outFile, type: 'png' });
  console.log('[shot]', path.relative(ROOT, outFile));
}

async function captureSoloflow(browser) {
  const page = await browser.newPage();
  const base = 'https://soloflow-invoice.vercel.app';
  const dir = path.join(OUT_BASE, 'soloflow');

  try {
    await captureViewport(page, base, path.join(dir, 'desktop_latest.png'), { settleMs: 2000 });
    await captureViewport(page, base, path.join(dir, 'mobile_latest.png'), { width: 390, height: 844, settleMs: 1200 });

    // Authenticate
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await page.goto(`${base}/login`, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.type('input[type="email"], input[placeholder*="example.com"]', DEMO_USER.email);
    await page.type('input[type="password"]', DEMO_USER.password);
    await Promise.all([
      page.click('button[type="submit"], button:has-text("Sign in")').catch(() => {}),
      page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 20000 }).catch(() => {}),
    ]);
    await wait(2500);

    await page.screenshot({ path: path.join(dir, 'dashboard.png'), type: 'png' });
    console.log('[shot]', path.relative(ROOT, path.join(dir, 'dashboard.png')));

    await captureViewport(page, `${base}/dashboard/ai`, path.join(dir, 'ai-tools.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/dashboard/invoices/new`, path.join(dir, 'invoice-builder.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/dashboard/clients`, path.join(dir, 'clients.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/dashboard/projects`, path.join(dir, 'projects.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/dashboard/time-logs`, path.join(dir, 'time-logs.png'), { settleMs: 1500 });
  } finally {
    await page.close();
  }
}

async function captureOptikit(browser) {
  const page = await browser.newPage();
  const base = 'https://opti-kit-showcase.vercel.app';
  const dir = path.join(OUT_BASE, 'optikit');

  try {
    await captureViewport(page, base, path.join(dir, 'desktop_latest.png'), { settleMs: 2000 });
    await captureViewport(page, `${base}/#playground`, path.join(dir, 'playground.png'), { settleMs: 1200 });
    await captureViewport(page, `${base}/#mcp`, path.join(dir, 'mcp.png'), { settleMs: 1200 });
    await captureViewport(page, `${base}/#compare`, path.join(dir, 'compare.png'), { settleMs: 1200 });
    await captureViewport(page, `${base}/#tree-shaking`, path.join(dir, 'tree-shaking.png'), { settleMs: 1200 });
    await captureViewport(page, `${base}/#quick-start`, path.join(dir, 'docs.png'), { settleMs: 1200 });
    await captureViewport(page, base, path.join(dir, 'mobile_latest.png'), { width: 390, height: 844, settleMs: 1200 });
  } finally {
    await page.close();
  }
}

async function captureSplitwiser(browser) {
  const page = await browser.newPage();
  const base = 'https://splitwiser-expense.vercel.app';
  const dir = path.join(OUT_BASE, 'splitwiser');

  try {
    await captureViewport(page, base, path.join(dir, 'desktop_latest.png'), { settleMs: 2000 });

    // Authenticate via email/password login
    await page.goto(`${base}/#/login`, { waitUntil: 'networkidle2', timeout: 60000 });
    await wait(1000);
    const emailInput = await page.$('input[type="email"], input[placeholder*="Email"]');
    const passInput = await page.$('input[type="password"]');
    if (emailInput && passInput) {
      await emailInput.type(DEMO_USER.email);
      await passInput.type(DEMO_USER.password);
      const submitBtn = await page.$('button[type="submit"]');
      if (submitBtn) await submitBtn.click();
      await wait(3000);
    }

    await captureViewport(page, `${base}/#/dashboard`, path.join(dir, 'dashboard.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/#/groups`, path.join(dir, 'groups.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/#/friends`, path.join(dir, 'friends.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/#/profile`, path.join(dir, 'profile.png'), { settleMs: 1500 });
    await captureViewport(page, `${base}/#/dashboard`, path.join(dir, 'mobile_latest.png'), { width: 390, height: 844, settleMs: 1500 });
  } finally {
    await page.close();
  }
}

async function capturePublicPair(browser, slug, url) {
  const page = await browser.newPage();
  const dir = path.join(OUT_BASE, slug);
  try {
    await captureViewport(page, url, path.join(dir, 'desktop_latest.png'), { settleMs: 3000 });
    await captureViewport(page, url, path.join(dir, 'mobile_latest.png'), { width: 390, height: 844, settleMs: 1500 });
  } finally {
    await page.close();
  }
}

async function main() {
  cleanOldScreenshots();
  const browser = await puppeteer.launch({ headless: 'new' });

  try {
    await captureSoloflow(browser);
    await captureOptikit(browser);
    await captureSplitwiser(browser);
    await capturePublicPair(browser, 'nexus', 'https://nexus-visuals.vercel.app/');
    await capturePublicPair(browser, 'ekovym', 'https://ekovym.vercel.app/');
  } finally {
    await browser.close();
  }

  console.log('[done] All screenshots recaptured.');
}

main().catch((err) => {
  console.error('[error]', err);
  process.exit(1);
});
