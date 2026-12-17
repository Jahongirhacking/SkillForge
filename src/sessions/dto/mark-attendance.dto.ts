import { IsEnum } from 'class-validator';
import { AttendanceStatus } from '../../attendance/entities/attendance.entity.js';

export class MarkAttendanceDto {
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}
