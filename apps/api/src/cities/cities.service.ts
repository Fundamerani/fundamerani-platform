import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../common/dto/paginated-response.dto.js';
import { CitiesRepository } from './cities.repository.js';
import type { ListCitiesQueryDto } from './dto/list-cities-query.dto.js';
import type { City } from './entities/city.entity.js';

@Injectable()
export class CitiesService {
  constructor(
    private readonly cities: CitiesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(name: string): Promise<City> {
    const city = await this.cities.create(name);
    if (city === 'duplicate-name') throw new ConflictException('City name already exists');
    this.eventEmitter.emit('catalog.changed');
    return city;
  }

  async findAll(query: ListCitiesQueryDto): Promise<PaginatedResponseDto<City>> {
    const { items, total } = await this.cities.findAll({
      skip: query.skip,
      take: query.take,
      search: query.search,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });

    return createPaginatedResponse(items, total, query.page, query.pageSize);
  }

  async findOne(id: number): Promise<City> {
    const city = await this.cities.findOne(id);
    if (city === null) throw new NotFoundException('City not found');
    return city;
  }

  async update(id: number, name: string): Promise<City> {
    const city = await this.cities.update(id, name);
    if (city === null) throw new NotFoundException('City not found');
    if (city === 'duplicate-name') throw new ConflictException('City name already exists');
    this.eventEmitter.emit('catalog.changed');
    return city;
  }

  async remove(id: number): Promise<void> {
    const result = await this.cities.remove(id);
    if (result === 'not-found') throw new NotFoundException('City not found');
    if (result === 'in-use') {
      throw new ConflictException('City is referenced by schools or students');
    }
    this.eventEmitter.emit('catalog.changed');
  }
}
