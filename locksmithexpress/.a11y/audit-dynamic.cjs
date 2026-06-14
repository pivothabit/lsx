/**
 * Dynamic-state accessibility audit.
 *
 * Loads the home page in headless Chromium and runs axe-core in two scenarios:
 *  1. Banner visible (default fresh-visit state — no consent stored)
 *  2. Preferences modal open
 *
 * Only the CMP UI is exercised here; static-page coverage lives in pa11y-ci.
 */
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE = process.env.AUDIT_BASE || 'http://localhost:8088';
const AXE_SRC = fs.readFileSync(
  require.resolve('axe-core/axe.min.js'),
  'utf8'
);

async function runAxe(page) {
  await page.evaluate(AXE_SRC);
  return page.evaluate(async () =>
    window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
    })
  );
}

function summarize(label, results) {
  const v = results.violations || [];
  const i = results.incomplete || [];
  console.log(`\n=== ${label} ===`);
  console.log(`violations: ${v.length}  |  incomplete (review): ${i.length}`);
  for (const r of v) {
    console.log(`  ✗ ${r.id} [${r.impact}] — ${r.help}`);
    for (const node of (r.nodes || []).slice(0, 3)) {
      console.log(`      target: ${node.target.join(', ')}`);
      console.log(`      html  : ${(node.html || '').slice(0, 160)}`);
    }
  }
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  try {
    const page = await browser.newPage();

    // Scenario 1: banner visible (clear any prior consent)
    await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.removeItem('lsx_consent_v1'));
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 300));
    const visible = await page.evaluate(() => {
      const b = document.getElementById('cmp-banner');
      return b && !b.hidden;
    });
    console.log('Scenario 1 — banner visible?', visible);
    const r1 = await runAxe(page);
    summarize('Scenario 1: CMP banner shown', r1);

    // Scenario 2: open preferences modal
    await page.evaluate(() => window.openConsentPreferences && window.openConsentPreferences());
    await new Promise(r => setTimeout(r, 300));
    const modalOpen = await page.evaluate(() => {
      const m = document.getElementById('cmp-modal');
      return m && !m.hidden;
    });
    console.log('\nScenario 2 — modal open?', modalOpen);
    const r2 = await runAxe(page);
    summarize('Scenario 2: Preferences modal open', r2);

    // Scenario 3: open a dropdown nav menu (simulate keyboard activation)
    await page.evaluate(() => {
      const m = document.getElementById('cmp-modal');
      if (m && !m.hidden) m.hidden = true;  // close modal so it doesn't overlap
      const btn = document.querySelector('.dropdown-toggle');
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 200));
    const ddOpen = await page.evaluate(() =>
      document.querySelector('.dropdown-toggle[aria-expanded="true"]') !== null
    );
    console.log('\nScenario 3 — dropdown open?', ddOpen);
    const r3 = await runAxe(page);
    summarize('Scenario 3: Dropdown menu open', r3);

    // Save raw JSON for later inspection
    fs.writeFileSync(
      path.join(__dirname, 'axe-dynamic.json'),
      JSON.stringify({ banner: r1, modal: r2, dropdown: r3 }, null, 2)
    );
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
