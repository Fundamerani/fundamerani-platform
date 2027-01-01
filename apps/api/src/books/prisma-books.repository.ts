import { Injectable } from '@nestjs/common';
import { orderByField } from '@prisma/orm-postgres/orm-client';
import { PrismaDatabase } from '../prisma/db.js';
import { Book } from './entities/book.entity.js';
import type {
  BooksRepository,
  CreateBookResult,
  FindAllBooksParams,
  FindAllBooksResult,
  UpdateBookResult,
} from './books.repository.js';

@Injectable()
export class PrismaBooksRepository implements BooksRepository {
  constructor(private readonly prisma: PrismaDatabase) {}

  private get books() {
    return this.prisma.client.orm.public.Book;
  }

  async findAll({
    skip,
    take,
    search,
    isActive,
    sortBy,
    sortOrder,
  }: FindAllBooksParams): Promise<FindAllBooksResult> {
    let baseQuery = this.books;

    if (isActive !== undefined) {
      baseQuery = baseQuery.where((book) => book.isActive.eq(isActive));
    }

    if (search) {
      baseQuery = baseQuery.where((book) => book.name.ilike(`%${search}%`));
    }

    const orderedQuery = baseQuery.orderBy(
      orderByField(this.books, sortBy, sortOrder, ['id', 'name']),
    );

    const [rows, total] = await Promise.all([
      orderedQuery.select('id', 'name', 'isActive').limit(take).offset(skip).all(),
      baseQuery.count(),
    ]);

    return {
      items: rows.map((row) => new Book(row)),
      total: Number(total),
    };
  }

  async findOne(id: number): Promise<Book | null> {
    const row = await this.books.whereUnique({ id }).select('id', 'name', 'isActive').first();
    return row === null ? null : new Book(row);
  }

  async create(data: { name: string; isActive?: boolean }): Promise<CreateBookResult> {
    try {
      const row = await this.books.select('id', 'name', 'isActive').create(data);
      return new Book(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name';
      throw error;
    }
  }

  async update(id: number, data: { name?: string; isActive?: boolean }): Promise<UpdateBookResult> {
    try {
      const row = await this.books.where({ id }).select('id', 'name', 'isActive').updateFirst(data);
      return row === null ? null : new Book(row);
    } catch (error) {
      if (hasSqlState(error, '23505')) return 'duplicate-name';
      throw error;
    }
  }

  async remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'> {
    try {
      const row = await this.books.where({ id }).select('id').deleteFirst();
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
