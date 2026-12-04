import { INestApplication, ValidationPipe } from '@nestjs/common';

export const appSetup = (app: INestApplication) => {
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
};
