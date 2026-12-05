import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createApp } from '../app.js';

test('HTTP routes and Prometheus metrics', async (t) => {
  const server = createApp();
  t.after(() => new Promise((resolve) => server.close(resolve)));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}`;

  const home = await fetch(url);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), 'DevOps Final Project');

  const health = await fetch(`${url}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const missing = await fetch(`${url}/missing`);
  assert.equal(missing.status, 404);
  await missing.text();

  const metrics = await fetch(`${url}/metrics`);
  assert.equal(metrics.status, 200);
  assert.match(metrics.headers.get('content-type'), /text\/plain/);
  const body = await metrics.text();
  assert.match(body, /process_cpu_user_seconds_total/);
  assert.match(body, /# TYPE http_requests_total counter/);
  assert.match(body, /http_requests_total\{method="GET",route="\/health",status="200"\} 1/);
  assert.match(body, /http_requests_total\{method="GET",route="other",status="404"\} 1/);
});
