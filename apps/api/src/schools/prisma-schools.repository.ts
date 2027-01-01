import { Injectable } from '@nestjs/common';
import { PrismaDatabase } from '../prisma/db.js';
import { School } from './entities/school.entity.js';
import type {
  CreateSchoolResult,
  FindAllSchoolsParams,
  FindAllSchoolsResult,
  SchoolsRepository,
  UpdateSchoolResult,
} from './schools.repository.js';

@Injectable()
export class PrismaSchoolsRepository implements SchoolsRepository {
  constructor(private readonly prisma: PrismaDatabase) {}

  private get schools() {
    return this.prisma.client.orm.public.School;
  }

  async findAll({
    skip,
    take,
    search,
    cityId,
    sortBy,
    sortOrder,
  }: FindAllSchoolsParams): Promise<FindAllSchoolsResult> {
    let baseQuery = this.schools;

    if (cityId !== undefined) {
      baseQuery = baseQuery.where((school) => school.cityId.eq(cityId));
    }

    if (search) {
      baseQuery = baseQuery.where((school) => school.name.ilike(`%${search}%`));
    }

    const orderedQuery = baseQuery.orderBy((school) => {
      const column =
        sortBy === 'id' ? school.id : sortBy === 'cityId' ? school.cityId : school.name;
      return sortOrder === 'desc' ? column.desc() : column.asc();
    });

    const [rows, total] = await Promise.all([
      orderedQuery.select('id', 'name', 'cityId').limit(take).offset(skip).all(),
      baseQuery.count(),
    ]);

    return {
      items: rows.map((row) => new School(row)),
      total: Number(total),
    };
  }

  async findOne(id: number): Promise<School | null> {
    const row = await this.schools.whereUnique({ id }).select('id', 'name', 'cityId').first();
    return row === null ? null : new School(row);
  }

  async create(data: { name: string; cityId: number }): Promise<CreateSchoolResult> {
    try {
      const row = await this.schools.select('id', 'name', 'cityId').create(data);
      return new School(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name-in-city';
      if (hasSqlState(error, '23503')) return 'city-not-found';
      throw error;
    }
  }

  async update(id: number, data: { name?: string; cityId?: number }): Promise<UpdateSchoolResult> {
    try {
      const row = await this.schools.where({ id }).select('id', 'name', 'cityId').updateFirst(data);
      return row === null ? null : new School(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name-in-city';
      if (hasSqlState(error, '23503')) return 'city-not-found';
      throw error;
    }
  }

  async remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'> {
    try {
      const row = await this.schools.where({ id }).select('id').deleteFirst();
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
