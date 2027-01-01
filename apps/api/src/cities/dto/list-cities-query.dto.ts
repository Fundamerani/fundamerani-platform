import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export const CITY_SORT_FIELDS = ['id', 'name'] as const;
export type CitySortField = (typeof CITY_SORT_FIELDS)[number];

export class ListCitiesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: CITY_SORT_FIELDS,
    default: 'name',
    example: 'name',
  })
  @IsOptional()
  @IsIn(CITY_SORT_FIELDS)
  override sortBy: CitySortField = 'name';
}
