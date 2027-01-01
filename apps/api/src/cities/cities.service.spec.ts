import { ConflictException, NotFoundException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { CitiesRepository } from './cities.repository.js';
import { CitiesService } from './cities.service.js';
import { ListCitiesQueryDto } from './dto/list-cities-query.dto.js';

describe('CitiesService', () => {
  const repository = {
    findAll: vi.fn<CitiesRepository['findAll']>(),
    findOne: vi.fn<CitiesRepository['findOne']>(),
    create: vi.fn<CitiesRepository['create']>(),
    update: vi.fn<CitiesRepository['update']>(),
    remove: vi.fn<CitiesRepository['remove']>(),
  } satisfies CitiesRepository;

  const eventEmitter = {
    emit: vi.fn(),
  } as unknown as EventEmitter2;
  let service: CitiesService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new CitiesService(repository, eventEmitter);
  });

  it('rejects duplicate names on create and update', async () => {
    repository.create.mockResolvedValue('duplicate-name');
    repository.update.mockResolvedValue('duplicate-name');

    await expect(service.create('Bogota')).rejects.toThrow(ConflictException);
    await expect(service.update(1, 'Bogota')).rejects.toThrow(ConflictException);
  });

  it('returns not found when no city matches the ID', async () => {
    repository.findOne.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.remove.mockResolvedValue('not-found');

    await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    await expect(service.update(1, 'Bogota')).rejects.toThrow(NotFoundException);
    await expect(service.remove(1)).rejects.toThrow(NotFoundException);
  });

  it('reports a conflict when deleting a referenced city', async () => {
    repository.remove.mockResolvedValue('in-use');

    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
  it('passes pagination and filters to the repository and returns paginated data', async () => {
    const cities = [{ id: 1, name: 'Bogota' }];
    repository.findAll.mockResolvedValue({ items: cities, total: 11 });

    const query = Object.assign(new ListCitiesQueryDto(), {
      page: 2,
      pageSize: 5,
      search: 'Bogota',
      sortBy: 'name',
      sortOrder: 'desc',
    });

    await expect(service.findAll(query)).resolves.toEqual({
      data: cities,
      meta: {
        total: 11,
        page: 2,
        pageSize: 5,
        totalPages: 3,
      },
    });

    expect(repository.findAll).toHaveBeenCalledWith({
      skip: 5,
      take: 5,
      search: 'Bogota',
      sortBy: 'name',
      sortOrder: 'desc',
    });
  });
});
