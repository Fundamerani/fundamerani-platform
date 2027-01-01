import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { SchoolsController } from '../src/schools/schools.controller.js';
import { SchoolsRepository } from '../src/schools/schools.repository.js';
import { SchoolsService } from '../src/schools/schools.service.js';
import { InMemorySchoolsRepository } from '../src/schools/schools.service.spec.js';

describe('Schools (e2e)', () => {
  let app: INestApplication;
  let repo: InMemorySchoolsRepository;

  beforeAll(async () => {
    repo = new InMemorySchoolsRepository();

    const moduleRef = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      controllers: [SchoolsController],
      providers: [SchoolsService, { provide: SchoolsRepository, useValue: repo }],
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
    repo.seedCities([1, 2]);
    repo.seed([
      { id: 1, name: 'Colegio León De Greiff', cityId: 1 },
      { id: 2, name: 'Instituto Técnico', cityId: 1 },
      { id: 3, name: 'Colegio Santa Teresa', cityId: 2 },
    ]);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /schools', () => {
    it('201: crea un colegio válido y hace trim al nombre', async () => {
      const res = await request(app.getHttpServer())
        .post('/schools')
        .send({ name: '  Nuevo Colegio  ', cityId: 1 })
        .expect(201);

      expect(res.body).toEqual({
        id: 4,
        name: 'Nuevo Colegio',
        cityId: 1,
      });
    });

    it('201: permite crear un colegio con nombre repetido en otra ciudad', async () => {
      await request(app.getHttpServer())
        .post('/schools')
        .send({ name: 'Colegio León De Greiff', cityId: 2 })
        .expect(201);
    });

    it('409: rechaza un colegio duplicado en la misma ciudad', async () => {
      await request(app.getHttpServer())
        .post('/schools')
        .send({ name: 'Colegio León De Greiff', cityId: 1 })
        .expect(409);
    });

    it('404: rechaza si la ciudad no existe', async () => {
      await request(app.getHttpServer())
        .post('/schools')
        .send({ name: 'Colegio Sin Ciudad', cityId: 999 })
        .expect(404);
    });

    it('400: rechaza payload inválido o propiedades extra', async () => {
      await request(app.getHttpServer())
        .post('/schools')
        .send({ name: '   ', cityId: 1 })
        .expect(400);

      await request(app.getHttpServer())
        .post('/schools')
        .send({ name: 'Válido', cityId: 'abc', extra: true })
        .expect(400);
    });
  });

  describe('GET /schools', () => {
    it('200: filtra por cityId para el dropdown del formulario de registro', async () => {
      const res = await request(app.getHttpServer())
        .get('/schools')
        .query({ cityId: 1, page: 1, pageSize: 50, sortBy: 'name', sortOrder: 'asc' })
        .expect(200);

      expect(res.body.meta).toEqual({
        page: 1,
        pageSize: 50,
        total: 2,
        totalPages: 1,
      });
      expect(res.body.data).toEqual([
        { id: 1, name: 'Colegio León De Greiff', cityId: 1 },
        { id: 2, name: 'Instituto Técnico', cityId: 1 },
      ]);
    });

    it('400: rechaza un cityId negativo o no numérico', async () => {
      await request(app.getHttpServer()).get('/schools').query({ cityId: -5 }).expect(400);

      await request(app.getHttpServer()).get('/schools').query({ cityId: 'calarca' }).expect(400);
    });
  });

  describe('GET /schools/:id', () => {
    it('200: obtiene un colegio por id', async () => {
      const res = await request(app.getHttpServer()).get('/schools/1').expect(200);

      expect(res.body).toEqual({
        id: 1,
        name: 'Colegio León De Greiff',
        cityId: 1,
      });
    });

    it('404: si el colegio no existe', async () => {
      await request(app.getHttpServer()).get('/schools/999').expect(404);
    });

    it('400: si el id no es entero positivo', async () => {
      await request(app.getHttpServer()).get('/schools/abc').expect(400);
    });
  });

  describe('PATCH /schools/:id', () => {
    it('200: actualiza parcialmente un colegio', async () => {
      const res = await request(app.getHttpServer())
        .patch('/schools/1')
        .send({ name: 'Colegio León De Greiff Sede Principal' })
        .expect(200);

      expect(res.body).toEqual({
        id: 1,
        name: 'Colegio León De Greiff Sede Principal',
        cityId: 1,
      });
    });

    it('409: rechaza si el cambio provoca duplicado en la ciudad destino', async () => {
      await request(app.getHttpServer())
        .patch('/schools/2')
        .send({ name: 'Colegio León De Greiff' })
        .expect(409);
    });
  });

  describe('DELETE /schools/:id', () => {
    it('204: elimina un colegio sin estudiantes', async () => {
      await request(app.getHttpServer()).delete('/schools/1').expect(204);
      await request(app.getHttpServer()).get('/schools/1').expect(404);
    });

    it('409: rechaza eliminar un colegio con estudiantes asociados', async () => {
      repo.markInUse(1);
      await request(app.getHttpServer()).delete('/schools/1').expect(409);
    });
  });
});
