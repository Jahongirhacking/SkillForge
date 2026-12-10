import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnrollmentsModule } from '../enrollments/enrollments.module.js';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(EnrollmentsModule)
    private readonly enrollmentRepo: Repository<Enrollment>,
  ) {}

  async getMyEnrollments(studentId: string) {
    const enrollments = await this.enrollmentRepo.find({
      where: { studentId },
    });
    return enrollments;
  }
}
