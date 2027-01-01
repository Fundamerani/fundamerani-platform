import { ConflictException, NotFoundException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import {
  BooksRepository,
  type CreateBookResult,
  type FindAllBooksParams,
  type FindAllBooksResult,
  type UpdateBookResult,
} from './books.repository.js';
import { BooksService } from './books.service.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { Book } from './entities/book.entity.js';

export class InMemoryBooksRepository extends BooksRepository {
  private readonly items = new Map<number, Book>();
  private readonly inUseIds = new Set<number>();
  private nextId = 1;

  seed(entries: Array<{ id: number; name: string; isActive: boolean }>): void {
    this.items.clear();
    this.inUseIds.clear();
    this.nextId = 1;
    for (const entry of entries) {
      this.items.set(entry.id, new Book(entry));
      if (entry.id >= this.nextId) this.nextId = entry.id + 1;
    }
  }

  markInUse(id: number): void {
    this.inUseIds.add(id);
  }

  async findAll({
    skip,
    take,
    search,
    isActive,
    sortBy,
    sortOrder,
  }: FindAllBooksParams): Promise<FindAllBooksResult> {
    let list = Array.from(this.items.values());

    if (isActive !== undefined) {
      list = list.filter((b) => b.isActive === isActive);
    }

    if (search) {
      const term = search.toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(term));
    }

    list.sort((a, b) => {
      const cmp = sortBy === 'id' ? a.id - b.id : a.name.localeCompare(b.name);
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    return {
      items: list.slice(skip, skip + take),
      total: list.length,
    };
  }

  async findOne(id: number): Promise<Book | null> {
    return this.items.get(id) ?? null;
  }

  async create(data: { name: string; isActive?: boolean }): Promise<CreateBookResult> {
    const exists = Array.from(this.items.values()).some((b) => b.name === data.name);
    if (exists) return 'duplicate-name';

    const book = new Book({
      id: this.nextId++,
      name: data.name,
      isActive: data.isActive ?? true,
    });
    this.items.set(book.id, book);
    return book;
  }

  async update(id: number, data: { name?: string; isActive?: boolean }): Promise<UpdateBookResult> {
    const existing = this.items.get(id);
    if (!existing) return null;

    if (data.name !== undefined) {
      const duplicate = Array.from(this.items.values()).some(
        (b) => b.id !== id && b.name === data.name,
      );
      if (duplicate) return 'duplicate-name';
    }

    const updated = new Book({
      id,
      name: data.name ?? existing.name,
      isActive: data.isActive ?? existing.isActive,
    });
    this.items.set(id, updated);
    return updated;
  }

  async remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'> {
    if (!this.items.has(id)) return 'not-found';
    if (this.inUseIds.has(id)) return 'in-use';
    this.items.delete(id);
    return 'deleted';
  }
}

describe('BooksService', () => {
  let repo: InMemoryBooksRepository;
  let service: BooksService;
  const eventEmitter = {
    emit: vi.fn(),
  } as unknown as EventEmitter2;
  beforeEach(() => {
    repo = new InMemoryBooksRepository();
    service = new BooksService(repo, eventEmitter);
  });

  describe('create', () => {
    it('crea un libro activo por defecto', async () => {
      const book = await service.create({ name: 'Thinkers' });
      expect(book).toEqual({ id: 1, name: 'Thinkers', isActive: true });
    });

    it('permite crear un libro inicialmente inactivo', async () => {
      const book = await service.create({ name: 'Masters', isActive: false });
      expect(book).toEqual({ id: 1, name: 'Masters', isActive: false });
    });

    it('lanza ConflictException si el nombre ya existe', async () => {
      await service.create({ name: 'Thinkers' });
      await expect(service.create({ name: 'Thinkers' })).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      repo.seed([
        { id: 1, name: 'Thinkers', isActive: true },
        { id: 2, name: 'Mindrawers', isActive: true },
        { id: 3, name: 'Talkers', isActive: false },
      ]);
    });

    it('filtra únicamente libros activos cuando isActive=true', async () => {
      const query = Object.assign(new ListBooksQueryDto(), { isActive: true });
      const result = await service.findAll(query);

      expect(result.meta.total).toBe(2);
      expect(result.data).toEqual([
        { id: 2, name: 'Mindrawers', isActive: true },
        { id: 1, name: 'Thinkers', isActive: true },
      ]);
    });

    it('devuelve todos los libros cuando no se envía isActive', async () => {
      const query = new ListBooksQueryDto();
      const result = await service.findAll(query);
      expect(result.meta.total).toBe(3);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      repo.seed([
        { id: 1, name: 'Thinkers', isActive: true },
        { id: 2, name: 'Mindrawers', isActive: true },
      ]);
    });

    it('permite activar o desactivar un libro sin cambiar su nombre', async () => {
      const updated = await service.update(1, { isActive: false });
      expect(updated).toEqual({ id: 1, name: 'Thinkers', isActive: false });
    });

    it('lanza ConflictException si el nuevo nombre choca con otro libro', async () => {
      await expect(service.update(1, { name: 'Mindrawers' })).rejects.toThrow(ConflictException);
    });

    it('lanza NotFoundException si el libro no existe', async () => {
      await expect(service.update(99, { isActive: false })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('elimina un libro sin estudiantes asociados', async () => {
      repo.seed([{ id: 1, name: 'Thinkers', isActive: true }]);
      await expect(service.remove(1)).resolves.toBeUndefined();
      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });

    it('lanza ConflictException si está asociado a estudiantes', async () => {
      repo.seed([{ id: 1, name: 'Thinkers', isActive: true }]);
      repo.markInUse(1);
      await expect(service.remove(1)).rejects.toThrow(ConflictException);
    });

    it('lanza NotFoundException si el libro no existe', async () => {
      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
    });
  });
});
