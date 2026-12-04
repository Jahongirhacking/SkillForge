import { AuthGuard } from '@nestjs/passport';
import { JWT_STRATEGY_KEY } from '../strategies/jwt.strategy.js';

export class JwtAuthGuard extends AuthGuard(JWT_STRATEGY_KEY) {}
