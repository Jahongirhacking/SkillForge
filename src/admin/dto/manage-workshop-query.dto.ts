import { IsEnum, IsOptional } from 'class-validator';
import { WorkshopStatus } from '../../workshops/entities/workshops.entity.js';
import { WorkshopQueryDto } from './workshop-query.dto.js';

export class ManageWorkshopQueryDto extends WorkshopQueryDto {
  @IsEnum(WorkshopStatus)
  @IsOptional()
  status: WorkshopStatus;
}
