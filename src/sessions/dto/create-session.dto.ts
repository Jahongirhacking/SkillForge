import { Transform } from 'class-transformer';
import { IsDateString, IsOptional, IsString, Length } from 'class-validator';

export class CreateSessionDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(3, 200)
  title: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;

  @IsString()
  location: string;
}
