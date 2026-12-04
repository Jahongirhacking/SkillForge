import { ICurrentUser } from '../interfaces/current-user.interface.js';

declare module 'express' {
  interface Request {
    user: ICurrentUser;
  }
}
