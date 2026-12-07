import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { WorkshopsModule } from '../workshops/workshops.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  controllers: [AdminController],
  providers: [AdminService],
  imports: [UsersModule, WorkshopsModule],
})
export class AdminModule {}
