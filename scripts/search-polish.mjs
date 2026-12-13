import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'

// Measure inside the page so automation polling doesn't count as render time.
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
try {
  for (const port of process.argv.slice(2)) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    await page.goto('http://localhost:' + port, { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      document.addEventListener('click', () => performance.mark('tap'), {
        capture: true,
        once: true,
      })
      document.addEventListener('focusin', (e) => {
        if (e.target.matches('dialog input')) performance.mark('ready')
      })
      document.addEventListener('input', () => performance.mark('typing'), true)
      const obs = new MutationObserver(() => {
        const hit = document.querySelector('.library')
        if (!hit) return
        for (const term of ['Ottoman Empire', 'Mali Empire']) {
          if (
            hit.innerText.includes(term) &&
            !performance.getEntriesByName(term).length
          ) {
            const start = performance
              .getEntriesByName('typing')
              .at(-1).startTime
            performance.measure(term, { start, end: performance.now() })
          }
        }
      })
      obs.observe(document.querySelector('dialog'), {
        childList: true,
        subtree: true,
        characterData: true,
      })
    })
    await page.getByTitle('Search places').tap()
    const field = page.locator('dialog input').first()
    for (const term of ['Ottoman Empire', 'Mali Empire']) {
      await field.fill(term)
      await page.waitForFunction(
        (q) => performance.getEntriesByName(q).length > 0,
        term,
        { timeout: 5000 },
      )
    }
    const results = await page.evaluate(() => ({
      focus: performance.measure('focus', 'tap', 'ready').duration,
      first: performance.getEntriesByName('Ottoman Empire')[0].duration,
      second: performance.getEntriesByName('Mali Empire')[0].duration,
    }))
    assert.ok(results.focus >= 0)
    console.log(JSON.stringify({ port, ...results }))
    await page.close()
  }
} finally {
  await browser.close()
}
