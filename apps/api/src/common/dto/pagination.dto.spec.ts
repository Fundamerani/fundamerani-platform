import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { createPaginatedResponse } from './paginated-response.dto.js';
import { PaginationQueryDto } from './pagination-query.dto.js';

describe('PaginationQueryDto', () => {
  it('applies default values when query is empty', async () => {
    const dto = plainToInstance(PaginationQueryDto, {});
    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.page).toBe(1);
    expect(dto.pageSize).toBe(10);
    expect(dto.sortOrder).toBe('asc');
    expect(dto.skip).toBe(0);
    expect(dto.take).toBe(10);
  });

  it('transforms valid query strings and trims search/sortBy', async () => {
    const dto = plainToInstance(PaginationQueryDto, {
      page: '3',
      pageSize: '25',
      search: '  Bogota  ',
      sortBy: ' name ',
      sortOrder: 'DESC',
    });
    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.page).toBe(3);
    expect(dto.pageSize).toBe(25);
    expect(dto.search).toBe('Bogota');
    expect(dto.sortBy).toBe('name');
    expect(dto.sortOrder).toBe('desc');
    expect(dto.skip).toBe(50);
  });

  it('rejects pageSize above 100 or invalid sortOrder', async () => {
    const dto = plainToInstance(PaginationQueryDto, {
      page: '0',
      pageSize: '101',
      sortOrder: 'random',
    });
    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe('createPaginatedResponse', () => {
  it('calculates totalPages accurately', () => {
    const result = createPaginatedResponse(['a', 'b'], 21, 1, 10);
    expect(result).toEqual({
      data: ['a', 'b'],
      meta: {
        total: 21,
        page: 1,
        pageSize: 10,
        totalPages: 3,
      },
    });
  });

  it('returns 0 totalPages when total is 0', () => {
    const result = createPaginatedResponse([], 0, 1, 10);
    expect(result.meta.totalPages).toBe(0);
  });
});
