import { Module } from '@nestjs/common';
import { BooksController } from './books.controller.js';
import { BooksRepository } from './books.repository.js';
import { BooksService } from './books.service.js';
import { PrismaBooksRepository } from './prisma-books.repository.js';

@Module({
  controllers: [BooksController],
  providers: [BooksService, { provide: BooksRepository, useClass: PrismaBooksRepository }],
  exports: [BooksRepository],
})
export class BooksModule {}
