import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describeRuntime, expect, test } from './cdp-browser.js';
import { visitScope } from '../../shared/visitor-scope.js';
import { createPairedHostDouble } from '../../scripts/fixture-integration/paired-host-double.js';
import { openIdentityStore } from '../../server/identity-store.js';
import { createCapacityPolicy, DEFAULT_CAPACITY_SETTINGS } from '../../server/population-capacity.js';
import { createServer } from '../../server/index.js';

// A separate disposable server. Only the controller sends explicit commands.
// The observer reads the production UI and HTTP routes. No real host or provider.
test('a second page observes two scoped fixture projections without acquiring either fly', async ({ page, browser }, info) => {
  test.skip(process.env.FLY_GARDEN_BROWSER_PAIR !== '1', 'Requires explicit paired fixture invocation.');
  const directory = mkdtempSync(join(tmpdir(), 'garden-observer-'));
  let store, server, observer;
  try {
    store = openIdentityStore(directory);
    const a = store.primaryId, b = store.create().individualId;
    const host = createPairedHostDouble([a, b]);
    const capacity = createCapacityPolicy({ settings: { ...DEFAULT_CAPACITY_SETTINGS, maxResidentFlies: 2 } });
    // Distinct synthetic acknowledgment positions make a swapped drawing detectable.
    const action = host.transport.action;
    host.transport.action = async (id, input) => {
      const ack = await action(id, input);
      if (input.action.type === 'move') ack.pose = { ...ack.pose, x: input.individualId === a ? -0.25 : 0.25 };
      return ack;
    };
    server = createServer({ identities: store, visitorTransport: host.transport, capacity, incrementalMemoryBytes: 1024,
      resourceUsage: () => ({ aggregateMemoryBytes: 1000, availableMemoryBytes: 1024 ** 3 }) });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const path = id => `${base}/api/individuals/${id}`;
    const command = async (id, operation) => {
      const current = await (await page.request.get(path(id))).json();
      const envelope = { protocolVersion: 1, individualId: id, sessionId: current.sessionId, sequence: current.commandSequence + 1 };
      const data = operation === 'load' ? envelope : { ...envelope, operation,
        payload: operation === 'admit' ? { worldId: 'fixture-world' } : visitScope(current.visitor) };
      const response = await page.request.post(`${path(id)}/${operation === 'load' ? 'load' : 'visitor'}`, { data });
      expect(response.status(), operation).toBe(200);
      return (await response.json()).visitor;
    };

    await command(b, 'load');
    await page.goto(`${base}/#Eidoverse`);
    observer = await browser.newPage();
    const unexpected = [];
    observer.on('request', request => {
      if (request.method() !== 'GET' || request.url().includes('capabilities=1')) unexpected.push(request.method());
    });
    await observer.goto(`${base}/#Eidoverse`);
    console.log(`[${info.project.name}] runtime: ${JSON.stringify(await describeRuntime(observer))}`);
    const views = observer.locator('.visitor-observers');
    await views.locator('summary').focus();
    await observer.keyboard.press('Enter');
    await expect(views).toContainText('No confirmed visits');
    expect(host.counts().calls).toBe(0);
    const card = id => views.getByRole('article', { name: `Visitor ${id}` });
    const marker = id => card(id).locator('[data-visitor-preview-fly]');
    const admitted = await command(a, 'admit');
    await expect(card(a)).toBeVisible();
    await expect(marker(a)).toHaveCount(0);
    await expect(card(b)).toHaveCount(0);
    expect(host.stepsFor(a)).toBe(0);
    const peer = await command(b, 'admit');
    expect(peer.visitEpoch).not.toBe(admitted.visitEpoch);
    for (const id of [a, b]) await command(id, 'start');
    await expect(marker(a)).toHaveAttribute('transform', /translate\(290 180\)/);
    await expect(marker(b)).toHaveAttribute('transform', /translate\(350 180\)/);
    await expect(card(a)).toContainText(admitted.visitEpoch);
    await expect(card(b)).toContainText(peer.visitEpoch);
    await command(a, 'interact');
    await expect(card(a)).toContainText('settled patch interaction · fixture-flower');
    await expect(marker(a)).toHaveAttribute('transform', /translate\(320 180\)/);
    await expect(card(b)).toContainText('bounded movement');
    await expect(card(b)).not.toContainText('fixture-flower');
    await views.screenshot({ path: info.outputPath('local-projections.png') });

    // A failed observer read cannot invalidate B, grant control or depict A at home.
    const readA = `${path(a)}/visitor`;
    await observer.route(readA, route => route.abort());
    await expect(marker(a)).toHaveCount(0);
    await expect(marker(b)).toBeVisible();
    await observer.unroute(readA);
    await expect(marker(a)).toBeVisible();
    await observer.setViewportSize({ width: 390, height: 844 });
    expect(await views.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await command(a, 'home');
    await expect(card(a)).toHaveCount(0);
    await expect(marker(b)).toBeVisible();
    await expect(card(b)).toContainText(peer.visitEpoch);
    const next = await command(a, 'admit');
    expect(next.visitEpoch).not.toBe(admitted.visitEpoch);
    await expect(card(a)).toContainText(next.visitEpoch);
    await expect(marker(a)).toHaveCount(0);
    await command(b, 'home');
    await command(a, 'home');
    await expect(views).toContainText('No confirmed visits');
    expect(host.counts()).toMatchObject({ admits: 3, leaves: 3, leases: 0, scopeViolations: 0 });
    expect(unexpected).toEqual([]);
  } finally {
    await observer?.close();
    if (server?.listening) {
      const closed = once(server, 'close');
      server.close();
      server.closeAllConnections();
      await closed;
    }
    store?.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
