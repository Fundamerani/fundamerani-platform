import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { BooksModule } from '../books/books.module.js';
import { CitiesModule } from '../cities/cities.module.js';
import { SchoolsModule } from '../schools/schools.module.js';
import { PublicCatalogsController } from './public-catalogs.controller.js';
import { PublicCatalogsService } from './public-catalogs.service.js';

@Module({
  imports: [
    CacheModule.register(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    CitiesModule,
    SchoolsModule,
    BooksModule,
  ],
  controllers: [PublicCatalogsController],
  providers: [PublicCatalogsService],
})
export class PublicCatalogsModule {}
