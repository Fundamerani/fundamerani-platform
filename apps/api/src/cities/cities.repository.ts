import type { SortOrder } from '../common/dto/pagination-query.dto.js';
import type { CitySortField } from './dto/list-cities-query.dto.js';
import type { City } from './entities/city.entity.js';

export interface FindAllCitiesParams {
  skip: number;
  take: number;
  search?: string;
  sortBy: CitySortField;
  sortOrder: SortOrder;
}

export interface FindAllCitiesResult {
  items: City[];
  total: number;
}

export abstract class CitiesRepository {
  abstract findAll(params: FindAllCitiesParams): Promise<FindAllCitiesResult>;
  abstract findOne(id: number): Promise<City | null>;
  abstract create(name: string): Promise<City | 'duplicate-name'>;
  abstract update(id: number, name: string): Promise<City | 'duplicate-name' | null>;
  abstract remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'>;
}
