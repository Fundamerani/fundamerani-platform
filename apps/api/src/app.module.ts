import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CitiesModule } from './cities/cities.module.js';

@Module({
  imports: [CitiesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
