import { IsEnum } from 'class-validator';
import { UserRole } from '../../users/entities/user.entity.js';

export class UpdateUserDto {
  @IsEnum(UserRole)
  role: UserRole;
}
