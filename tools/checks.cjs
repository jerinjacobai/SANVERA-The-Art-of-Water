const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('fs')
;(async () => {
  const server = await (
      await import('vite')
    ).preview({ preview: { host: '127.0.0.1', port: 5298 } }),
    base = server.resolvedUrls.local[0].slice(0, -1)
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const results = { accessibility: {}, timings: {}, checks: [], errors: [] }
  try {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 850 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(12000)
    const go = async (path) => {
      await p.goto(base + path, { waitUntil: 'domcontentloaded' })
      await p
        .locator('main section,main .arrival,main .explorer')
        .first()
        .waitFor()
    }
    p.on('pageerror', (e) => results.errors.push(e.message))
    await p.addInitScript(() => {
      window.vitals = { cls: 0 }
      new PerformanceObserver((l) => {
        for (let e of l.getEntries())
          window.vitals.lcp = Math.round(e.startTime)
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((l) => {
        for (let e of l.getEntries())
          if (!e.hadRecentInput) window.vitals.cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    const cdp = await p.context().newCDPSession(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    for (let path of [
      '/',
      '/collections',
      '/collections?view=list',
      '/products/51-66101',
      '/studio',
      '/showroom',
      '/water-lab',
      '/materials',
      '/projects',
      '/shortlist',
      '/contact',
      '/experiences',
      '/about',
    ]) {
      await go(path)
      if (path === '/showroom')
        await p.waitForFunction(() => document.querySelector('.pin')?.style.top)
      await p.waitForTimeout(850)
      results.timings[path] = await p.evaluate(() => ({
        ...window.vitals,
        transfer: performance
          .getEntriesByType('resource')
          .reduce((s, r) => s + r.transferSize, 0),
        navigation: Math.round(
          performance.getEntriesByType('navigation')[0]
            .domContentLoadedEventEnd,
        ),
      }))
      await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
      results.accessibility[path] = await p.evaluate(async () =>
        (
          await axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          })
        ).violations.map((v) => [
          v.id,
          v.nodes.slice(0, 4).map((n) => [n.target, n.failureSummary]),
        ]),
      )
      console.log(
        path,
        results.accessibility[path].map((v) => v[0]),
      )
    }
    await go('/')
    assert.equal(
      await p
        .locator('.pool')
        .evaluate((e) => getComputedStyle(e).animationName),
      'none',
    )
    await p.keyboard.press('Tab')
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await p.waitForURL('**/collections?view=list')
    results.checks.push('Reduced motion and keyboard skip')
    await go('/showroom')
    await p.waitForFunction(() => document.querySelector('.pin')?.style.top)
    await p
      .locator('canvas')
      .evaluate((c) =>
        c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
      )
    await p.locator('.stage img').waitFor()
    results.checks.push('Context loss switches to image tour')
    await p.addInitScript(() => {
      const old = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (n, ...a) {
        return n.includes('webgl') ? null : old.call(this, n, ...a)
      }
    })
    await go('/showroom')
    await p.locator('.stage img').waitFor()
    await p.locator('.pin').click()
    await p.locator('dialog[open]').waitFor()
    results.checks.push('No WebGL and product focus')
    await p.route('**/house/51-66101-0.webp', (r) => r.abort())
    await go('/products/51-66101')
    await p.locator('img[src="/unavailable.svg"]').waitFor()
    assert.ok(await p.locator('a[href$=".pdf"]').count())
    results.checks.push('Missing image fallback and drawing link')
    await p.unrouteAll()
    await go('/studio')
    await p.getByText('Export design summary', { exact: false }).click()
    await p.getByText('Request consultation', { exact: false }).click()
    await p.locator('[name=brief]').waitFor()
    assert.match(await p.locator('[name=brief]').inputValue(), /Bathtub/)
    results.checks.push('Design export control and consultation handoff')
    await go('/collections?group=Mixers')
    await p.locator('.tile').first().click()
    await p.locator('.product select').selectOption('117-15016')
    assert.equal(await p.locator('.inspect').count(), 3)
    results.checks.push('Collection and product comparison')
    for (let path of [
      '/studio',
      '/showroom',
      '/collections',
      '/water-lab',
      '/about',
    ])
      await p.goto(base + path, { waitUntil: 'commit' })
    await p.locator('h1').waitFor()
    results.checks.push('Rapid route changes')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 200000,
      uploadThroughput: 90000,
    })
    await go('/')
    await p.locator('.arrival picture img').evaluate((e) => e.decode())
    await p.waitForTimeout(900)
    results.timings.slowHome = await p.evaluate(() => window.vitals)
    results.checks.push('Throttled home at 150 ms and 1.6 Mbps')
    await p.close()
    for (let path of [
      '/experiences/golden',
      '/experiences/monograph',
      '/experiences/motion',
      '/experiences/hydro',
      '/?exp=1',
      '/?exp=2',
      '/?exp=3',
    ]) {
      const q = await browser.newPage()
      await q.goto(base + path, { waitUntil: 'domcontentloaded' })
      await q
        .getByText('Demo archive', { exact: false })
        .waitFor({ timeout: 20000 })
      await q.waitForTimeout(600)
      assert.ok((await q.locator('body').innerText()).length > 35)
      results.checks.push('Archive mount ' + path)
      await q.close()
    }
  } finally {
    fs.writeFileSync('audit/checks.json', JSON.stringify(results, null, 2))
    await browser.close()
    server.httpServer.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
