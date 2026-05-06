import { Entity, Field } from '../attributes.js';

@Entity({ kind: 'entity', name: 'order', table: 'orders', module: 'shop', lifecycle: 'OrderFsm' })
export class Order {
  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })
  id!: string;

  @Field({ kind: 'field', name: 'userId', type: 'string', ref: 'user' })
  userId!: string;

  @Field({ kind: 'field', name: 'total', type: 'number' })
  total!: number;

  @Field({ kind: 'field', name: 'status', type: 'string', stateOf: 'OrderFsm' })
  status!: string;
}
