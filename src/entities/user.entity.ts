import { Entity, Field } from '../attributes.js';

@Entity({ kind: 'entity', name: 'user', table: 'users', module: 'shop' })
export class User {
  @Field({ kind: 'field', name: 'id', type: 'string', pk: true })
  id!: string;

  @Field({ kind: 'field', name: 'email', type: 'string', unique: true })
  email!: string;

  @Field({ kind: 'field', name: 'createdAt', type: 'date' })
  createdAt!: Date;
}
