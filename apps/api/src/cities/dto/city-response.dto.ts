import { ApiProperty } from '@nestjs/swagger';
import type { City } from '../entities/city.entity.js';

export class CityResponseDto implements City {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Bogota' })
  readonly name!: string;
}
