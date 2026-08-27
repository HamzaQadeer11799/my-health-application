import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, LinkUserDto } from './dto';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @ApiOperation({ summary: 'Create new product (admin only)' })
  @ApiResponse({ status: 201, description: 'Product created' })
  async create(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all active products' })
  async findAll() {
    return this.productService.findAll();
  }

  @Get(':id/users')
  @ApiOperation({ summary: 'List users linked to a product' })
  async getUsers(@Param('id') id: string) {
    return this.productService.getUsers(id);
  }

  @Post('link-user')
  @ApiOperation({ summary: 'Link a user to a product' })
  async linkUser(@Body() dto: LinkUserDto) {
    return this.productService.linkUser(dto);
  }
}
