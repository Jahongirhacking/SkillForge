import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

enum WorkshopSortBy {
  CREATED_AT = 'createdAt',
  PRICE = 'price',
  TITLE = 'title',
}

enum WorkshopSortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class WorkshopQueryDto extends PaginationQueryDto {
  @IsString()
  @IsOptional()
  search: string;

  @IsUUID()
  @IsOptional()
  categoryId: string;

  @IsArray()
  @IsUUID(undefined, { each: true })
  @IsOptional()
  tagIds: string[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  minPrice: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice: number;

  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  minRating: number;

  @IsBoolean()
  @IsOptional()
  hasAvailableSeats: boolean;

  @IsEnum(WorkshopSortBy)
  @IsOptional()
  sortBy: WorkshopSortBy;

  @IsEnum(WorkshopSortOrder)
  @IsOptional()
  sortOrder: WorkshopSortOrder;
}
