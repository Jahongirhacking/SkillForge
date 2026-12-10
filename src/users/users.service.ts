import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
  ) {}

  async getMyEnrollments(studentId: string) {
    const enrollments = await this.enrollmentRepo.find({
      where: { studentId },
    });
    return enrollments;
  }
}
