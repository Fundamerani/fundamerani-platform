import type { Models } from '../../prisma/contract.d.js';

type CityFields = Pick<Models.public_City, 'id' | 'name'>;

export class City implements CityFields {
  readonly id: CityFields['id'];
  readonly name: CityFields['name'];

  constructor({ id, name }: CityFields) {
    this.id = id;
    this.name = name;
  }
}