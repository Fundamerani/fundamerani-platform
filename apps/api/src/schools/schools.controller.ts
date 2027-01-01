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
import { CreateSchoolDto } from './dto/create-school.dto.js';
import { ListSchoolsQueryDto } from './dto/list-schools-query.dto.js';
import { SchoolIdDto } from './dto/school-id.dto.js';
import { SchoolResponseDto } from './dto/school-response.dto.js';
import { UpdateSchoolDto } from './dto/update-school.dto.js';
import { SchoolsService } from './schools.service.js';

@ApiTags('schools')
@Controller('schools')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

  @Post()
  @ApiCreatedResponse({ type: SchoolResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid school payload' })
  @ApiNotFoundResponse({ description: 'City not found' })
  @ApiConflictResponse({
    description: 'School name already exists in the selected city',
  })
  create(@Body() dto: CreateSchoolDto): Promise<SchoolResponseDto> {
    return this.schoolsService.create(dto);
  }

  @Get()
  @ApiPaginatedResponse(SchoolResponseDto)
  @ApiBadRequestResponse({ description: 'Invalid pagination or filter query' })
  findAll(@Query() query: ListSchoolsQueryDto): Promise<PaginatedResponseDto<SchoolResponseDto>> {
    return this.schoolsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: SchoolResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid school ID' })
  @ApiNotFoundResponse({ description: 'School not found' })
  findOne(@Param() { id }: SchoolIdDto): Promise<SchoolResponseDto> {
    return this.schoolsService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: SchoolResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid school ID or payload' })
  @ApiNotFoundResponse({ description: 'School or city not found' })
  @ApiConflictResponse({
    description: 'School name already exists in the selected city',
  })
  update(@Param() { id }: SchoolIdDto, @Body() dto: UpdateSchoolDto): Promise<SchoolResponseDto> {
    return this.schoolsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid school ID' })
  @ApiNotFoundResponse({ description: 'School not found' })
  @ApiConflictResponse({ description: 'School is referenced by students' })
  remove(@Param() { id }: SchoolIdDto): Promise<void> {
    return this.schoolsService.remove(id);
  }
}
