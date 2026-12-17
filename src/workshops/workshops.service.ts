import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  ILike,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { WorkshopQueryDto } from '../admin/dto/workshop-query.dto.js';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import type { PaginatedQuery } from '../common/interfaces/pagination-query.interface.js';
import {
  Enrollment,
  EnrollmentStatus,
} from '../enrollments/entities/enrollment.entity.js';
import { CreateSessionDto } from '../sessions/dto/create-session.dto.js';
import { Session } from '../sessions/entities/session.entity.js';
import { Tag } from '../tags/entities/tag.entity.js';
import { UserRole } from '../users/entities/user.entity.js';
import { CreateWorkshopDto } from './dto/create-workshop.dto.js';
import { UpdateWorkshopDto } from './dto/update-workshop.dto.js';
import { Workshop, WorkshopStatus } from './entities/workshops.entity.js';

@Injectable()
export class WorkshopsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Workshop)
    private readonly workshopRepo: Repository<Workshop>,
    @InjectRepository(Tag)
    private readonly tagRepo: Repository<Tag>,
    @InjectRepository(Session)
    private readonly sessionRepo: Repository<Session>,
    @InjectRepository(Enrollment)
    private readonly enrollmentRepo: Repository<Enrollment>,
  ) {}

  async getWorkshops(workshopQueryDto: PaginatedQuery<WorkshopQueryDto>) {
    return await this.workshopRepo.find({
      where: {
        ...(workshopQueryDto.search
          ? {
              title: ILike(`%${workshopQueryDto.search}%`),
            }
          : {}),
        ...(workshopQueryDto.categoryId
          ? {
              categoryId: workshopQueryDto.categoryId,
            }
          : {}),
        ...(workshopQueryDto.minPrice
          ? {
              price: MoreThanOrEqual(workshopQueryDto.minPrice),
            }
          : {}),
        ...(workshopQueryDto.maxPrice
          ? {
              price: LessThanOrEqual(workshopQueryDto.maxPrice),
            }
          : {}),
      },
      skip: workshopQueryDto.skip,
      take: workshopQueryDto.limit,
      select: {
        id: true,
        title: true,
        price: true,
        capacity: true,
        deletedAt: true,
      },
    });
  }

  async getWorkshopById(id: string) {
    const workshop = await this.workshopRepo.findOne({
      where: { id },
      relations: { instructor: true, enrollments: { student: true } },
      select: {
        instructor: { fullName: true, email: true },
        enrollments: {
          id: true,
          student: { email: true, fullName: true, id: true },
          enrolledAt: true,
          cancelledAt: true,
        },
      },
    });
    if (!workshop) throw new NotFoundException('workshop not found');
    return workshop;
  }

  async createWorkshop(userId: string, createWorkshopDto: CreateWorkshopDto) {
    if (await this.workshopRepo.findOneBy({ title: createWorkshopDto.title }))
      throw new ConflictException('The same title already exists');
    const { tagIds, sessions, ...workshopDto } = createWorkshopDto;
    const tags = tagIds?.length
      ? await this.tagRepo.findBy({
          id: In(tagIds),
        })
      : [];
    if (tags.length !== (tagIds?.length ?? 0)) {
      throw new NotFoundException('Some tags were not found');
    }
    const workshop = this.workshopRepo.create({
      ...workshopDto,
      sessions,
      tags,
      instructorId: userId,
    });
    return await this.workshopRepo.save(workshop);
  }

  async updateWorkshop(
    instructorId: string,
    workshopId: string,
    updateWorkshopDto: UpdateWorkshopDto,
  ) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workshopId },
    });
    if (!workshop || workshop.instructorId !== instructorId)
      throw new NotFoundException('workshop not found');
    return await this.workshopRepo.save({ ...workshop, ...updateWorkshopDto });
  }

  async softDeleteWorkshop(user: ICurrentUser, workShopId: string) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workShopId },
    });
    if (
      !workshop ||
      (user.role !== UserRole.ADMIN && workshop.instructorId !== user.id)
    )
      throw new NotFoundException('workshop not found');
    await this.workshopRepo.softRemove(workshop);
  }

  async publishWorkshop(instructorId: string, workshopId: string) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workshopId },
    });
    if (!workshop || workshop.instructorId !== instructorId)
      throw new NotFoundException('workshop not found');
    return await this.workshopRepo.save({
      ...workshop,
      status: WorkshopStatus.PUBLISHED,
    });
  }

  async cancelWorkshop(user: ICurrentUser, workshopId: string) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workshopId },
    });
    if (
      !workshop ||
      (user.role !== UserRole.ADMIN && workshop.instructorId !== user.id)
    )
      throw new NotFoundException('workshop not found');
    return await this.workshopRepo.save({
      ...workshop,
      status: WorkshopStatus.CANCELLED,
    });
  }

  async getWorkshopSessions(workshopId: string) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workshopId },
      relations: { sessions: true },
      select: { sessions: true },
    });
    if (!workshop) throw new NotFoundException('workshop not found');
    return workshop.sessions;
  }

  async createWorkshopSession(
    instructorId: string,
    workshopId: string,
    createSessionDto: CreateSessionDto,
  ) {
    const workshop = await this.workshopRepo.findOne({
      where: { id: workshopId },
    });
    if (!workshop || workshop.instructorId !== instructorId)
      throw new NotFoundException('workshop not found');
    const startAt = new Date(createSessionDto.startAt);
    const endAt = new Date(createSessionDto.endAt);
    if (startAt >= endAt) {
      throw new BadRequestException(
        'Session start time must be before end time',
      );
    }
    const conflict = await this.sessionRepo
      .createQueryBuilder('session')
      .where('session.startAt < :endAt', { endAt })
      .andWhere('session.endAt > :startAt', { startAt })
      .getOne();
    if (conflict) {
      throw new BadRequestException(
        'Session time conflicts with another session',
      );
    }
    const session = this.sessionRepo.create({
      ...createSessionDto,
      workshopId,
    });
    return await this.sessionRepo.save(session);
  }

  async enrollWorkshop(userId: ICurrentUser['id'], workshopId: string) {
    return this.dataSource.transaction(async (manager) => {
      const workshop = await manager.findOne(Workshop, {
        where: { id: workshopId },
      });
      if (!workshop) throw new NotFoundException('workshop not found');
      if (workshop.status !== WorkshopStatus.PUBLISHED)
        throw new BadRequestException('workshop is not published');
      const studentsCount = await manager.count(Enrollment, {
        where: { workshopId },
      });
      if (studentsCount >= workshop.capacity)
        throw new ConflictException('workshop capacity is full');
      if (
        await manager.count(Enrollment, {
          where: {
            workshopId,
            studentId: userId,
            status: In([EnrollmentStatus.PENDING, EnrollmentStatus.CONFIRMED]),
          },
        })
      )
        throw new ConflictException('you already enrolled');
      const enrollment = manager.create(Enrollment, {
        studentId: userId,
        workshopId,
        status: EnrollmentStatus.CONFIRMED,
        enrolledAt: new Date(),
      });
      return await manager.save(enrollment);
    });
  }

  async getEnrollments(userId: ICurrentUser['id'], workshopId: string) {
    const workshop = await this.workshopRepo.findOneBy({ id: workshopId });
    if (!workshop || workshop.instructorId !== userId)
      throw new NotFoundException('workshop not found');
    return await this.enrollmentRepo.findBy({ workshopId });
  }
}
