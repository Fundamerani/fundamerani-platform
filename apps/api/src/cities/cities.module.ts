import { Module } from '@nestjs/common';
import { CitiesService } from './cities.service.js';
import { CitiesController } from './cities.controller.js';
import { CitiesRepository } from './cities.repository.js';
import { PrismaCitiesRepository } from './prisma-cities.repository.js';

@Module({
  controllers: [CitiesController],
  providers: [CitiesService, { provide: CitiesRepository, useClass: PrismaCitiesRepository }],
  exports: [CitiesRepository],
})
export class CitiesModule {}
