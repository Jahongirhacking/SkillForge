import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WorkshopQueryDto } from '../admin/dto/workshop-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import type { PaginatedQuery } from '../common/interfaces/pagination-query.interface.js';
import { PaginationPipe } from '../common/pipe/pagination.pipe.js';
import { CreateSessionDto } from '../sessions/dto/create-session.dto.js';
import { UserRole } from '../users/entities/user.entity.js';
import { CreateWorkshopDto } from './dto/create-workshop.dto.js';
import { UpdateWorkshopDto } from './dto/update-workshop.dto.js';
import { WorkshopsService } from './workshops.service.js';

@Controller('workshops')
export class WorkshopsController {
  constructor(private readonly workshopsService: WorkshopsService) {}

  @Get()
  getWorkshops(@Query(PaginationPipe) query: PaginatedQuery<WorkshopQueryDto>) {
    return this.workshopsService.getWorkshops(query);
  }

  @Get(':id')
  getWorshopById(@Param('id', ParseUUIDPipe) id: string) {
    return this.workshopsService.getWorkshopById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  @Roles(UserRole.INSTRUCTOR)
  createWorkshop(
    @CurrentUser('id') userId: string,
    @Body() body: CreateWorkshopDto,
  ) {
    return this.workshopsService.createWorkshop(userId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Patch(':id')
  @Roles(UserRole.INSTRUCTOR)
  updateWorkshop(
    @CurrentUser('id') instructorId: string,
    @Param('id', ParseUUIDPipe) workshopId: string,
    @Body() body: UpdateWorkshopDto,
  ) {
    return this.workshopsService.updateWorkshop(instructorId, workshopId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  deleteWorkshop(
    @CurrentUser() user: ICurrentUser,
    @Param('id', ParseUUIDPipe) workshopId: string,
  ) {
    return this.workshopsService.softDeleteWorkshop(user, workshopId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post(':id/publish')
  @Roles(UserRole.INSTRUCTOR)
  publishWorkshop(
    @CurrentUser('id') instructorId: string,
    @Param('id', ParseUUIDPipe) workshopId: string,
  ) {
    return this.workshopsService.publishWorkshop(instructorId, workshopId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post(':id/cancel')
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  cancelWorkshop(
    @CurrentUser() user: ICurrentUser,
    @Param('id', ParseUUIDPipe) workshopId: string,
  ) {
    return this.workshopsService.cancelWorkshop(user, workshopId);
  }

  @Get(':id/sessions')
  getWorkshopSessions(@Param('id', ParseUUIDPipe) id: string) {
    return this.workshopsService.getWorkshopSessions(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post(':id/sessions')
  @Roles(UserRole.INSTRUCTOR)
  createWorkshopSession(
    @CurrentUser('id') instructorId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: CreateSessionDto,
  ) {
    return this.workshopsService.createWorkshopSession(instructorId, id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post(':id/enrollments')
  @Roles(UserRole.STUDENT)
  enrollWorkshop(
    @CurrentUser('id') userId: ICurrentUser['id'],
    @Param('id', ParseUUIDPipe) workshopId: string,
  ) {
    return this.workshopsService.enrollWorkshop(userId, workshopId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get(':id/enrollments')
  @Roles(UserRole.ADMIN, UserRole.INSTRUCTOR)
  getEnrollments(
    @CurrentUser('id') userId: ICurrentUser['id'],
    @Param('id', ParseUUIDPipe) workshopId: string,
  ) {
    return this.workshopsService.enrollWorkshop(userId, workshopId);
  }
}
