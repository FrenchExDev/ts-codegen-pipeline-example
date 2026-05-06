import { Entity, Field } from '../attributes.js';

@Entity({ kind: 'entity', name: 'product', table: 'products', module: 'shop' })
export class Product {
  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })
  id!: string;

  @Field({ kind: 'field', name: 'name', type: 'string' })
  name!: string;

  @Field({ kind: 'field', name: 'price', type: 'number' })
  price!: number;
}
