import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from '../attendance/entities/attendance.entity.js';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js';
import { MarkAttendanceDto } from './dto/mark-attendance.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { Session } from './entities/session.entity.js';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepo: Repository<Session>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  async updateSession(
    instructorId: string,
    sessionId: string,
    updateSessionDto: UpdateSessionDto,
  ) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: { workshop: true },
    });
    if (!session || session.workshop.instructorId !== instructorId)
      throw new NotFoundException('session not found');
    const startAt = new Date(updateSessionDto.startAt ?? session.startAt);
    const endAt = new Date(updateSessionDto.endAt ?? session.endAt);
    if (startAt >= endAt) {
      throw new BadRequestException(
        'Session start time must be before end time',
      );
    }
    const conflict = await this.sessionRepo
      .createQueryBuilder('session')
      .where('session.id != :sessionId', { sessionId })
      .andWhere('session.startAt < :endAt', { endAt })
      .andWhere('session.endAt > :startAt', { startAt })
      .getOne();
    if (conflict) {
      throw new BadRequestException(
        'Session time conflicts with another session',
      );
    }
    return await this.sessionRepo.save({ ...session, ...updateSessionDto });
  }

  async deleteSession(instructorId: string, sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: { workshop: true },
    });
    if (!session || session.workshop.instructorId !== instructorId)
      throw new NotFoundException('session not found');
    this.sessionRepo.remove(session);
  }

  async markAttendance(
    user: ICurrentUser,
    sessionId: string,
    enrollmentId: string,
    markAttendanceDto: MarkAttendanceDto,
  ) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: { workshop: true },
    });
    if (session?.workshop?.instructorId !== user.id)
      throw new NotFoundException('session not found');
    const enrollment = await this.enrollmentRepo.findOne({
      where: { id: enrollmentId },
    });
    if (enrollment?.workshopId !== session?.workshopId)
      throw new ConflictException(
        'workshopId for session and enrollment are not the same',
      );
    const attendance = this.attendanceRepo.create({
      enrollmentId,
      sessionId,
      markedById: user.id,
      status: markAttendanceDto?.status,
    });
    return await this.attendanceRepo.save(attendance);
  }
}
