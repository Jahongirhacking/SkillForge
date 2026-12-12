import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { ICurrentUser } from '../../common/interfaces/current-user.interface.js';
import { User } from '../../users/entities/user.entity.js';

export const JWT_STRATEGY_KEY = 'jwt';

@Injectable()
export class JwtAuthStrategy extends PassportStrategy(
  Strategy,
  JWT_STRATEGY_KEY,
) {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow('JWT_SECRET'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: ICurrentUser): Promise<ICurrentUser> {
    const user = await this.userRepo.findOneBy({ id: payload.id });
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    };
  }
}
