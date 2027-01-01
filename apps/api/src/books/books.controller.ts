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
import { BooksService } from './books.service.js';
import { BookIdDto } from './dto/book-id.dto.js';
import { BookResponseDto } from './dto/book-response.dto.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @ApiCreatedResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid book payload' })
  @ApiConflictResponse({ description: 'Book name already exists' })
  create(@Body() dto: CreateBookDto): Promise<BookResponseDto> {
    return this.booksService.create(dto);
  }

  @Get()
  @ApiPaginatedResponse(BookResponseDto)
  @ApiBadRequestResponse({ description: 'Invalid pagination or filter query' })
  findAll(@Query() query: ListBooksQueryDto): Promise<PaginatedResponseDto<BookResponseDto>> {
    return this.booksService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid book ID' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  findOne(@Param() { id }: BookIdDto): Promise<BookResponseDto> {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid book ID or payload' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiConflictResponse({ description: 'Book name already exists' })
  update(@Param() { id }: BookIdDto, @Body() dto: UpdateBookDto): Promise<BookResponseDto> {
    return this.booksService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid book ID' })
  @ApiNotFoundResponse({ description: 'Book not found' })
  @ApiConflictResponse({ description: 'Book is referenced by students' })
  remove(@Param() { id }: BookIdDto): Promise<void> {
    return this.booksService.remove(id);
  }
}
