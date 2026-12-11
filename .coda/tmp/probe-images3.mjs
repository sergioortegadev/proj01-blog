// Probe: replicate NestJS route registration semantics for
// @Controller('images') + @Get('*') + app.setGlobalPrefix('api/v1')
// using the same Express version the backend uses, to determine the
// final registered path.
import express from 'express';

// NestJS composes: globalPrefix + controllerPath + routePath
// and registers via router.route(path) — replicate that composition:
const app = express();

// Simulate what Nest does for @Controller('images') @Get('*') with
// global prefix 'api/v1':
const composedPath = '/api/v1/images/*'; // hypothesis A (prefix applies)
const altPath = '/images/*'; // hypothesis B (wildcard escapes prefix)

// Register BOTH and see which one Express matches a request to.
app.get(composedPath, (req, res) => res.json({ matched: 'A: /api/v1/images/*' }));
app.get(altPath, (req, res) => res.json({ matched: 'B: /images/*' }));

const server = app.listen(3998);
await new Promise((resolve) => server.on('listening', resolve));

for (const candidate of ['/images/2026/01/01/x.png', '/api/v1/images/2026/01/01/x.png']) {
  const response = await fetch(`http://127.0.0.1:3998${candidate}`);
  const body = await response.json();
  console.log(`GET ${candidate} -> ${response.status} ${body.matched}`);
}
server.close();
process.exit(0);
