import type { City } from './entities/city.entity.js';

export abstract class CitiesRepository {
  abstract findAll(): Promise<City[]>;
  abstract findOne(id: number): Promise<City | null>;
  abstract create(name: string): Promise<City | 'duplicate-name'>;
  abstract update(
    id: number,
    name: string,
  ): Promise<City | 'duplicate-name' | null>;
  abstract remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'>;
}
