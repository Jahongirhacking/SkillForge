import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { UserRole } from './entities/user.entity.js';
import { InstructorService } from './instructor.service.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.INSTRUCTOR)
@Controller('instructor')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) {}

  @Get('workshops')
  getWorkshops(@CurrentUser('id') instructorId: ICurrentUser['id']) {
    return this.instructorService.getWorkshops(instructorId);
  }
}
