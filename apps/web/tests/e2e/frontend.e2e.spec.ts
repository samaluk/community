import { test, expect, Page } from '@playwright/test'

test.describe('Frontend', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext()
    page = await context.newPage()
  })

  test('can go on homepage', async () => {
    await page.goto('/')

    await expect(page).toHaveTitle(/Community/)

    const heading = page.locator('h1').first()

    await expect(heading).toHaveText('Community')
  })

  test('can check invalid verification input', async () => {
    await page.goto('/verify')

    await page.getByLabel('Member identifier').fill('   ')
    await page.getByRole('button', { name: 'Verify membership' }).click()

    await expect(page.getByText('Please provide a valid member identifier.')).toBeVisible()
  })

  test('public launch routes render', async () => {
    for (const path of ['/places', '/articles', '/products', '/privacy', '/verify']) {
      const response = await page.goto(path)

      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
    }
  })
})

test('the compatibility membership URL returns the public validation response', async ({
  request,
}) => {
  const response = await request.post('/api/memberships/verify', {
    data: { identifier: '   ' },
  })

  expect(response.status()).toBe(400)
  await expect(response.json()).resolves.toMatchObject({ status: 'invalid_identifier' })
})

test('exiting preview returns the visitor to the requested public page', async ({ request }) => {
  const response = await request.get('/exit-preview?path=/articles', { maxRedirects: 0 })

  expect(response.status()).toBe(307)
  expect(new URL(response.headers().location, response.url()).pathname).toBe('/articles')
})

test('filters places and changes table controls with the keyboard', async ({ page }) => {
  await page.goto('/places')

  const access = page.getByRole('combobox', { name: 'Tipo de acceso' })
  await expect(access).toHaveText('Cualquiera')
  await access.press('Enter')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(access).toBeFocused()

  await access.press('Enter')
  await page.getByRole('option', { name: 'Abierto', exact: true }).click()
  await expect(page).toHaveURL(/accessType=open/)
  await expect(access).toContainText('Abierto')

  const map = page.getByRole('button', { name: 'Mapa', exact: true })
  const table = page.getByRole('button', { name: 'Tabla', exact: true })
  await map.press('ArrowRight')
  await expect(table).toBeFocused()
  await table.press('Enter')
  await expect(table).toHaveAttribute('aria-pressed', 'true')

  const columns = page.getByRole('button', { name: 'Columnas' })
  await columns.press('Enter')
  const accessColumn = page.getByRole('menuitemcheckbox', { name: 'Acceso' })
  await accessColumn.press('Space')
  await expect(accessColumn).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByRole('columnheader', { name: 'Acceso' })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(columns).toBeFocused()

  const pageSize = page.getByRole('combobox', { name: 'Filas por pagina' })
  await pageSize.press('Enter')
  await page.getByRole('option', { name: '20', exact: true }).click()
  await expect(pageSize).toContainText('20')
})

test('adjusts and saves the places radius with one keyboard-focusable thumb', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -33.45, longitude: -70.66 })
  await page.goto('/places')

  const slider = page.getByRole('slider', { name: 'Distancia máxima en kilómetros' })
  await expect(slider).toBeDisabled()
  await slider.click({ force: true })
  await expect(
    page.getByText('Comparte tu ubicación para ajustar la distancia máxima.'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click()
  await expect(slider).toBeEnabled()
  await expect(page.getByRole('slider')).toHaveCount(1)
  await slider.press('ArrowRight')
  await expect(page.getByText('Distancia máxima: 55 km')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Actualizar ubicación' })).toBeEnabled()

  await page.reload()
  await expect(page.getByText('Distancia máxima: 55 km')).toBeVisible()
})
