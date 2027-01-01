import { Module } from '@nestjs/common';
import { PrismaSchoolsRepository } from './prisma-schools.repository.js';
import { SchoolsController } from './schools.controller.js';
import { SchoolsRepository } from './schools.repository.js';
import { SchoolsService } from './schools.service.js';

@Module({
  controllers: [SchoolsController],
  providers: [SchoolsService, { provide: SchoolsRepository, useClass: PrismaSchoolsRepository }],
})
export class SchoolsModule {}
