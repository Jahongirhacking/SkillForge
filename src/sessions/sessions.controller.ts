import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { UserRole } from '../users/entities/user.entity.js';
import { MarkAttendanceDto } from './dto/mark-attendance.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionsService } from './sessions.service.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.INSTRUCTOR)
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Patch(':id')
  updateSession(
    @CurrentUser('id') instructorId: string,
    @Param('id', ParseUUIDPipe) sessionId: string,
    @Body() body: UpdateSessionDto,
  ) {
    return this.sessionsService.updateSession(instructorId, sessionId, body);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  deleteSession(
    @CurrentUser('id') instructorId: string,
    @Param('id', ParseUUIDPipe) sessionId: string,
  ) {
    return this.sessionsService.deleteSession(instructorId, sessionId);
  }

  @Put(':sessionId/attendance/:enrollmentId')
  markAttendance(
    @CurrentUser() user: ICurrentUser,
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Param('enrollmentId', ParseUUIDPipe) enrollmentId: string,
    @Body() body: MarkAttendanceDto,
  ) {
    return this.sessionsService.markAttendance(
      user,
      sessionId,
      enrollmentId,
      body,
    );
  }
}
