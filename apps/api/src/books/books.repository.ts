import type { SortOrder } from '../common/dto/pagination-query.dto.js';
import type { BookSortField } from './dto/list-books-query.dto.js';
import type { Book } from './entities/book.entity.js';

export interface FindAllBooksParams {
  skip: number;
  take: number;
  search?: string;
  isActive?: boolean;
  sortBy: BookSortField;
  sortOrder: SortOrder;
}

export interface FindAllBooksResult {
  items: Book[];
  total: number;
}

export type CreateBookResult = Book | 'duplicate-name';
export type UpdateBookResult = Book | 'duplicate-name' | null;

export abstract class BooksRepository {
  abstract findAll(params: FindAllBooksParams): Promise<FindAllBooksResult>;
  abstract findOne(id: number): Promise<Book | null>;
  abstract create(data: { name: string; isActive?: boolean }): Promise<CreateBookResult>;
  abstract update(
    id: number,
    data: { name?: string; isActive?: boolean },
  ): Promise<UpdateBookResult>;
  abstract remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'>;
}
