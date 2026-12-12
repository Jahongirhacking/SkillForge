import { UserRole, UserStatus } from '../../users/entities/user.entity.js';

export interface ICurrentUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}
