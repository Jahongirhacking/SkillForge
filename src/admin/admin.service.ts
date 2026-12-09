import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { PaginatedQuery } from '../common/interfaces/pagination-query.interface.js';
import { User } from '../users/entities/user.entity.js';
import {
  Workshop,
  WorkshopStatus,
} from '../workshops/entities/workshops.entity.js';
import { ManageWorkshopQueryDto } from './dto/manage-workshop-query.dto.js';
import { UpdateUserStatusDto } from './dto/update-user-status.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserQueryDto } from './dto/user-query.dto.js';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Workshop)
    private readonly workshopRepo: Repository<Workshop>,
  ) {}

  getUsers(userQueryDto: PaginatedQuery<UserQueryDto>) {
    return this.userRepo.find({
      where: {
        ...(userQueryDto.search
          ? { fullName: ILike(`%${userQueryDto.search}%`) }
          : {}),
        ...(userQueryDto.role ? { role: userQueryDto.role } : {}),
        ...(userQueryDto.status ? { status: userQueryDto.status } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      skip: userQueryDto.skip,
      take: userQueryDto.limit,
    });
  }

  async getUserById(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        status: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        enrollments: true,
      },
      relations: { enrollments: true },
    });
    if (!user) throw new NotFoundException('user not found');
    return user;
  }

  async updateUserStatus(
    userId: string,
    updateUserStatusDto: UpdateUserStatusDto,
    adminId: string,
  ) {
    if (userId === adminId)
      throw new ConflictException('You cannot change self-status');
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('user not found');
    const { passwordHash, ...saved } = await this.userRepo.save({
      ...user,
      status: updateUserStatusDto.status,
    });
    return saved;
  }

  async updateUser(
    userId: string,
    updateUserDto: UpdateUserDto,
    adminId: string,
  ) {
    if (userId === adminId)
      throw new ConflictException('You cannot change self-status');
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('user not found');
    const { passwordHash, ...saved } = await this.userRepo.save({
      ...user,
      ...updateUserDto,
    });
    return saved;
  }

  async getWorkshops(manageWorkshopQueryDto: ManageWorkshopQueryDto) {
    return await this.workshopRepo.find({
      select: {
        id: true,
        title: true,
        price: true,
        capacity: true,
        deletedAt: true,
      },
      withDeleted: true,
    });
  }

  async cancelWorkshop(id: string) {
    const workshop = await this.workshopRepo.findOneBy({ id });
    if (!workshop) throw new NotFoundException('workshop not found');
    return await this.workshopRepo.save({
      ...workshop,
      status: WorkshopStatus.CANCELLED,
    });
  }
}
