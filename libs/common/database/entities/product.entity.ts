import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { UserProduct } from './user-product.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column({ unique: true })
  name: string; // e.g., "MySentry", "DrNoor"

  @Column({ nullable: true })
  description?: string;

  @Column({ name: 'api_key', unique: true, nullable: true })
  apiKey?: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => UserProduct, (up) => up.product)
  userProducts: UserProduct[];
}
