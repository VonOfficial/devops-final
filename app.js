import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { collectDefaultMetrics, Counter, Registry } from 'prom-client';

export function createApp() {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });

  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status'],
    registers: [registry],
  });

  return createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    const route = ['/', '/health', '/metrics'].includes(path) ? path : 'other';

    res.on('finish', () => {
      requests.inc({ method: req.method, route, status: res.statusCode });
    });

    if (req.method === 'GET') {
      switch (route) {
        case '/':
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          return res.end('DevOps Final Project');
        case '/health':
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ status: 'ok' }));
        case '/metrics':
          try {
            const metrics = await registry.metrics();
            res.setHeader('Content-Type', registry.contentType);
            return res.end(metrics);
          } catch (error) {
            console.error(error);
            res.statusCode = 500;
            return res.end('Could not collect metrics');
          }
      }
    }

    res.statusCode = 404;
    res.end('Not found');
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, '0.0.0.0', () => {
    console.log(`Listening on port ${port}`);
  });
}
