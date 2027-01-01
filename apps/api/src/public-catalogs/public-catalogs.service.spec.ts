import { CacheModule } from '@nestjs/cache-manager';
import { Test } from '@nestjs/testing';
import { BooksRepository } from '../books/books.repository.js';
import { CitiesRepository } from '../cities/cities.repository.js';
import { SchoolsRepository } from '../schools/schools.repository.js';
import { PublicCatalogsService } from './public-catalogs.service.js';

describe('PublicCatalogsService', () => {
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

  let service: PublicCatalogsService;

  beforeEach(async () => {
    vi.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      imports: [CacheModule.register()],
      providers: [
        PublicCatalogsService,
        { provide: CitiesRepository, useValue: citiesRepo },
        { provide: SchoolsRepository, useValue: schoolsRepo },
        { provide: BooksRepository, useValue: booksRepo },
      ],
    }).compile();

    service = moduleRef.get(PublicCatalogsService);
  });

  it('devuelve ciudades ordenadas alfabéticamente y proyectadas a {id, name}', async () => {
    citiesRepo.findAll.mockResolvedValue({
      items: [
        { id: 2, name: 'Armenia' },
        { id: 1, name: 'Bogotá' },
      ],
      total: 2,
    });

    const result = await service.getCities();

    expect(result).toEqual([
      { id: 2, name: 'Armenia' },
      { id: 1, name: 'Bogotá' },
    ]);
    expect(citiesRepo.findAll).toHaveBeenCalledWith({
      skip: 0,
      take: 1000,
      search: undefined,
      sortBy: 'name',
      sortOrder: 'asc',
    });
  });

  it('filtra colegios por ciudad y oculta cityId en la respuesta pública', async () => {
    schoolsRepo.findAll.mockResolvedValue({
      items: [{ id: 10, name: 'Colegio León De Greiff', cityId: 1 }],
      total: 1,
    });

    const result = await service.getSchoolsByCity(1, '  León  ');

    expect(result).toEqual([{ id: 10, name: 'Colegio León De Greiff' }]);
    expect('cityId' in result[0]).toBe(false);
    expect(schoolsRepo.findAll).toHaveBeenCalledWith({
      skip: 0,
      take: 1000,
      cityId: 1,
      search: 'león',
      sortBy: 'name',
      sortOrder: 'asc',
    });
  });

  it('fuerza isActive=true y oculta isActive en la proyección pública de libros', async () => {
    booksRepo.findAll.mockResolvedValue({
      items: [{ id: 1, name: 'Thinkers', isActive: true }],
      total: 1,
    });

    const result = await service.getActiveBooks();

    expect(result).toEqual([{ id: 1, name: 'Thinkers' }]);
    expect('isActive' in result[0]).toBe(false);
    expect(booksRepo.findAll).toHaveBeenCalledWith({
      skip: 0,
      take: 1000,
      isActive: true,
      search: undefined,
      sortBy: 'name',
      sortOrder: 'asc',
    });
  });

  it('cachea respuestas y las invalida al ejecutar invalidateAll', async () => {
    citiesRepo.findAll.mockResolvedValue({
      items: [{ id: 1, name: 'Bogotá' }],
      total: 1,
    });

    await service.getCities();
    await service.getCities();
    expect(citiesRepo.findAll).toHaveBeenCalledTimes(1);

    await service.invalidateAll();
    await service.getCities();
    expect(citiesRepo.findAll).toHaveBeenCalledTimes(2);
  });
});
