import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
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
import { UpdateUserStatusDto } from './dto/update-user-status.dto.js';
import { UserQueryDto } from './dto/user-query.dto.js';
import { ManageWorkshopQueryDto } from './dto/manage-workshop-query.dto.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Roles(UserRole.ADMIN)
  @Get('users')
  getUsers(@Query(PaginationPipe) query: PaginatedQuery<UserQueryDto>) {
    return this.adminService.getUsers(query);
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
}
