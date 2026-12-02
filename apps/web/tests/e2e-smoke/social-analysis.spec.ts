import { expect, test } from '@playwright/test';

const landing = '/gestione-social/';
const endpoint = '**/wp-json/netmarket/v1/forms/contact';
const cta = 'Parliamone';
test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  contextOptions: { reducedMotion: 'reduce' }
});

for (const query of ['', '?settore=fitness', '?settore=showroom']) {
  test('single campaign page ' + query, async ({ page }) => {
    await page.goto(landing + query);
    await expect(page.locator('h1')).toContainText('Fatti scegliere.');
    await expect(page.locator('.brands img')).toHaveCount(4);
    await expect(page.locator('.scenes figcaption')).toHaveText(['Showroom', 'Fitness']);
    await expect(page.locator('[data-review-card]')).toHaveCount(0);
    await page.locator('#apertura-social').getByRole('link', { name: 'Lavoriamo insieme' }).click();
    await expect(page.locator('input[name=name]')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
  });
}

test('validates, keeps entries through failures and counts one confirmed acquisition', async ({
  page
}) => {
  let attempts = 0;
  const payloads: Record<string, unknown>[] = [];
  await page.route(endpoint, async (route) => {
    attempts++;
    payloads.push(route.request().postDataJSON());
    if (attempts === 1) return route.fulfill({ status: 422, json: { code: 'validation_failed' } });
    if (attempts === 2)
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html>Unavailable</html>'
      });
    if (attempts === 3) return route.abort('failed');
    await route.fulfill({ status: 200, json: { success: true } });
  });
  await page.goto(
    landing +
      '?settore=fitness&utm_source=instagram&utm_medium=organic_social&utm_campaign=gestione_social&utm_content=reel_fitness'
  );
  await page.getByRole('link', { name: cta }).first().click();
  const form = page.locator('[data-social-analysis]');
  const send = form.getByRole('button', { name: 'Sentiamoci in videochiamata' });
  await send.click();
  await expect(form.locator('input[name=name]')).toBeFocused();
  await form.getByLabel('Nome', { exact: true }).fill('Persona Tecnica');
  await form.getByLabel('Azienda o attività').fill('Impresa QA');
  await form.getByLabel('La tua email').fill('incompleta');
  await form.getByLabel('Cosa vorresti ottenere?').selectOption({ label: 'Più richieste' });
  await form.getByLabel('Sito o profilo social').fill('@profilo_qa');
  await form.getByLabel('Da dove partiamo?').fill('Vorremmo più appuntamenti in studio.');
  await form.getByRole('checkbox').check();
  await send.click();
  await expect(form.locator('[name=email]')).toBeFocused();
  expect(attempts).toBe(0);
  await form.getByLabel('La tua email').fill('social-qa@example.invalid');

  const phone = form.getByLabel('Numero di telefono');
  await send.click();
  await expect(phone).toBeFocused();
  await phone.fill('abcdef');
  await send.click();
  await expect(phone).toBeFocused();
  expect(attempts).toBe(0);
  await phone.fill('+39 049 555 0100');

  const conversions = () =>
    page.evaluate(() => (window.dataLayer || []).filter((e) => e.event === 'generate_lead').length);
  for (const count of [1, 2, 3]) {
    await send.click();
    await expect(form.getByRole('status')).toContainText('riprova');
    expect(attempts).toBe(count);
    await expect(form.getByLabel('La tua email')).toHaveValue('social-qa@example.invalid');
    await expect(form.getByRole('checkbox')).toBeChecked();
    expect(await conversions()).toBe(0);
  }
  await form.evaluate((element) => {
    const formElement = element as HTMLFormElement;
    formElement.requestSubmit();
    formElement.requestSubmit();
  });
  await expect(page).toHaveURL(/\/grazie\/$/);
  await expect(page.getByRole('heading', { name: 'Grazie.' })).toBeVisible();
  expect(attempts).toBe(4);
  expect(payloads[3]).toMatchObject({
    email: 'social-qa@example.invalid',
    company: 'Impresa QA',
    phone: '+39 049 555 0100',
    message: expect.stringContaining('Vorremmo più appuntamenti in studio.'),
    social: { sector: 'fitness', goal: 'Più richieste', profile: '@profilo_qa' },
    utm: { utm_campaign: 'gestione_social', utm_content: 'reel_fitness' },
    sourceUrl: expect.stringMatching(/\/gestione-social\/$/)
  });
  await expect.poll(conversions).toBe(1);
  const events = await page.evaluate(() => JSON.stringify(window.dataLayer));
  for (const privateValue of [
    'Persona Tecnica',
    'Impresa QA',
    'social-qa@example.invalid',
    '@profilo_qa',
    '+39 049 555 0100',
    'Vorremmo più appuntamenti in studio.'
  ])
    expect(events).not.toContain(privateValue);
  await page.reload();
  expect(await conversions()).toBe(0);
});

