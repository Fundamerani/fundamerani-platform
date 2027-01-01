import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, ApiProperty, getSchemaPath } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ type: 'integer', example: 1 })
  readonly page!: number;

  @ApiProperty({ type: 'integer', example: 20 })
  readonly pageSize!: number;

  @ApiProperty({ type: 'integer', example: 42 })
  readonly total!: number;

  @ApiProperty({ type: 'integer', example: 3 })
  readonly totalPages!: number;
}

export class PaginatedResponseDto<T> {
  @ApiProperty({ isArray: true, type: () => Object })
  readonly data!: T[];

  @ApiProperty({ type: () => PaginationMetaDto })
  readonly meta!: PaginationMetaDto;
}

export const ApiPaginatedResponse = <TModel extends Type<unknown>>(model: TModel) => {
  return applyDecorators(
    ApiExtraModels(PaginatedResponseDto, model),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginatedResponseDto) },
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(model) },
              },
            },
          },
        ],
      },
    }),
  );
};
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  pageSize: number,
): PaginatedResponseDto<T> {
  return {
    data,
    meta: {
      total,
      page,
      pageSize,
      totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
    },
  };
}
