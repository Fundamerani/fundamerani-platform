import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  createPaginatedResponse,
  type PaginatedResponseDto,
} from '../common/dto/paginated-response.dto.js';
import type { CreateSchoolDto } from './dto/create-school.dto.js';
import type { ListSchoolsQueryDto } from './dto/list-schools-query.dto.js';
import type { UpdateSchoolDto } from './dto/update-school.dto.js';
import type { School } from './entities/school.entity.js';
import { SchoolsRepository } from './schools.repository.js';

@Injectable()
export class SchoolsService {
  constructor(
    private readonly schools: SchoolsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateSchoolDto): Promise<School> {
    const result = await this.schools.create(dto);
    if (result === 'duplicate-name-in-city') {
      throw new ConflictException('School name already exists in the selected city');
    }
    if (result === 'city-not-found') {
      throw new NotFoundException('City not found');
    }
    this.eventEmitter.emit('catalog.changed');
    return result;
  }

  async findAll(query: ListSchoolsQueryDto): Promise<PaginatedResponseDto<School>> {
    const { items, total } = await this.schools.findAll({
      skip: query.skip,
      take: query.take,
      search: query.search,
      cityId: query.cityId,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });

    return createPaginatedResponse(items, total, query.page, query.pageSize);
  }

  async findOne(id: number): Promise<School> {
    const school = await this.schools.findOne(id);
    if (school === null) throw new NotFoundException('School not found');
    return school;
  }

  async update(id: number, dto: UpdateSchoolDto): Promise<School> {
    if (dto.name === undefined && dto.cityId === undefined) {
      return this.findOne(id);
    }

    const result = await this.schools.update(id, dto);
    if (result === null) throw new NotFoundException('School not found');
    if (result === 'duplicate-name-in-city') {
      throw new ConflictException('School name already exists in the selected city');
    }
    if (result === 'city-not-found') {
      throw new NotFoundException('City not found');
    }
    this.eventEmitter.emit('catalog.changed');
    return result;
  }

  async remove(id: number): Promise<void> {
    const result = await this.schools.remove(id);
    if (result === 'not-found') throw new NotFoundException('School not found');
    if (result === 'in-use') {
      throw new ConflictException('School is referenced by students');
    }
    this.eventEmitter.emit('catalog.changed');
  }
}
