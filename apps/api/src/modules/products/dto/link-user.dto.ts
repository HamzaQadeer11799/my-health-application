import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class LinkUserDto {
  @ApiProperty({ example: 'uuid-user-123' })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 'uuid-product-123' })
  @IsUUID()
  productId: string;
}
