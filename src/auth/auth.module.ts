import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthStrategy } from './strategies/jwt.strategy.js';
import { LocalAuthStrategy } from './strategies/local.strategy.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtAuthStrategy, LocalAuthStrategy],
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        global: true,
        secret: config.getOrThrow('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get('JWT_EXPIRATION') || '1h',
        },
      }),
    }),
    UsersModule,
  ],
})
export class AuthModule {}
