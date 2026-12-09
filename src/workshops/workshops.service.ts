import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ILike,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { WorkshopQueryDto } from '../admin/dto/workshop-query.dto.js';
import { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import type { PaginatedQuery } from '../common/interfaces/pagination-query.interface.js';
import { Tag } from '../tags/entities/tag.entity.js';
import { UserRole } from '../users/entities/user.entity.js';
import { CreateWorkshopDto } from './dto/create-workshop.dto.js';
import { UpdateWorkshopDto } from './dto/update-workshop.dto.js';
import { Workshop, WorkshopStatus } from './entities/workshops.entity.js';

@Injectable()
export class WorkshopsService {
  constructor(
    @InjectRepository(Workshop)
    private readonly workshopRepo: Repository<Workshop>,
    @InjectRepository(Tag)
    private readonly tagRepo: Repository<Tag>,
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
    const workshop = await this.workshopRepo.findOneBy({ id });
    if (!workshop) throw new NotFoundException('workshop not found');
    return workshop;
  }

  async createWorkshop(userId: string, createWorkshopDto: CreateWorkshopDto) {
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
}
