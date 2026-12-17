import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceModule } from '../attendance/attendance.module.js';
import { EnrollmentsModule } from '../enrollments/enrollments.module.js';
import { Session } from './entities/session.entity.js';
import { SessionsController } from './sessions.controller.js';
import { SessionsService } from './sessions.service.js';

@Module({
  controllers: [SessionsController],
  providers: [SessionsService],
  imports: [
    TypeOrmModule.forFeature([Session]),
    AttendanceModule,
    EnrollmentsModule,
  ],
  exports: [TypeOrmModule],
})
export class SessionsModule {}
