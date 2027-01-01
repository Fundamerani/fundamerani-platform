import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

const MAX_INT_32 = 2_147_483_647;

export class SchoolIdDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: MAX_INT_32, example: 1 })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value !== '' && !/\D/.test(value) ? Number(value) : value,
  )
  @IsInt()
  @Min(1)
  @Max(MAX_INT_32)
  id!: number;
}
