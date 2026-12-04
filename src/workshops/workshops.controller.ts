import { Controller } from '@nestjs/common';
import { WorkshopsService } from './workshops.service.js';

@Controller('workshops')
export class WorkshopsController {
  constructor(private readonly workshopsService: WorkshopsService) {}
}
