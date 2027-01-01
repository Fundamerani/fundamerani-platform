import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export const SCHOOL_SORT_FIELDS = ['id', 'name', 'cityId'] as const;
export type SchoolSortField = (typeof SCHOOL_SORT_FIELDS)[number];

const MAX_INT_32 = 2_147_483_647;

export class ListSchoolsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: MAX_INT_32,
    example: 1,
    description: 'Filtra los colegios pertenecientes a una ciudad específica',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value !== '' && !/\D/.test(value) ? Number(value) : value,
  )
  @IsInt()
  @Min(1)
  @Max(MAX_INT_32)
  cityId?: number;

  @ApiPropertyOptional({
    enum: SCHOOL_SORT_FIELDS,
    default: 'name',
    example: 'name',
  })
  @IsOptional()
  @IsIn(SCHOOL_SORT_FIELDS)
  override sortBy: SchoolSortField = 'name';
}
