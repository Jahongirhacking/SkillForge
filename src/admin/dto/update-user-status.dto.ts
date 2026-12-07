import { IsEnum } from 'class-validator';
import { UserStatus } from '../../users/entities/user.entity.js';

export class UpdateUserStatusDto {
  @IsEnum(UserStatus)
  status: UserStatus;
}
