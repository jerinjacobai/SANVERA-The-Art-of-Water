const { chromium } = require('playwright'),
  fs = require('fs'),
  assert = require('node:assert/strict')
;(async () => {
  const server = await (
      await import('vite')
    ).preview({ preview: { host: '127.0.0.1', port: 5294 } }),
    base = server.resolvedUrls.local[0].slice(0, -1)
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
  const log = [],
    errors = [],
    dir = 'audit/screens'
  fs.mkdirSync(dir, { recursive: true })
  try {
    for (const mobile of process.argv.includes('--mobile')
      ? [true]
      : [false, true]) {
      const p = await browser.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        isMobile: mobile,
        hasTouch: mobile,
      })
      p.setDefaultTimeout(12500)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.url())
      })
      await p.addInitScript(() => {
        window.metric = { cls: 0 }
        new PerformanceObserver((l) => {
          for (let e of l.getEntries())
            window.metric.lcp = Math.round(e.startTime)
        }).observe({ type: 'largest-contentful-paint', buffered: true })
        new PerformanceObserver((l) => {
          for (let e of l.getEntries())
            if (!e.hadRecentInput) window.metric.cls += e.value
        }).observe({ type: 'layout-shift', buffered: true })
      })
      const wait = (n) => p.waitForTimeout(n),
        loc = (s) => p.locator(s).first(),
        click = async (s) => (mobile ? loc(s).tap() : loc(s).click()),
        go = async (path) => {
          await p.goto(base + path, { waitUntil: 'domcontentloaded' })
          await loc('main section,main .arrival,main .explorer').waitFor()
          await wait(450)
        }
      const shot = async (n) => {
        await wait(450)
        await p.screenshot({
          path: dir + '/' + (mobile ? 'mobile-' : '') + n + '.jpg',
          quality: 86,
        })
        const m = await p.evaluate(() => ({
          ...window.metric,
          overflow: document.documentElement.scrollWidth - innerWidth,
          bytes: performance
            .getEntriesByType('resource')
            .reduce((a, b) => a + b.transferSize, 0),
          webgl: !!document.querySelector('.stage canvas'),
        }))
        log.push([mobile, n, m])
        console.log(n, m)
      }
      await go('/')
      await shot('arrival')
      await loc('.mast .brand').evaluate((im) => im.decode())
      assert.ok(await loc('.mast .brand').evaluate((im) => im.naturalWidth > 0 && im.getBoundingClientRect().height > 40))
      await loc('footer').evaluate((el) => el.scrollIntoView())
      await shot('footer')
      await p.evaluate(() => scrollTo(0, innerHeight * 0.55))
      await shot('approach')
      await p.evaluate(() => scrollTo(0, 0))
      await wait(300)
      await click('[aria-label="Open menu"]')
      await shot('menu')
      await p.keyboard.press('Escape')
      await click('.enter')
      await wait(1400)
      await shot('enter')
      await click('.waterButton')
      assert.equal(
        await loc('.waterButton').getAttribute('aria-pressed'),
        'false',
      )
      if (!mobile)
        for (let i = 2; i < 9; i++) {
          await loc('#chapter' + i).evaluate((e) => e.scrollIntoView())
          await shot('chapter' + i)
        }
      await go('/showroom')
      await wait(2500)
      await shot('showroom')
      await click('[aria-label="Next gallery"]')
      await wait(950)
      await click('button:text("Free exploration")')
      await p.mouse.move(210, 320)
      await p.mouse.down()
      await p.mouse.move(280, 330, { steps: 6 })
      await p.mouse.up()
      await click('[aria-label="Reset view"]')
      await wait(1100)
      await click(mobile ? '.showBottom .lineLink' : '.pin')
      await wait(950)
      await shot('focus')
      await p.keyboard.press('Escape')
      await p.keyboard.press('ArrowRight')
      await loc('h1:text("Shower chamber")').waitFor()
      await go('/studio')
      await shot('studio')
      await loc('label:has-text("Interior concept") select').selectOption('3')
      await loc('label:has-text("Fixture") select').selectOption('Shower')
      await loc('label:has-text("Catalogue finish") select').selectOption(
        'Gunmetal Grey',
      )
      await click('button:text-is("Shower")')
      await shot('configured')
      await click('button:text("Add selection")')
      await p.reload()
      await loc('.studio').waitFor()
      assert.equal(
        await loc('label:has-text("Interior concept") select').inputValue(),
        '3',
      )
      await go('/shortlist')
      assert.equal(await p.locator('.item').count(), 8)
      await loc('input[type=number]').fill('3')
      await loc('.item input:not([type=number])').fill('Suite A')
      await loc('textarea').fill('Residence')
      const [dl] = await Promise.all([
        p.waitForEvent('download'),
        click('button:text("Export summary")'),
      ])
      assert.match(fs.readFileSync(await dl.path(), 'utf8'), /Suite A/)
      await click('.item button')
      assert.equal(await p.locator('.item').count(), 7)
      await go('/contact')
      await loc('[name=name]').fill('Test')
      await loc('[name=email]').fill('test@example.org')
      await click('button:text("Prepare email")')
      assert.match(
        await loc('a[href^=mailto]').getAttribute('href'),
        /Residence/,
      )
      await go('/water-lab')
      await click('.waterButton')
      await shot('water')
      await click('.waterButton')
      await click('button:text-is("Shower")')
      await click('.waterButton')
      await shot('rain')
      if (!mobile) {
        await click('button:text("Rotate illustrative")')
        await loc('canvas').waitFor()
        await wait(1600)
        await shot('orbit')
      }
      await go('/materials')
      await shot('materials')
      await click('button:text("Gunmetal Grey")')
      await loc('input[type=range]').fill('80')
      await go('/collections')
      await shot('collections')
      await click('.explorer .lineLink')
      await loc('input[type=search]').fill('5097')
      await click('.tile')
      await shot('product')
      await click('[aria-label="Zoom in"]')
      await click('.product .action')
      await p.goBack()
      await p.goForward()
      await p.reload()
      await loc('.product').waitFor()
      await go('/projects')
      await shot('projects')
      if (mobile) {
        await p.setViewportSize({ width: 844, height: 390 })
        await go('/')
        await shot('landscape')
      }
      await p.close()
    }
  } finally {
    fs.writeFileSync(
      'audit/browser.json',
      JSON.stringify({ log, errors }, null, 2),
    )
    console.log(errors)
    await browser.close()
    server.httpServer.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
