import { ApiProperty } from '@nestjs/swagger';
import type { School } from '../entities/school.entity.js';

export class SchoolResponseDto implements School {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Colegio León De Greiff' })
  readonly name!: string;

  @ApiProperty({ type: 'integer', example: 1 })
  readonly cityId!: number;
}
