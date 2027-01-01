import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { CitiesController } from './cities.controller.js';
import { CitiesService } from './cities.service.js';

describe('CitiesController', () => {
  const create = vi.fn<CitiesService['create']>();
  const update = vi.fn<CitiesService['update']>();
  const findOne = vi.fn<CitiesService['findOne']>();
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [CitiesController],
      providers: [{ provide: CitiesService, useValue: { create, update, findOne } }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  beforeEach(() => vi.resetAllMocks());
  afterAll(async () => app.close());

  it('trims the name and returns the created city', async () => {
    create.mockResolvedValue({ id: 1, name: 'Bogota' });

    await request(app.getHttpServer())
      .post('/cities')
      .send({ name: ' Bogota ' })
      .expect(201, { id: 1, name: 'Bogota' });
    expect(create).toHaveBeenCalledWith('Bogota');
  });

  it.each([{}, { name: null }, { name: '  ' }, { name: 'Bogota', id: 1 }])(
    'rejects invalid update bodies: %j',
    async (body) => {
      await request(app.getHttpServer()).patch('/cities/1').send(body).expect(400);
      expect(update).not.toHaveBeenCalled();
    },
  );

  it.each(['0', '-1', '1e2', '2147483648'])('rejects invalid ID %s', async (id) => {
    await request(app.getHttpServer()).get(`/cities/${id}`).expect(400);
    expect(findOne).not.toHaveBeenCalled();
  });

  it('documents the path parameter and response models', () => {
    const document = SwaggerModule.createDocument(app, new DocumentBuilder().build());
    const response = document.paths['/cities']?.get?.responses['200'];
    const responseSchema =
      response && 'content' in response
        ? response.content?.['application/json']?.schema
        : undefined;

    expect(document.paths['/cities/{id}']?.patch?.parameters).toContainEqual(
      expect.objectContaining({ name: 'id', in: 'path', required: true }),
    );

    expect(responseSchema).toMatchObject({
      allOf: expect.arrayContaining([
        { $ref: '#/components/schemas/PaginatedResponseDto' },
        {
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/CityResponseDto' },
            },
          },
        },
      ]),
    });
    expect(document.components?.schemas?.UpdateCityDto).toMatchObject({
      required: ['name'],
    });
  });
});
