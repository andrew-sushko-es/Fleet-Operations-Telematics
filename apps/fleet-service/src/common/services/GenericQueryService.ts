import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { GenericFilterDto } from '../dto/generic-filter.dto.js';

export class GenericQueryService {
  async filterWithPagination<T extends ObjectLiteral>(
    query: SelectQueryBuilder<T>,
    params: GenericFilterDto,
    applyCustomFilters?: (
      query: SelectQueryBuilder<T>,
    ) => SelectQueryBuilder<T>,
  ) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;

    if (typeof applyCustomFilters === 'function') {
      applyCustomFilters(query);
    }

    query.skip((page - 1) * limit).take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
