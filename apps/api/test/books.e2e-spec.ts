import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { BooksController } from '../src/books/books.controller.js';
import { BooksRepository } from '../src/books/books.repository.js';
import { BooksService } from '../src/books/books.service.js';
import { InMemoryBooksRepository } from '../src/books/books.service.spec.js';

describe('Books (e2e)', () => {
  let app: INestApplication;
  let repo: InMemoryBooksRepository;

  beforeAll(async () => {
    repo = new InMemoryBooksRepository();

    const moduleRef = await Test.createTestingModule({
      imports: [EventEmitterModule.forRoot()],
      controllers: [BooksController],
      providers: [BooksService, { provide: BooksRepository, useValue: repo }],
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
    repo.seed([
      { id: 1, name: 'Thinkers', isActive: true },
      { id: 2, name: 'Mindrawers', isActive: true },
      { id: 3, name: 'Talkers', isActive: false },
    ]);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /books', () => {
    it('201: crea un libro con trim y isActive=true por defecto', async () => {
      const res = await request(app.getHttpServer())
        .post('/books')
        .send({ name: '  Builders  ' })
        .expect(201);

      expect(res.body).toEqual({
        id: 4,
        name: 'Builders',
        isActive: true,
      });
    });

    it('409: rechaza un libro duplicado', async () => {
      await request(app.getHttpServer()).post('/books').send({ name: 'Thinkers' }).expect(409);
    });

    it('400: rechaza payload inválido', async () => {
      await request(app.getHttpServer()).post('/books').send({ name: '   ' }).expect(400);

      await request(app.getHttpServer())
        .post('/books')
        .send({ name: 'Players', isActive: 'not-a-boolean' })
        .expect(400);
    });
  });

  describe('GET /books', () => {
    it('200: filtra solo los libros activos con ?isActive=true', async () => {
      const res = await request(app.getHttpServer())
        .get('/books')
        .query({ isActive: 'true', sortBy: 'name', sortOrder: 'asc' })
        .expect(200);

      expect(res.body.meta.total).toBe(2);
      expect(res.body.data).toEqual([
        { id: 2, name: 'Mindrawers', isActive: true },
        { id: 1, name: 'Thinkers', isActive: true },
      ]);
    });

    it('400: rechaza un valor inválido en isActive', async () => {
      await request(app.getHttpServer()).get('/books').query({ isActive: 'maybe' }).expect(400);
    });
  });

  describe('GET /books/:id', () => {
    it('200: obtiene un libro por id', async () => {
      const res = await request(app.getHttpServer()).get('/books/1').expect(200);

      expect(res.body).toEqual({ id: 1, name: 'Thinkers', isActive: true });
    });

    it('404: si el libro no existe', async () => {
      await request(app.getHttpServer()).get('/books/999').expect(404);
    });
  });

  describe('PATCH /books/:id', () => {
    it('200: desactiva un libro existente', async () => {
      const res = await request(app.getHttpServer())
        .patch('/books/1')
        .send({ isActive: false })
        .expect(200);

      expect(res.body).toEqual({ id: 1, name: 'Thinkers', isActive: false });
    });

    it('409: rechaza si el nombre actualizado ya existe', async () => {
      await request(app.getHttpServer()).patch('/books/1').send({ name: 'Mindrawers' }).expect(409);
    });
  });

  describe('DELETE /books/:id', () => {
    it('204: elimina un libro sin estudiantes', async () => {
      await request(app.getHttpServer()).delete('/books/1').expect(204);
      await request(app.getHttpServer()).get('/books/1').expect(404);
    });

    it('409: rechaza eliminar un libro en uso por estudiantes', async () => {
      repo.markInUse(1);
      await request(app.getHttpServer()).delete('/books/1').expect(409);
    });
  });
});
