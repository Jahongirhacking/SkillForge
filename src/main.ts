import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { appSetup } from './app.setup.js';

async function bootstrap() {
  const logger = new Logger('Server');
  const app = await NestFactory.create(AppModule);
  const PORT = process.env.PORT ?? 3000;
  appSetup(app);
  await app.listen(PORT);
  logger.log(`Server is running on http://localhost:${PORT}`);
}
await bootstrap();
