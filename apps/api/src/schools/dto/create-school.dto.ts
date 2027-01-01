import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, NotContains } from 'class-validator';

const MAX_INT_32 = 2_147_483_647;

export class CreateSchoolDto {
  @ApiProperty({ example: 'Colegio León De Greiff', minLength: 1, maxLength: 150 })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  @NotContains('\0')
  name!: string;

  @ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_INT_32, example: 1 })
  @IsInt()
  @Min(1)
  @Max(MAX_INT_32)
  cityId!: number;
}
