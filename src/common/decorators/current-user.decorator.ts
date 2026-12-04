import { createParamDecorator } from '@nestjs/common';
import type { Request } from 'express';
import { ICurrentUser } from '../interfaces/current-user.interface.js';

export const CurrentUser = createParamDecorator(
  (_prop: keyof ICurrentUser, _ctx) => {
    const user = _ctx.switchToHttp().getRequest<Request>().user;
    return _prop ? user[_prop] : user;
  },
);
