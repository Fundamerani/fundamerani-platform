import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, NotContains } from 'class-validator';

export class PublicCitiesQueryDto {
  @ApiPropertyOptional({
    maxLength: 100,
    example: 'Bog',
    description: 'Filtro opcional por nombre de ciudad',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  @NotContains('\0')
  search?: string;
}
