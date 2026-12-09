import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkshopsModule } from '../workshops/workshops.module.js';
import { User } from './entities/user.entity.js';
import { InstructorController } from './instructor.controller.js';
import { InstructorService } from './instructor.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController, InstructorController],
  providers: [UsersService, InstructorService],
  imports: [TypeOrmModule.forFeature([User]), WorkshopsModule],
  exports: [TypeOrmModule],
})
export class UsersModule {}
