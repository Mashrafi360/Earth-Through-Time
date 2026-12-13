import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const results = { 6: [], 7: [] }
  for (const edition of [6, 7, 7, 6, 7, 6, 6, 7, 6, 7, 7, 6]) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
    await p.goto('http://localhost:' + (edition === 6 ? 4196 : 4188), {
      waitUntil: 'networkidle',
    })
    const sample = await p.evaluate(async () => {
      await document.fonts.ready
      const start = performance.now()
      const marker = await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('No political canvas')),
          10000,
        )
        const obs = new MutationObserver(() => {
          if (!document.querySelector('.political')) return
          obs.disconnect()
          clearTimeout(timer)
          resolve(Math.round(performance.now() - start))
        })
        obs.observe(document.body, { childList: true, subtree: true })
        document.querySelector('.switchMap').click()
      })
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      )
      const frames = Math.round(performance.now() - start)
      const [file] = performance
        .getEntriesByType('resource')
        .filter((x) => x.name.includes('/maps/modern-'))
      return { marker, frames, fetchMs: Math.round(file.responseEnd - start) }
    })
    assert.ok(sample.frames >= sample.marker)
    results[edition].push(sample.frames)
    console.log(edition, JSON.stringify(sample))
    await p.close()
  }
  for (const [edition, arr] of Object.entries(results)) {
    arr.sort((a, b) => a - b)
    console.log(edition, 'median ms', (arr[2] + arr[3]) / 2)
  }
} finally {
  await b.close()
}
