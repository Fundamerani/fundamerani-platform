import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, NotContains } from 'class-validator';

const MAX_INT_32 = 2_147_483_647;

export class PublicSchoolsQueryDto {
  @ApiProperty({
    type: 'integer',
    minimum: 1,
    maximum: MAX_INT_32,
    example: 1,
    description: 'ID de la ciudad seleccionada en el formulario de registro',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value !== '' && !/\D/.test(value) ? Number(value) : value,
  )
  @IsInt()
  @Min(1)
  @Max(MAX_INT_32)
  cityId!: number;

  @ApiPropertyOptional({
    maxLength: 150,
    example: 'León',
    description: 'Filtro opcional por nombre de colegio dentro de la ciudad',
  })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(150)
  @NotContains('\0')
  search?: string;
}
