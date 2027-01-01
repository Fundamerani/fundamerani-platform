import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { PublicBooksQueryDto } from './dto/public-books-query.dto.js';
import { PublicCatalogItemDto } from './dto/public-catalog-item.dto.js';
import { PublicCitiesQueryDto } from './dto/public-cities-query.dto.js';
import { PublicSchoolsQueryDto } from './dto/public-schools-query.dto.js';
import { PublicCatalogsService } from './public-catalogs.service.js';

@ApiTags('public-catalogs')
@Controller('public/catalogs')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 60, ttl: 60_000 } })
export class PublicCatalogsController {
  constructor(private readonly publicCatalogs: PublicCatalogsService) {}

  @Get('cities')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=60')
  @ApiOperation({ summary: 'Lista pública de ciudades para registro' })
  @ApiOkResponse({ type: [PublicCatalogItemDto] })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  @ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
  getCities(@Query() query: PublicCitiesQueryDto): Promise<PublicCatalogItemDto[]> {
    return this.publicCatalogs.getCities(query.search);
  }

  @Get('schools')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=60')
  @ApiOperation({ summary: 'Lista pública de colegios filtrados por ciudad' })
  @ApiOkResponse({ type: [PublicCatalogItemDto] })
  @ApiBadRequestResponse({ description: 'cityId is required and must be valid' })
  @ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
  getSchools(@Query() query: PublicSchoolsQueryDto): Promise<PublicCatalogItemDto[]> {
    return this.publicCatalogs.getSchoolsByCity(query.cityId, query.search);
  }

  @Get('books')
  @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=60')
  @ApiOperation({ summary: 'Lista pública de libros activos para registro' })
  @ApiOkResponse({ type: [PublicCatalogItemDto] })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  @ApiTooManyRequestsResponse({ description: 'Rate limit exceeded' })
  getBooks(@Query() query: PublicBooksQueryDto): Promise<PublicCatalogItemDto[]> {
    return this.publicCatalogs.getActiveBooks(query.search);
  }
}
