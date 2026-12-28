import { Module } from '@nestjs/common';
import { PrismaDatabase } from '../prisma/db.js';
import { CitiesService } from './cities.service.js';
import { CitiesController } from './cities.controller.js';
import { CitiesRepository } from './cities.repository.js';
import { PrismaCitiesRepository } from './prisma-cities.repository.js';

@Module({
  controllers: [CitiesController],
  providers: [
    CitiesService,
    PrismaDatabase,
    { provide: CitiesRepository, useClass: PrismaCitiesRepository },
  ],
})
export class CitiesModule {}
