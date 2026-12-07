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
    const { page, limit } = params;

    if (typeof applyCustomFilters === 'function') {
      applyCustomFilters(query);
    }
    if (page && limit) {
      query.skip((page - 1) * limit).take(limit);
    }

    const [data, total] = await query.getManyAndCount();
    return {
      data,
      meta: {
        page: page ?? 1,
        limit: limit ?? total,
        total,
        totalPages: limit ? Math.ceil(total / limit) : 1,
      },
    };
  }
}
