export class Book {
  readonly id: number;
  readonly name: string;
  readonly isActive: boolean;

  constructor(props: { id: number; name: string; isActive: boolean }) {
    this.id = props.id;
    this.name = props.name;
    this.isActive = props.isActive;
  }
}
