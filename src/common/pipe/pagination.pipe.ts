import { BadRequestException, PipeTransform } from '@nestjs/common';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export class PaginationPipe implements PipeTransform {
  transform(value: { page?: string; limit?: string }) {
    const page = Number(value?.page ?? DEFAULT_PAGE);
    const limit = Number(value?.limit ?? DEFAULT_LIMIT);
    if (
      !Number.isSafeInteger(page) ||
      page <= 0 ||
      !Number.isSafeInteger(limit) ||
      limit <= 0
    )
      throw new BadRequestException('Invalid pagination');
    return {
      ...value,
      page,
      limit,
      skip: (page - 1) * limit,
    };
  }
}
