import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, NotContains } from 'class-validator';

export class PublicBooksQueryDto {
  @ApiPropertyOptional({
    maxLength: 100,
    example: 'Think',
    description: 'Filtro opcional por nombre de libro activo',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  @NotContains('\0')
  search?: string;
}
