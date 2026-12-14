import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const routes = [
  {
    slug: 'beranda',
    path: '/',
    nav: 'Peta',
    heading: 'Jelajahi Jawa',
    keyElement: { role: 'combobox', name: 'Kota tujuan' },
  },
  {
    slug: 'nilai',
    path: '/nilai',
    nav: 'Harga tiket',
    heading: 'Berapa harga tiket yang sepadan?',
    keyElement: { role: 'heading', name: 'Harga tiket dan rating' },
  },
  {
    slug: 'dna-kota',
    path: '/dna',
    nav: 'Bandingkan kota',
    heading: 'Wisata apa yang khas di tiap kota?',
    keyElement: { role: 'heading', name: 'Komposisi kategori per kota' },
  },
  {
    slug: 'cari',
    path: '/cari',
    nav: 'Cari',
    heading: 'Cari tempat wisata',
    keyElement: { role: 'textbox', name: 'Cari tempat wisata' },
  },
  {
    slug: 'audit',
    path: '/audit',
    nav: 'Kualitas data',
    heading: 'Seberapa lengkap datanya?',
    keyElement: { role: 'heading', name: 'Sebaran rating pengguna' },
  },
  {
    slug: 'tentang-data',
    path: '/data',
    nav: 'Sumber',
    heading: 'Dari mana angkanya?',
    keyElement: { role: 'heading', name: 'Indonesia Tourism Destination' },
  },
]

const baseUrl = 'http://localhost:5173/Jejak_Nilai/'

async function openRoute(page, route) {
  const url = `${baseUrl}#${route.path}`
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(url)
}

async function saveRouteScreenshot(page, route) {
  const screenshotDirectory = path.join(process.cwd(), 'test-results', 'screenshots')
  mkdirSync(screenshotDirectory, { recursive: true })
  await page.screenshot({
    path: path.join(screenshotDirectory, `${route.slug}.png`),
    fullPage: true,
  })
}

for (const route of routes) {
  test(`${route.nav}: loads, shows key content, and is not blank`, async ({ page }, testInfo) => {
    const javascriptErrors = []
    const consoleErrors = []
    const resourceErrors = []
    page.on('pageerror', (error) => javascriptErrors.push(error.message))
    page.on('console', (message) => {
      if (message.type() !== 'error') return
      if (message.text().startsWith('Failed to load resource:')) resourceErrors.push(message.text())
      else consoleErrors.push(message.text())
    })
    page.on('requestfailed', (request) => resourceErrors.push(`${request.url()} · ${request.failure()?.errorText || 'request failed'}`))

    try {
      await openRoute(page, route)
      await expect(page.locator('#root').getByRole('main')).toBeVisible()
      await expect(page.locator('#root').getByRole('heading', { level: 1 })).toHaveText(route.heading)
      await expect(page.getByRole('navigation', { name: 'Navigasi utama' })).toBeVisible()
      const brandLogo = page.locator('.brand-logo-icon')
      await expect(brandLogo).toBeVisible()
      await expect(brandLogo).toHaveJSProperty('complete', true)
      expect(await brandLogo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
      await expect(page.getByRole(route.keyElement.role, { name: route.keyElement.name })).toBeVisible()
      await expect(page.locator('#root')).not.toBeEmpty()
    } finally {
      await saveRouteScreenshot(page, route)
    }

    expect(javascriptErrors, 'uncaught JavaScript errors').toEqual([])
    expect(consoleErrors, 'JavaScript console.error messages').toEqual([])
    if (resourceErrors.length) {
      await testInfo.attach('resource-errors.json', {
        body: JSON.stringify(resourceErrors, null, 2),
        contentType: 'application/json',
      })
    }
  })
}

test('navigates through all six hash routes using the actual navbar', async ({ page }) => {
  const javascriptErrors = []
  page.on('pageerror', (error) => javascriptErrors.push(error.message))
  await openRoute(page, routes[0])

  const navigation = page.getByRole('navigation', { name: 'Navigasi utama' })
  for (const route of routes.slice(1)) {
    await navigation.getByRole('link', { name: route.nav, exact: true }).click()
    await expect(page).toHaveURL(`${baseUrl}#${route.path}`)
    await expect(page.locator('#root').getByRole('heading', { level: 1 })).toHaveText(route.heading)
  }

  expect(javascriptErrors, 'uncaught JavaScript errors while navigating').toEqual([])
})

test('captures JavaScript console errors across all six routes', async ({ page }) => {
  let currentRoute = 'Beranda'
  const javascriptErrors = []
  const consoleErrors = []
  const resourceErrors = []
  page.on('pageerror', (error) => javascriptErrors.push(`${currentRoute}: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const error = `${currentRoute}: ${message.text()}`
    if (message.text().startsWith('Failed to load resource:')) resourceErrors.push(error)
    else consoleErrors.push(error)
  })
  page.on('requestfailed', (request) => resourceErrors.push(`${currentRoute}: ${request.url()} · ${request.failure()?.errorText || 'request failed'}`))

  for (const route of routes) {
    currentRoute = route.nav
    await openRoute(page, route)
    await expect(page.locator('#root').getByRole('heading', { level: 1 })).toBeVisible()
  }

  expect(javascriptErrors, 'uncaught JavaScript errors by route').toEqual([])
  expect(consoleErrors, 'JavaScript console.error messages by route').toEqual([])
  if (resourceErrors.length) {
    await test.info().attach('resource-errors.json', {
      body: JSON.stringify(resourceErrors, null, 2),
      contentType: 'application/json',
    })
  }
})

test('Cari dapat membuka Monas, menyaring tiket gratis dan memulihkan hasil', async ({page})=>{
  await openRoute(page,routes[3])
  const input=page.getByRole('textbox',{name:'Cari tempat wisata'})
  await input.fill('Monas')
  await input.press('Enter')
  await page.locator('.places button').first().click()
  await expect(page.getByRole('dialog')).toContainText('Monumen Nasional')
  await page.getByRole('button',{name:'Tutup',exact:true}).click()
  await input.fill('pantai di Yogyakarta')
  await page.getByRole('button',{name:'Cari',exact:true}).click()
  await expect(page.locator('.places button').first()).toContainText('Yogyakarta')
  await page.getByLabel('Harga tiket',{exact:true}).selectOption('0')
  await input.fill('zzzzzzzz')
  await expect(page.locator('.places button')).toHaveCount(0)
  await page.getByText('Hapus semua filter').click()
  await expect(page.locator('.places button')).toHaveCount(9)
})
