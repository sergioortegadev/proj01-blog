// Probe: does GET /images/<file> work, or only /api/v1/images/<file>?
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../backend/src/app.module.ts';

const app = await NestFactory.create(AppModule, { logger: false });
app.setGlobalPrefix('api/v1');
await app.listen(3999);
const url = app.getUrl();
console.log('APP_URL=' + url);

// Use the router directly to inspect registered routes
const httpAdapter = app.getHttpAdapter();
const server = httpAdapter.getInstance();
const stack = server._router?.stack ?? server.router?.stack ?? [];
for (const layer of stack) {
  if (layer.route) {
    const path = layer.route?.path;
    const methods = Object.keys(layer.route.methods ?? {}).join(',');
    if (String(path).includes('images')) {
      console.log(`ROUTE ${methods} ${path}`);
    }
  }
}
await app.close();
process.exit(0);
