import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrollmentsModule } from '../enrollments/enrollments.module.js';
import { WorkshopsModule } from '../workshops/workshops.module.js';
import { User } from './entities/user.entity.js';
import { InstructorController } from './instructor.controller.js';
import { InstructorService } from './instructor.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController, InstructorController],
  providers: [UsersService, InstructorService],
  imports: [
    TypeOrmModule.forFeature([User]),
    WorkshopsModule,
    EnrollmentsModule,
  ],
  exports: [TypeOrmModule],
})
export class UsersModule {}
