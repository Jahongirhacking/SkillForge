import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workshop } from '../workshops/entities/workshops.entity.js';

@Injectable()
export class InstructorService {
  constructor(
    @InjectRepository(Workshop)
    private readonly workshopRepo: Repository<Workshop>,
  ) {}

  async getWorkshops(instructorId: string) {
    return this.workshopRepo.findBy({ instructorId });
  }
}
