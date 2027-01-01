import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { Cache } from 'cache-manager';
import { BooksRepository } from '../books/books.repository.js';
import { CitiesRepository } from '../cities/cities.repository.js';
import { SchoolsRepository } from '../schools/schools.repository.js';
import type { PublicCatalogItemDto } from './dto/public-catalog-item.dto.js';

const CATALOG_TTL_MS = 10 * 60 * 1000; // 10 minutos
const MAX_CATALOG_ITEMS = 1000;

@Injectable()
export class PublicCatalogsService {
  private readonly trackedKeys = new Set<string>();

  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly cities: CitiesRepository,
    private readonly schools: SchoolsRepository,
    private readonly books: BooksRepository,
  ) {}

  async getCities(search?: string): Promise<PublicCatalogItemDto[]> {
    const normalizedSearch = search?.trim().toLowerCase() || '';
    const cacheKey = `public:catalogs:cities:${normalizedSearch}`;

    return this.getOrSet(cacheKey, async () => {
      const { items } = await this.cities.findAll({
        skip: 0,
        take: MAX_CATALOG_ITEMS,
        search: normalizedSearch || undefined,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      return items.map(({ id, name }) => ({ id, name }));
    });
  }

  async getSchoolsByCity(cityId: number, search?: string): Promise<PublicCatalogItemDto[]> {
    const normalizedSearch = search?.trim().toLowerCase() || '';
    const cacheKey = `public:catalogs:schools:${cityId}:${normalizedSearch}`;

    return this.getOrSet(cacheKey, async () => {
      const { items } = await this.schools.findAll({
        skip: 0,
        take: MAX_CATALOG_ITEMS,
        cityId,
        search: normalizedSearch || undefined,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      return items.map(({ id, name }) => ({ id, name }));
    });
  }

  async getActiveBooks(search?: string): Promise<PublicCatalogItemDto[]> {
    const normalizedSearch = search?.trim().toLowerCase() || '';
    const cacheKey = `public:catalogs:books:${normalizedSearch}`;

    return this.getOrSet(cacheKey, async () => {
      const { items } = await this.books.findAll({
        skip: 0,
        take: MAX_CATALOG_ITEMS,
        isActive: true,
        search: normalizedSearch || undefined,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      return items.map(({ id, name }) => ({ id, name }));
    });
  }

  @OnEvent('catalog.changed')
  async invalidateAll(): Promise<void> {
    const keys = Array.from(this.trackedKeys);
    this.trackedKeys.clear();
    await Promise.all(keys.map((key) => this.cache.del(key)));
  }

  private async getOrSet<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const cached = await this.cache.get<T>(key);
    if (cached !== undefined && cached !== null) {
      return cached;
    }

    const fresh = await loader();
    await this.cache.set(key, fresh, CATALOG_TTL_MS);
    this.trackedKeys.add(key);
    return fresh;
  }
}
