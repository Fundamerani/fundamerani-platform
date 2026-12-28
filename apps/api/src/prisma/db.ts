import 'dotenv/config';
import { Injectable, type OnApplicationShutdown } from '@nestjs/common';
import postgres, { type PostgresClient } from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

@Injectable()
export class PrismaDatabase implements OnApplicationShutdown {
  private database?: PostgresClient<Contract>;

  get client(): PostgresClient<Contract> {
    if (!this.database) {
      const url = process.env.DATABASE_URL;
      if (!url)
        throw new Error('DATABASE_URL is required to connect to PostgreSQL');
      this.database = postgres({ contract, url });
    }
    return this.database;
  }

  async onApplicationShutdown(): Promise<void> {
    await this.database?.close();
  }
}
