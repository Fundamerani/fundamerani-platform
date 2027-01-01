import { Global, Module } from '@nestjs/common';
import { PrismaDatabase } from './db.js';

@Global()
@Module({
  providers: [PrismaDatabase],
  exports: [PrismaDatabase],
})
export class PrismaModule {}
