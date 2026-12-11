// Probe: register only ImagesController with the same global prefix and
// inspect the actual Express route paths.
import { NestFactory } from '@nestjs/core';
import { Module, Controller, Get, Header } from '@nestjs/common';

@Controller('images')
class ProbeImagesController {
  @Get('*')
  @Header('Cache-Control', 'public, max-age=3600')
  serve() { return 'ok'; }
}

@Module({ controllers: [ProbeImagesController] })
class ProbeModule {}

const app = await NestFactory.create(ProbeModule, { logger: false });
app.setGlobalPrefix('api/v1');
await app.init();

const server = app.getHttpAdapter().getInstance();
const stack = server._router?.stack ?? server.router?.stack ?? [];
for (const layer of stack) {
  if (layer.route) {
    const path = typeof layer.route.path === 'string' ? layer.route.path : layer.route.path.toString();
    const methods = Object.keys(layer.route.methods ?? {}).join(',');
    console.log(`ROUTE ${methods} ${path}`);
  }
}
await app.close();
process.exit(0);
