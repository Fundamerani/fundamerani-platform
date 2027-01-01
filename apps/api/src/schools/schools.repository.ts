import type { SortOrder } from '../common/dto/pagination-query.dto.js';
import type { SchoolSortField } from './dto/list-schools-query.dto.js';
import type { School } from './entities/school.entity.js';

export interface FindAllSchoolsParams {
  skip: number;
  take: number;
  search?: string;
  cityId?: number;
  sortBy: SchoolSortField;
  sortOrder: SortOrder;
}

export interface FindAllSchoolsResult {
  items: School[];
  total: number;
}

export type CreateSchoolResult = School | 'duplicate-name-in-city' | 'city-not-found';

export type UpdateSchoolResult = School | 'duplicate-name-in-city' | 'city-not-found' | null;

export abstract class SchoolsRepository {
  abstract findAll(params: FindAllSchoolsParams): Promise<FindAllSchoolsResult>;
  abstract findOne(id: number): Promise<School | null>;
  abstract create(data: { name: string; cityId: number }): Promise<CreateSchoolResult>;
  abstract update(
    id: number,
    data: { name?: string; cityId?: number },
  ): Promise<UpdateSchoolResult>;
  abstract remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'>;
}
