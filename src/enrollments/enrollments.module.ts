import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrollmentsController } from './enrollments.controller.js';
import { EnrollmentsService } from './enrollments.service.js';
import { Enrollment } from './entities/enrollment.entity.js';

@Module({
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService],
  imports: [TypeOrmModule.forFeature([Enrollment])],
  exports: [TypeOrmModule],
})
export class EnrollmentsModule {}
