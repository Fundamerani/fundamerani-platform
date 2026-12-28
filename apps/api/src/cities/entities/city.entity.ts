type CityFields = { id: number; name: string };

export class City {
  readonly id: number;
  readonly name: string;

  constructor({ id, name }: CityFields) {
    this.id = id;
    this.name = name;
  }
}
