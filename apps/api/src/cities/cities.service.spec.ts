import { ConflictException, NotFoundException } from '@nestjs/common';
import type { CitiesRepository } from './cities.repository.js';
import { CitiesService } from './cities.service.js';

describe('CitiesService', () => {
  const repository = {
    findAll: vi.fn<CitiesRepository['findAll']>(),
    findOne: vi.fn<CitiesRepository['findOne']>(),
    create: vi.fn<CitiesRepository['create']>(),
    update: vi.fn<CitiesRepository['update']>(),
    remove: vi.fn<CitiesRepository['remove']>(),
  } satisfies CitiesRepository;
  let service: CitiesService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new CitiesService(repository);
  });

  it('rejects duplicate names on create and update', async () => {
    repository.create.mockResolvedValue('duplicate-name');
    repository.update.mockResolvedValue('duplicate-name');

    await expect(service.create('Bogota')).rejects.toThrow(ConflictException);
    await expect(service.update(1, 'Bogota')).rejects.toThrow(
      ConflictException,
    );
  });

  it('returns not found when no city matches the ID', async () => {
    repository.findOne.mockResolvedValue(null);
    repository.update.mockResolvedValue(null);
    repository.remove.mockResolvedValue('not-found');

    await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    await expect(service.update(1, 'Bogota')).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.remove(1)).rejects.toThrow(NotFoundException);
  });

  it('reports a conflict when deleting a referenced city', async () => {
    repository.remove.mockResolvedValue('in-use');

    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
});
