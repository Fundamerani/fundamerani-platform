import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiPaginatedResponse,
  type PaginatedResponseDto,
} from '../common/dto/paginated-response.dto.js';
import { CitiesService } from './cities.service.js';
import { CityIdDto } from './dto/city-id.dto.js';
import { CityResponseDto } from './dto/city-response.dto.js';
import { CreateCityDto } from './dto/create-city.dto.js';
import { ListCitiesQueryDto } from './dto/list-cities-query.dto.js';
import { UpdateCityDto } from './dto/update-city.dto.js';

@ApiTags('cities')
@Controller('cities')
export class CitiesController {
  constructor(private readonly citiesService: CitiesService) {}

  @Post()
  @ApiCreatedResponse({ type: CityResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid city name or unexpected fields',
  })
  @ApiConflictResponse({ description: 'City name already exists' })
  create(@Body() { name }: CreateCityDto): Promise<CityResponseDto> {
    return this.citiesService.create(name);
  }

  @Get()
  @ApiPaginatedResponse(CityResponseDto)
  @ApiBadRequestResponse({ description: 'Invalid pagination or filter query' })
  findAll(@Query() query: ListCitiesQueryDto): Promise<PaginatedResponseDto<CityResponseDto>> {
    return this.citiesService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: CityResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid city ID' })
  @ApiNotFoundResponse({ description: 'City not found' })
  findOne(@Param() { id }: CityIdDto): Promise<CityResponseDto> {
    return this.citiesService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: CityResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid city ID, city name or unexpected fields',
  })
  @ApiNotFoundResponse({ description: 'City not found' })
  @ApiConflictResponse({ description: 'City name already exists' })
  update(@Param() { id }: CityIdDto, @Body() { name }: UpdateCityDto): Promise<CityResponseDto> {
    return this.citiesService.update(id, name);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid city ID' })
  @ApiNotFoundResponse({ description: 'City not found' })
  @ApiConflictResponse({
    description: 'City is referenced by schools or students',
  })
  remove(@Param() { id }: CityIdDto): Promise<void> {
    return this.citiesService.remove(id);
  }
}
