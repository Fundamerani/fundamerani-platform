import { Injectable } from '@nestjs/common';
import { PrismaDatabase } from '../prisma/db.js';
import { orderByField } from '@prisma/orm-postgres/orm-client';
import type {
  CitiesRepository,
  FindAllCitiesParams,
  FindAllCitiesResult,
} from './cities.repository.js';
import { City } from './entities/city.entity.js';

@Injectable()
export class PrismaCitiesRepository implements CitiesRepository {
  constructor(private readonly prisma: PrismaDatabase) {}

  private get cities() {
    return this.prisma.client.orm.public.City;
  }

  async findAll({
    skip,
    take,
    search,
    sortBy,
    sortOrder,
  }: FindAllCitiesParams): Promise<FindAllCitiesResult> {
    const filteredCities = search
      ? this.cities.where((city) => city.name.ilike(`%${search}%`))
      : this.cities;

    const [rows, { total }] = await Promise.all([
      filteredCities
        .orderBy(orderByField(this.cities, sortBy, sortOrder, ['id', 'name']))
        .limit(take)
        .offset(skip)
        .all(),
      filteredCities.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
    ]);

    return {
      items: rows.map((row) => new City(row)),
      total,
    };
  }

  async findOne(id: number): Promise<City | null> {
    const row = await this.cities.whereUnique({ id }).select('id', 'name').first();
    return row === null ? null : new City(row);
  }

  async create(name: string): Promise<City | 'duplicate-name'> {
    try {
      const row = await this.cities.select('id', 'name').create({ name });
      return new City(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name';
      throw error;
    }
  }

  async update(id: number, name: string): Promise<City | 'duplicate-name' | null> {
    try {
      const row = await this.cities.where({ id }).select('id', 'name').updateFirst({ name });
      return row === null ? null : new City(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name';
      throw error;
    }
  }

  async remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'> {
    try {
      const row = await this.cities.where({ id }).select('id').deleteFirst();
      return row === null ? 'not-found' : 'deleted';
    } catch (error) {
      if (hasSqlState(error, '23503')) return 'in-use';
      throw error;
    }
  }
}

function hasSqlState(error: unknown, state: string): boolean {
  while (error instanceof Error) {
    if (
      ('sqlState' in error && error.sqlState === state) ||
      ('code' in error && error.code === state)
    ) {
      return true;
    }
    error = error.cause;
  }
  return false;
}
