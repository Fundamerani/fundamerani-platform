import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  CitiesRepository,
  type FindAllCitiesParams,
  type FindAllCitiesResult,
} from '../src/cities/cities.repository.js';
import { CitiesModule } from '../src/cities/cities.module.js';
import { City } from '../src/cities/entities/city.entity.js';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter.js';

class InMemoryCitiesRepository extends CitiesRepository {
  private items: City[] = [];
  private nextId = 1;
  private blockedIds = new Set<number>();

  reset(): void {
    this.items = [];
    this.nextId = 1;
    this.blockedIds.clear();
  }

  markAsInUse(id: number): void {
    this.blockedIds.add(id);
  }

  async findAll({
    skip,
    take,
    search,
    sortBy,
    sortOrder,
  }: FindAllCitiesParams): Promise<FindAllCitiesResult> {
    let filtered = [...this.items];

    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter((c) => c.name.toLowerCase().includes(term));
    }

    filtered.sort((a, b) => {
      const cmp = sortBy === 'id' ? a.id - b.id : a.name.localeCompare(b.name);
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    return {
      items: filtered.slice(skip, skip + take),
      total: filtered.length,
    };
  }

  async findOne(id: number): Promise<City | null> {
    return this.items.find((c) => c.id === id) ?? null;
  }

  async create(name: string): Promise<City | 'duplicate-name'> {
    if (this.items.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      return 'duplicate-name';
    }
    const created = new City({ id: this.nextId++, name });
    this.items.push(created);
    return created;
  }

  async update(id: number, name: string): Promise<City | 'duplicate-name' | null> {
    const index = this.items.findIndex((c) => c.id === id);
    if (index === -1) return null;

    if (this.items.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) {
      return 'duplicate-name';
    }

    const updated = new City({ id, name });
    this.items[index] = updated;
    return updated;
  }

  async remove(id: number): Promise<'deleted' | 'not-found' | 'in-use'> {
    const index = this.items.findIndex((c) => c.id === id);
    if (index === -1) return 'not-found';
    if (this.blockedIds.has(id)) return 'in-use';

    this.items.splice(index, 1);
    return 'deleted';
  }
}

describe('Cities (e2e)', () => {
  let app: INestApplication;
  const memoryRepo = new InMemoryCitiesRepository();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [CitiesModule, EventEmitterModule.forRoot()],
    })
      .overrideProvider(CitiesRepository)
      .useValue(memoryRepo)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  beforeEach(() => {
    memoryRepo.reset();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /cities -> creates a city and trims whitespace (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/cities')
      .send({ name: '  Bogota  ' })
      .expect(201);

    expect(res.body).toEqual({ id: 1, name: 'Bogota' });
  });

  it('POST /cities -> rejects unexpected fields and empty name (400)', async () => {
    const res = await request(app.getHttpServer())
      .post('/cities')
      .send({ name: '', extraField: 'nope' })
      .expect(400);

    expect(res.body.errorCode).toBe('VALIDATION_ERROR');
  });

  it('POST /cities -> returns 409 on duplicate name', async () => {
    await request(app.getHttpServer()).post('/cities').send({ name: 'Medellin' }).expect(201);

    const res = await request(app.getHttpServer())
      .post('/cities')
      .send({ name: 'Medellin' })
      .expect(409);

    expect(res.body.errorCode).toBe('CONFLICT');
  });

  it('GET /cities -> supports pagination, search and sorting (200)', async () => {
    await request(app.getHttpServer()).post('/cities').send({ name: 'Cali' });
    await request(app.getHttpServer()).post('/cities').send({ name: 'Bogota' });
    await request(app.getHttpServer()).post('/cities').send({ name: 'Barranquilla' });

    const res = await request(app.getHttpServer())
      .get('/cities?page=1&pageSize=2&search=a&sortBy=name&sortOrder=asc')
      .expect(200);

    expect(res.body).toEqual({
      data: [
        { id: 3, name: 'Barranquilla' },
        { id: 2, name: 'Bogota' },
      ],
      meta: {
        total: 3,
        page: 1,
        pageSize: 2,
        totalPages: 2,
      },
    });
  });

  it('GET /cities/:id -> returns 400 on invalid id and 404 when missing', async () => {
    await request(app.getHttpServer()).get('/cities/abc').expect(400);
    await request(app.getHttpServer()).get('/cities/999').expect(404);
  });

  it('PATCH /cities/:id -> updates name and handles 404 / 409', async () => {
    await request(app.getHttpServer()).post('/cities').send({ name: 'Bogota' });
    await request(app.getHttpServer()).post('/cities').send({ name: 'Cali' });

    const updated = await request(app.getHttpServer())
      .patch('/cities/1')
      .send({ name: 'Pereira' })
      .expect(200);
    expect(updated.body).toEqual({ id: 1, name: 'Pereira' });

    await request(app.getHttpServer()).patch('/cities/1').send({ name: 'Cali' }).expect(409);

    await request(app.getHttpServer()).patch('/cities/999').send({ name: 'Pasto' }).expect(404);
  });

  it('DELETE /cities/:id -> deletes city (204) and handles 409 when in-use', async () => {
    await request(app.getHttpServer()).post('/cities').send({ name: 'Bogota' });
    memoryRepo.markAsInUse(1);

    await request(app.getHttpServer()).delete('/cities/1').expect(409);

    memoryRepo.reset();
    await request(app.getHttpServer()).post('/cities').send({ name: 'Bogota' });
    await request(app.getHttpServer()).delete('/cities/1').expect(204);
    await request(app.getHttpServer()).get('/cities/1').expect(404);
  });
});
