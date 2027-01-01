export class School {
  readonly id: number;
  readonly name: string;
  readonly cityId: number;

  constructor(props: { id: number; name: string; cityId: number }) {
    this.id = props.id;
    this.name = props.name;
    this.cityId = props.cityId;
  }
}
