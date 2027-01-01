import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CitiesModule } from './cities/cities.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { BooksModule } from './books/books.module.js';
import { SchoolsModule } from './schools/schools.module.js';

@Module({
  imports: [CitiesModule, PrismaModule, SchoolsModule, BooksModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
