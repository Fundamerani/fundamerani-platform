import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

const MAX_CITY_ID = 2_147_483_647;

export class CityIdDto {
  @ApiProperty({
    type: 'integer',
    minimum: 1,
    maximum: MAX_CITY_ID,
    example: 1,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value !== '' && !/\D/.test(value)
      ? Number(value)
      : value,
  )
  @IsInt()
  @Min(1)
  @Max(MAX_CITY_ID)
  id!: number;
}
