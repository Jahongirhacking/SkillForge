import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrollmentsModule } from '../enrollments/enrollments.module.js';
import { SessionsModule } from '../sessions/sessions.module.js';
import { TagsModule } from '../tags/tags.module.js';
import { Workshop } from './entities/workshops.entity.js';
import { WorkshopsController } from './workshops.controller.js';
import { WorkshopsService } from './workshops.service.js';

@Module({
  controllers: [WorkshopsController],
  providers: [WorkshopsService],
  imports: [
    TypeOrmModule.forFeature([Workshop]),
    TagsModule,
    SessionsModule,
    EnrollmentsModule,
  ],
  exports: [TypeOrmModule],
})
export class WorkshopsModule {}
