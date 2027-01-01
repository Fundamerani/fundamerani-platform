import { ConflictException, NotFoundException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import { ListSchoolsQueryDto } from './dto/list-schools-query.dto.js';
import { School } from './entities/school.entity.js';
import {
  type CreateSchoolResult,
  type FindAllSchoolsParams,
  type FindAllSchoolsResult,
  SchoolsRepository,
  type UpdateSchoolResult,
} from './schools.repository.js';
import { SchoolsService } from './schools.service.js';

export class InMemorySchoolsRepository extends SchoolsRepository {
  private readonly items = new Map<number, School>();
  private readonly validCityIds = new Set<number>([1, 2]);
  private readonly inUseIds = new Set<number>();
  private nextId = 1;

  seed(entries: Array<{ id: number; name: string; cityId: number }>): void {
    this.items.clear();
    this.nextId = 1;
    for (const entry of entries) {
      this.items.set(entry.id, new School(entry));
      this.validCityIds.add(entry.cityId);
      if (entry.id >= this.nextId) this.nextId = entry.id + 1;
    }
  }

  seedCities(cityIds: number[]): void {
    this.validCityIds.clear();
    for (const id of cityIds) this.validCityIds.add(id);
  }

  markInUse(id: number): void {
    this.inUseIds.add(id);
  }

  async findAll({
    skip,
    take,
    search,
    cityId,
    sortBy,
    sortOrder,
  }: FindAllSchoolsParams): Promise<FindAllSchoolsResult> {
    let list = Array.from(this.items.values());

    if (cityId !== undefined) {
      list = list.filter((s) => s.cityId === cityId);
    }

    if (search) {
      const term = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(term));
    }

    list.sort((a, b) => {
      const cmp =
        sortBy === 'id'
          ? a.id - b.id
          : sortBy === 'cityId'
            ? a.cityId - b.cityId
            : a.name.localeCompare(b.name);
      return sortOrder === 'desc' ? -cmp : cmp;
    });

    return {
      items: list.slice(skip, skip + take),
      total: list.length,
    };
  }

  async findOne(id: number): Promise<School | null> {
    return this.items.get(id) ?? null;
  }

  async create(data: { name: string; cityId: number }): Promise<CreateSchoolResult> {
    if (!this.validCityIds.has(data.cityId)) {
      return 'city-not-found';
    }

    const existsInCity = Array.from(this.items.values()).some(
      (s) => s.cityId === data.cityId && s.name === data.name,
    );
    if (existsInCity) {
      return 'duplicate-name-in-city';
    }

    const school = new School({
      id: this.nextId++,
      name: data.name,
      cityId: data.cityId,
    });
    this.items.set(school.id, school);
    return school;
  }

  async update(id: number, data: { name?: string; cityId?: number }): Promise<UpdateSchoolResult> {
    const existing = this.items.get(id);
    if (!existing) return null;

    const targetCityId = data.cityId ?? existing.cityId;
    const targetName = data.name ?? existing.name;

    if (!this.validCityIds.has(targetCityId)) {
      return 'city-not-found';
    }

    const duplicate = Array.from(this.items.values()).some(
      (s) => s.id !== id && s.cityId === targetCityId && s.name === targetName,
    );
    if (duplicate) {
      return 'duplicate-name-in-city';
    }

    const updated = new School({
      id,
      name: targetName,
      cityId: targetCityId,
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

describe('SchoolsService', () => {
  let repo: InMemorySchoolsRepository;
  let service: SchoolsService;

  const eventEmitter = {
    emit: vi.fn(),
  } as unknown as EventEmitter2;

  beforeEach(() => {
    repo = new InMemorySchoolsRepository();
    repo.seedCities([1, 2]);
    service = new SchoolsService(repo, eventEmitter);
  });

  describe('create', () => {
    it('crea un colegio correctamente en una ciudad válida', async () => {
      const created = await service.create({
        name: 'Colegio León De Greiff',
        cityId: 1,
      });

      expect(created).toEqual({
        id: 1,
        name: 'Colegio León De Greiff',
        cityId: 1,
      });
    });

    it('permite el mismo nombre de colegio en ciudades diferentes', async () => {
      const s1 = await service.create({
        name: 'Colegio Nacional',
        cityId: 1,
      });
      const s2 = await service.create({
        name: 'Colegio Nacional',
        cityId: 2,
      });

      expect(s1.id).not.toBe(s2.id);
      expect(s1.cityId).toBe(1);
      expect(s2.cityId).toBe(2);
    });

    it('lanza ConflictException si el nombre ya existe en la misma ciudad', async () => {
      await service.create({ name: 'Colegio Nacional', cityId: 1 });

      await expect(service.create({ name: 'Colegio Nacional', cityId: 1 })).rejects.toThrow(
        ConflictException,
      );
    });

    it('lanza NotFoundException si la ciudad no existe', async () => {
      await expect(service.create({ name: 'Colegio Fantasma', cityId: 999 })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      repo.seed([
        { id: 1, name: 'Colegio León De Greiff', cityId: 1 },
        { id: 2, name: 'Instituto Calarcá', cityId: 1 },
        { id: 3, name: 'Colegio San José', cityId: 2 },
      ]);
    });

    it('filtra colegios por cityId y pagina los resultados', async () => {
      const query = Object.assign(new ListSchoolsQueryDto(), {
        cityId: 1,
        page: 1,
        pageSize: 10,
      });

      const result = await service.findAll(query);

      expect(result.meta.total).toBe(2);
      expect(result.data).toEqual([
        { id: 1, name: 'Colegio León De Greiff', cityId: 1 },
        { id: 2, name: 'Instituto Calarcá', cityId: 1 },
      ]);
    });

    it('combina el filtro por cityId con búsqueda por nombre', async () => {
      const query = Object.assign(new ListSchoolsQueryDto(), {
        cityId: 1,
        search: 'greiff',
      });

      const result = await service.findAll(query);

      expect(result.meta.total).toBe(1);
      expect(result.data[0]?.name).toBe('Colegio León De Greiff');
    });
  });

  describe('findOne', () => {
    it('devuelve el colegio si existe o lanza NotFoundException', async () => {
      repo.seed([{ id: 1, name: 'Colegio León De Greiff', cityId: 1 }]);

      await expect(service.findOne(1)).resolves.toEqual({
        id: 1,
        name: 'Colegio León De Greiff',
        cityId: 1,
      });
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      repo.seed([
        { id: 1, name: 'Colegio A', cityId: 1 },
        { id: 2, name: 'Colegio B', cityId: 1 },
        { id: 3, name: 'Colegio B', cityId: 2 },
      ]);
    });

    it('actualiza el nombre o la ciudad sin conflictos', async () => {
      const updated = await service.update(1, { name: 'Colegio A Renovado' });
      expect(updated.name).toBe('Colegio A Renovado');
    });

    it('lanza ConflictException si al moverlo de ciudad choca con un nombre existente', async () => {
      await expect(service.update(3, { cityId: 1 })).rejects.toThrow(ConflictException);
    });

    it('lanza NotFoundException si la nueva ciudad no existe', async () => {
      await expect(service.update(1, { cityId: 999 })).rejects.toThrow(NotFoundException);
    });

    it('lanza NotFoundException si el colegio no existe', async () => {
      await expect(service.update(999, { name: 'Nuevo' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('elimina el colegio cuando no está en uso', async () => {
      repo.seed([{ id: 1, name: 'Colegio Temporal', cityId: 1 }]);
      await expect(service.remove(1)).resolves.toBeUndefined();
      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });

    it('lanza ConflictException si el colegio tiene estudiantes asociados', async () => {
      repo.seed([{ id: 1, name: 'Colegio Con Estudiantes', cityId: 1 }]);
      repo.markInUse(1);

      await expect(service.remove(1)).rejects.toThrow(ConflictException);
    });

    it('lanza NotFoundException si el colegio no existe', async () => {
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
