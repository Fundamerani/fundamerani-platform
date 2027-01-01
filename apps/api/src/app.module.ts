import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CitiesModule } from './cities/cities.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [CitiesModule, PrismaModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
