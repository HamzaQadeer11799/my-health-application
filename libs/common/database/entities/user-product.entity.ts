import { Entity, ManyToOne, Column, Unique } from 'typeorm';
import { User } from './user.entity';
import { Product } from './product.entity';
import { BaseEntity } from './base.entity';

@Entity('user_products')
@Unique(['userId', 'productId'])
export class UserProduct extends BaseEntity {
  @ManyToOne(() => User, (user) => user.userProducts, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Product, (product) => product.userProducts, { onDelete: 'CASCADE' })
  product: Product;

  @Column()
  productId: string;

  @Column({ type: 'jsonb', nullable: true })
  preferences?: Record<string, any>;
}
