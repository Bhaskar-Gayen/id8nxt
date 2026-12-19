import fastifyStatic from '@fastify/static';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

export async function serveDashboard(
  app: NestFastifyApplication,
): Promise<void> {
  if (process.env.NODE_ENV !== 'production') return;
  const root = resolve(
    process.env.WEB_DIST ?? resolve(__dirname, '../../web/dist'),
  );
  if (!existsSync(join(root, 'index.html'))) return;
  await app.register(fastifyStatic, { root, wildcard: false });
  const server = app.getHttpAdapter().getInstance();
  server.get('/*', (request, reply) => {
    const path = request.url.split('?')[0];
    if (path === '/api' || path.startsWith('/api/'))
      return reply.callNotFound();
    return reply.sendFile('index.html');
  });
}
