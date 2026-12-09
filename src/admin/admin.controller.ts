import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { PaginatedQuery } from '../common/interfaces/pagination-query.interface.js';
import { PaginationPipe } from '../common/pipe/pagination.pipe.js';
import { UserRole } from '../users/entities/user.entity.js';
import { AdminService } from './admin.service.js';
import { ManageWorkshopQueryDto } from './dto/manage-workshop-query.dto.js';
import { UpdateUserStatusDto } from './dto/update-user-status.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserQueryDto } from './dto/user-query.dto.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  getUsers(@Query(PaginationPipe) query: PaginatedQuery<UserQueryDto>) {
    return this.adminService.getUsers(query);
  }

  @Get('users/:id')
  getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.getUserById(id);
  }

  @Patch('users/:id')
  updateUserRole(
    @Param('id', ParseUUIDPipe) userId: string,
    @Body() body: UpdateUserDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.updateUser(userId, body, adminId);
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @Param('id', ParseUUIDPipe) userId: string,
    @Body() body: UpdateUserStatusDto,
    @CurrentUser('id') adminId: string,
  ) {
    return this.adminService.updateUserStatus(userId, body, adminId);
  }

  @Get('workshops')
  getWorkshops(@Query(PaginationPipe) query: ManageWorkshopQueryDto) {
    return this.adminService.getWorkshops(query);
  }

  @Post('workshops/:id/cancel')
  cancelWorkshop(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.cancelWorkshop(id);
  }
}
