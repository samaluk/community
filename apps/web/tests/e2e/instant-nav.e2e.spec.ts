import { instant } from '@next/playwright'
import { expect, test } from '@playwright/test'

import { observePrefetchedShell, waitForPrefetchedShellScripts } from './helpers/prefetchedShell'

/**
 * Instant-navigation guards for the public content flows (issue #191).
 *
 * Each test locks dynamic data (instant()) while navigating and asserts the
 * destination's static shell commits under the lock. Prerendered content may
 * also be available immediately. Offline tests separately prove that a cached
 * shell can render while network-dependent content waits for reconnection.
 *
 * Runs against the production build served by `next start` (see
 * instant-nav.rig.md). Test user: anonymous public visitor.
 */

const listToDetailFlows = [
  {
    name: 'places',
    listPath: '/places',
    detailPath: '/places/place-fixture-1',
    fixtureCard: 'Lugar Fixture Uno',
    triggerLink: 'Ver ficha',
    shellTestId: 'place-detail-back-link',
    deferredTitle: 'place-detail-title',
  },
  {
    name: 'articles',
    listPath: '/articles',
    detailPath: '/articles/articulo-fixture-1',
    fixtureCard: 'Articulo Fixture Uno',
    triggerLink: 'Read article',
    shellTestId: 'article-detail-back-link',
    deferredTitle: 'article-detail-title',
  },
  {
    name: 'products',
    listPath: '/products',
    detailPath: '/products/producto-fixture-1',
    fixtureCard: 'Producto Fixture Uno',
    triggerLink: 'View product',
    shellTestId: 'product-detail-back-link',
    deferredTitle: 'product-detail-title',
  },
] as const

for (const flow of listToDetailFlows) {
  test(`${flow.name} list → detail commits its shell instantly`, async ({ page }) => {
    const fixtureCard = page.locator('[data-slot="card"]').filter({ hasText: flow.fixtureCard })
    const trigger = fixtureCard.getByRole('link', { name: flow.triggerLink })

    await Promise.all([
      waitForPrefetchedShellScripts(page, flow.detailPath, flow.shellTestId),
      page.goto(flow.listPath).then(() => trigger.hover()),
    ])

    await instant(page, async () => {
      await trigger.click()
      await expect(page.getByTestId(flow.shellTestId)).toBeVisible()
    })

    await expect(page.getByTestId(flow.deferredTitle)).toBeVisible()
    await expect(page).toHaveURL(flow.detailPath)
  })
}

test('home → Ver lugares CTA commits the places shell instantly', async ({ page }) => {
  await page.goto('/')

  const trigger = page.getByRole('link', { name: 'Ver lugares', exact: true })
  await expect(trigger).toBeVisible({ timeout: 20_000 })

  await instant(page, async () => {
    await trigger.click()
    await expect(page.getByTestId('places-list-title')).toBeVisible()
  })

  await expect(page.getByRole('link', { name: 'Ver ficha' }).first()).toBeVisible()
  await expect(page).toHaveURL(/\/places$/)
})

test('home → Verify CTA commits instantly', async ({ page }) => {
  const shell = await observePrefetchedShell(page, '/verify')

  try {
    await page.goto('/')

    const trigger = page.getByRole('link', { name: 'Verify membership', exact: true })
    await expect(trigger).toBeVisible({ timeout: 20_000 })
    await shell.waitUntilReady('Verify active membership.')

    await instant(page, async () => {
      await trigger.click()
      await expect(
        page.getByRole('heading', {
          level: 1,
          name: 'Verify active membership.',
        }),
      ).toBeVisible()
    })
  } finally {
    await shell.close()
  }
})

for (const mobile of [false, true]) {
  test(`${mobile ? 'mobile' : 'desktop'} header navigation commits the places shell instantly`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1280, height: 844 })
    await page.goto('/')
    if (mobile) await page.getByLabel('Abrir navegacion').click()

    const navigation = page.getByRole('navigation', {
      name: mobile ? 'Principal movil' : 'Principal',
      exact: true,
    })
    const link = navigation.getByRole('link', { name: 'Lugares' })
    await expect(link).toBeVisible()

    await instant(page, async () => {
      await link.click()
      await expect(page.getByTestId('places-list-title')).toBeVisible()
    })
  })
}
