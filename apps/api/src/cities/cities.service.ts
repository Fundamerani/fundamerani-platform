import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CitiesRepository } from './cities.repository.js';
import type { City } from './entities/city.entity.js';

@Injectable()
export class CitiesService {
  constructor(private readonly cities: CitiesRepository) {}

  async create(name: string): Promise<City> {
    const city = await this.cities.create(name);
    if (city === 'duplicate-name')
      throw new ConflictException('City name already exists');
    return city;
  }

  findAll(): Promise<City[]> {
    return this.cities.findAll();
  }

  async findOne(id: number): Promise<City> {
    const city = await this.cities.findOne(id);
    if (city === null) throw new NotFoundException('City not found');
    return city;
  }

  async update(id: number, name: string): Promise<City> {
    const city = await this.cities.update(id, name);
    if (city === null) throw new NotFoundException('City not found');
    if (city === 'duplicate-name')
      throw new ConflictException('City name already exists');
    return city;
  }

  async remove(id: number): Promise<void> {
    const result = await this.cities.remove(id);
    if (result === 'not-found') throw new NotFoundException('City not found');
    if (result === 'in-use') {
      throw new ConflictException('City is referenced by schools or students');
    }
  }
}
