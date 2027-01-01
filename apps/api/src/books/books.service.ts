import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../common/dto/paginated-response.dto.js';
import { BooksRepository } from './books.repository.js';
import type { CreateBookDto } from './dto/create-book.dto.js';
import type { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import type { UpdateBookDto } from './dto/update-book.dto.js';
import type { Book } from './entities/book.entity.js';

@Injectable()
export class BooksService {
  constructor(
    private readonly books: BooksRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateBookDto): Promise<Book> {
    const result = await this.books.create(dto);
    if (result === 'duplicate-name') {
      throw new ConflictException('Book name already exists');
    }
    this.eventEmitter.emit('catalog.changed');
    return result;
  }

  async findAll(query: ListBooksQueryDto): Promise<PaginatedResponseDto<Book>> {
    const { items, total } = await this.books.findAll({
      skip: query.skip,
      take: query.take,
      search: query.search,
      isActive: query.isActive,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });

    return createPaginatedResponse(items, total, query.page, query.pageSize);
  }

  async findOne(id: number): Promise<Book> {
    const book = await this.books.findOne(id);
    if (book === null) throw new NotFoundException('Book not found');
    return book;
  }

  async update(id: number, dto: UpdateBookDto): Promise<Book> {
    if (dto.name === undefined && dto.isActive === undefined) {
      return this.findOne(id);
    }

    const result = await this.books.update(id, dto);
    if (result === null) throw new NotFoundException('Book not found');
    if (result === 'duplicate-name') {
      throw new ConflictException('Book name already exists');
    }
    this.eventEmitter.emit('catalog.changed');
    return result;
  }

  async remove(id: number): Promise<void> {
    const result = await this.books.remove(id);
    if (result === 'not-found') throw new NotFoundException('Book not found');
    if (result === 'in-use') {
      throw new ConflictException('Book is referenced by students');
    }
    this.eventEmitter.emit('catalog.changed');
  }
}
