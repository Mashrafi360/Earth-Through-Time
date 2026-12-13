import { chromium } from '@playwright/test'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const port of [4193, 4190]) {
    for (const width of [1440, 390]) {
      const p = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
      })
      await p.goto('http://localhost:' + port, { waitUntil: 'networkidle' })
      const search = []
      for (const term of ['Ottoman Empire', 'Mali Empire']) {
        await p.keyboard.press('/')
        const input = p.locator('dialog input').first()
        await input.waitFor()
        const start = performance.now()
        await input.fill(term)
        await p
          .locator('dialog')
          .getByText(term, { exact: false })
          .first()
          .waitFor({ timeout: 5000 })
        search.push(Math.round(performance.now() - start))
        await p.keyboard.press('Escape')
      }
      const start = performance.now()
      await p.evaluate(() => {
        location.hash = '/discover'
      })
      await p.locator('.dsHero img').evaluate((el) => el.decode())
      console.log({
        port,
        width,
        search,
        discover: Math.round(performance.now() - start),
      })
      await p.close()
    }
  }
} finally {
  await b.close()
}
