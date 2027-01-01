import { ApiProperty } from '@nestjs/swagger';

export class PublicCatalogItemDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly id!: number;

  @ApiProperty({ example: 'Bogotá D.C.' })
  readonly name!: string;
}
