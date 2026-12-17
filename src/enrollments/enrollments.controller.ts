import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { UserRole } from '../users/entities/user.entity.js';
import { EnrollmentsService } from './enrollments.service.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Roles(UserRole.STUDENT)
  @Patch(':id/cancel')
  cancelEnrollment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) enrollmentId: string,
  ) {
    return this.enrollmentsService.cancelEnrollment(userId, enrollmentId);
  }

  @Get(':id')
  getEnrollmentById(
    @CurrentUser() user: ICurrentUser,
    @Param('id', ParseUUIDPipe) enrollmentId: string,
  ) {
    return this.enrollmentsService.getEnrollmentById(user, enrollmentId);
  }

  @Get(':id/attendance')
  getAttendance(
    @CurrentUser() user: ICurrentUser,
    @Param('id', ParseUUIDPipe) enrollmentId: string,
  ) {
    return this.enrollmentsService.getAttendance(user, enrollmentId);
  }
}
