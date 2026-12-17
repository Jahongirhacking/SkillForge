import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from '../attendance/entities/attendance.entity.js';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { UserRole } from '../users/entities/user.entity.js';
import { Enrollment, EnrollmentStatus } from './entities/enrollment.entity.js';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  async cancelEnrollment(userId: string, enrollmentId: string) {
    const enrollment = await this.enrollmentRepo.findOne({
      where: { id: enrollmentId },
    });
    if (!enrollment || enrollment.studentId !== userId)
      throw new NotFoundException('enrollment not found');
    if (enrollment.status === EnrollmentStatus.CANCELLED) {
      throw new BadRequestException('Enrollment already cancelled');
    }
    return await this.enrollmentRepo.save({
      ...enrollment,
      status: EnrollmentStatus.CANCELLED,
      cancelledAt: new Date(),
    });
  }

  async getEnrollmentById(user: ICurrentUser, enrollmentId: string) {
    const enrollment = await this.enrollmentRepo.findOne({
      where: { id: enrollmentId },
    });
    if (
      user.role !== UserRole.ADMIN &&
      user.role !== UserRole.INSTRUCTOR &&
      user.id !== enrollment?.studentId
    )
      throw new NotFoundException('enrollment not found');
    return enrollment;
  }

  async getAttendance(user: ICurrentUser, enrollmentId: string) {
    const enrollment = await this.enrollmentRepo.findOneBy({
      id: enrollmentId,
    });
    if (user.role === UserRole.STUDENT && enrollment?.studentId !== user.id)
      throw new NotFoundException('attendance not found');
    return await this.attendanceRepo.find({ where: { enrollmentId } });
  }
}