test('keeps navigation and post previews inside the landing', async ({ page }) => {
  await page.goto(landing);
  const rail = page.getByRole('region', { name: 'Carosello dei post' });
  await expect(rail.locator('figure:not([aria-hidden]) figcaption')).toHaveText([
    'AM Casa',
    'BRB',
    'Elettrofercasa',
    'Innovasal',
    'Pilates e altro',
    'SCC',
    'AM Casa',
    'BRB',
    'Elettrofercasa',
    'Innovasal',
    'Pilates e altro',
    'SCC',
    'BRB',
    'Pilates e altro',
    'SCC',
    'BRB',
    'BRB'
  ]);
  await expect(page.locator('a[href]:not([href^="#"])')).toHaveCount(0);
  await expect(page.locator('footer nav')).toHaveCount(0);
  const comparison = page.locator('#prima-dopo');
  await expect(comparison).not.toContainText(/Pilates e altro/i);
  for (const phase of ['Prima', 'Dopo']) {
    const buttons = comparison.getByRole('group', { name: phase, exact: true }).getByRole('button');
    await expect(buttons).toHaveCount(3);
    for (const button of await buttons.all()) {
      await button.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect
        .poll(() => dialog.locator('img').evaluate((img) => (img as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(540);
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
  }
});

test('centres a mobile post above its neighbours and links the invitation to the form', async ({
  page
}) => {
  await page.goto(landing);
  const rail = page.locator('#post-clienti');
  await expect(rail).toHaveAttribute('data-infinite-rail-ready', 'true');
  const deck = await rail.evaluate((el) => {
    const cards = [...el.querySelectorAll<HTMLElement>('.post-card')];
    const active = cards.findIndex(
      (card) => Number(card.style.getPropertyValue('--deck-layer')) >= 99
    );
    if (active < 1 || active >= cards.length - 1) return null;
    const rect = cards[active]!.getBoundingClientRect();
    return {
      centred: Math.abs(rect.left + rect.width / 2 - innerWidth / 2) < 2,
      leftClipped: cards[active - 1]!.getBoundingClientRect().left < 0,
      rightClipped: cards[active + 1]!.getBoundingClientRect().right > innerWidth
    };
  });
  expect(deck).toEqual({ centred: true, leftClipped: true, rightClipped: true });
  await rail.getByRole('link', { name: 'Lavoriamo insieme' }).click();
  await expect(page).toHaveURL(/#analisi$/);
});

test('shows the lead illustration with reduced motion and no playback controls', async ({
  page
}) => {
  await page.goto(landing);
  const metric = page.locator('.metric');
  await metric.scrollIntoViewIfNeeded();
  await expect(metric.getByRole('heading')).toHaveText(
    'Ogni 4 minuti un nostro cliente riceve un lead.'
  );
  await expect(metric.locator('.lead-stop[data-current] strong').first()).toHaveText('Nuovo lead');
  await expect(metric.locator('.lead-track')).toHaveCSS('transform', 'none');
  await expect(page.getByRole('button', { name: /pausa|riprendi/i })).toHaveCount(0);
});

test('shows both examples before the lead metric and links to the call', async ({ page }) => {
  await page.goto(landing + '#percorsi-social');
  const section = page.locator('#percorsi-social');
  await expect(section.locator('article:visible')).toHaveCount(2);
  const scenes = section.locator('.scenes img');
  for (const [index, filename] of ['arredamento.jpg', 'palestra.jpg'].entries()) {
    await expect(scenes.nth(index)).toHaveAttribute(
      'src',
      'https://cms.netmarket.it/wp-content/uploads/2026/12/' + filename
    );
  }
  await expect(section.locator('+ .metric')).toHaveCount(1);
  await section.getByRole('link').click();
  await expect(page).toHaveURL(/#analisi$/);
  for (const id of ['#metodo-social', '#analisi']) {
    await expect(page.locator(id + ' .roster li')).toHaveCount(6);
    await expect(page.locator(id + ' .roster')).toContainText('Elisa Sibelia');
  }
});

test('shows the offer until midnight in Italy and hides it at expiry', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T22:59:59Z'));
  await page.goto(landing);
  const offers = page.locator('[data-social-offer]');
  await expect(offers.filter({ visible: true })).toHaveCount(2);
  await expect(offers.first()).toContainText('−20%');
  await expect(offers.first().locator('time')).toHaveAttribute('datetime', '2026-12-31');

  await page.clock.setFixedTime(new Date('2026-12-31T23:00:00Z'));
  await page.reload();
  await expect(offers.filter({ visible: true })).toHaveCount(0);
});
