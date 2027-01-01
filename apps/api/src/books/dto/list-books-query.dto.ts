import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export const BOOK_SORT_FIELDS = ['id', 'name'] as const;
export type BookSortField = (typeof BOOK_SORT_FIELDS)[number];

export class ListBooksQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    type: 'boolean',
    example: true,
    description: 'Filtra por estado activo/inactivo (usar true en formulario de registro)',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    enum: BOOK_SORT_FIELDS,
    default: 'name',
    example: 'name',
  })
  @IsOptional()
  @IsIn(BOOK_SORT_FIELDS)
  override sortBy: BookSortField = 'name';
}
