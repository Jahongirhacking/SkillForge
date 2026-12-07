import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Workshop } from './entities/workshops.entity.js';
import { WorkshopsController } from './workshops.controller.js';
import { WorkshopsService } from './workshops.service.js';

@Module({
  controllers: [WorkshopsController],
  providers: [WorkshopsService],
  imports: [TypeOrmModule.forFeature([Workshop])],
  exports: [TypeOrmModule],
})
export class WorkshopsModule {}
