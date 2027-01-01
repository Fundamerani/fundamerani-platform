import { ApiProperty } from '@nestjs/swagger';
import type { Book } from '../entities/book.entity.js';

export class BookResponseDto implements Book {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Thinkers' })
  readonly name!: string;

  @ApiProperty({ example: true })
  readonly isActive!: boolean;
}
