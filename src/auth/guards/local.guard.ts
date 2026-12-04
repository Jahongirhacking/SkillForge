import { AuthGuard } from '@nestjs/passport';
import { LOCAL_STRATEGY_KEY } from '../strategies/local.strategy.js';

export class LocalAuthGuard extends AuthGuard(LOCAL_STRATEGY_KEY) {}
