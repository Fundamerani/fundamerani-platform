import { CacheModule } from '@nestjs/cache-manager';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { BooksRepository } from '../src/books/books.repository.js';
import { CitiesRepository } from '../src/cities/cities.repository.js';
import { PublicCatalogsController } from '../src/public-catalogs/public-catalogs.controller.js';
import { PublicCatalogsService } from '../src/public-catalogs/public-catalogs.service.js';
import { SchoolsRepository } from '../src/schools/schools.repository.js';

describe('PublicCatalogs (e2e)', () => {
  let app: INestApplication;

  const citiesRepo = {
    findAll: vi.fn<CitiesRepository['findAll']>(),
    findOne: vi.fn<CitiesRepository['findOne']>(),
    create: vi.fn<CitiesRepository['create']>(),
    update: vi.fn<CitiesRepository['update']>(),
    remove: vi.fn<CitiesRepository['remove']>(),
  } satisfies CitiesRepository;

  const schoolsRepo = {
    findAll: vi.fn<SchoolsRepository['findAll']>(),
    findOne: vi.fn<SchoolsRepository['findOne']>(),
    create: vi.fn<SchoolsRepository['create']>(),
    update: vi.fn<SchoolsRepository['update']>(),
    remove: vi.fn<SchoolsRepository['remove']>(),
  } satisfies SchoolsRepository;

  const booksRepo = {
    findAll: vi.fn<BooksRepository['findAll']>(),
    findOne: vi.fn<BooksRepository['findOne']>(),
    create: vi.fn<BooksRepository['create']>(),
    update: vi.fn<BooksRepository['update']>(),
    remove: vi.fn<BooksRepository['remove']>(),
  } satisfies BooksRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [CacheModule.register(), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }])],
      controllers: [PublicCatalogsController],
      providers: [
        PublicCatalogsService,
        { provide: CitiesRepository, useValue: citiesRepo },
        { provide: SchoolsRepository, useValue: schoolsRepo },
        { provide: BooksRepository, useValue: booksRepo },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /public/catalogs/cities incluye Cache-Control y retorna solo {id, name}', async () => {
    citiesRepo.findAll.mockResolvedValue({
      items: [{ id: 1, name: 'Calarcá' }],
      total: 1,
    });

    const res = await request(app.getHttpServer()).get('/public/catalogs/cities').expect(200);

    expect(res.headers['cache-control']).toContain('public');
    expect(res.body).toEqual([{ id: 1, name: 'Calarcá' }]);
  });

  it('GET /public/catalogs/schools exige cityId y devuelve colegios de esa ciudad', async () => {
    await request(app.getHttpServer()).get('/public/catalogs/schools').expect(400);

    schoolsRepo.findAll.mockResolvedValue({
      items: [{ id: 10, name: 'Colegio León De Greiff', cityId: 1 }],
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/public/catalogs/schools')
      .query({ cityId: 1 })
      .expect(200);

    expect(res.body).toEqual([{ id: 10, name: 'Colegio León De Greiff' }]);
  });

  it('GET /public/catalogs/books solo devuelve activos sin exponer isActive', async () => {
    booksRepo.findAll.mockResolvedValue({
      items: [{ id: 1, name: 'Thinkers', isActive: true }],
      total: 1,
    });

    const res = await request(app.getHttpServer()).get('/public/catalogs/books').expect(200);

    expect(res.body).toEqual([{ id: 1, name: 'Thinkers' }]);
  });

  it('rechaza parámetros desconocidos con 400 (forbidNonWhitelisted)', async () => {
    await request(app.getHttpServer())
      .get('/public/catalogs/books')
      .query({ isActive: 'false' })
      .expect(400);
  });

  it('rechaza métodos de escritura (POST) con 404 (solo lectura)', async () => {
    await request(app.getHttpServer())
      .post('/public/catalogs/cities')
      .send({ name: 'Hack' })
      .expect(404);
  });
});
