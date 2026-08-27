import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '@common/database/entities/product.entity';
import { UserProduct } from '@common/database/entities/user-product.entity';
import { ILogger } from '@common/logger/logger.interface';
import { CreateProductDto, LinkUserDto } from './dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
    @InjectRepository(UserProduct) private readonly userProductRepo: Repository<UserProduct>,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  async create(dto: CreateProductDto) {
    try {
      const exists = await this.productRepo.findOne({ where: { name: dto.name } });
      if (exists) throw new BadRequestException('Product already exists');

      const product = this.productRepo.create({ ...dto, apiKey: crypto.randomUUID() });
      const saved = await this.productRepo.save(product);
      this.logger.log(`✅ Created product ${saved.name}`);
      return saved;
    } catch (error) {
      this.logger.error(`❌ Error creating product: ${error.message}`);
      return {
        message: error?.message,
      };
    }
  }

  async findAll() {
    return this.productRepo.find({ where: { isActive: true } });
  }
  async findByName(productName: string) {
    const product = await this.productRepo.findOne({ where: { name: productName } });
    if (!product) return null;
    return product;
  }

  async getUsers(productId: string) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    return this.userProductRepo.find({ where: { productId }, relations: ['user'] });
  }

  async linkUser(dto: LinkUserDto) {
    try {
      const { userId, productId } = dto;
      const exists = await this.userProductRepo.findOne({ where: { userId, productId } });
      if (exists) throw new BadRequestException('User already linked to product');

      const link = this.userProductRepo.create({ userId, productId });
      const saved = await this.userProductRepo.save(link);
      this.logger.log(`🔗 Linked user ${userId} to product ${productId}`);
      return saved;
    } catch (error) {
      this.logger.error(`❌ Linked Error ${error?.message}`);
      return {
        message: error?.message,
      };
    }
  }
}
