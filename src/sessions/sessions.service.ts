import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { Session } from './entities/session.entity.js';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepo: Repository<Session>,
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
}
