import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';
import { CreateOrUpdateUserProfileDto } from './dto/create-user-profile.dto';

@ApiTags('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}
  @Post()
  @ApiOperation({ summary: 'Create or update a user profile' })
  async updateProfile(@LoginUser() user: any, @Body() dto: CreateOrUpdateUserProfileDto) {
    const userId: string = user.id; // Extract from JWT
    return this.userService.createOrUpdateProfile(userId, dto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Profile get' })
  @ApiResponse({ status: 200, description: 'Profile retrive successfully' })
  getProfile(@LoginUser() user) {
    return this.userService.getProfile(user?.id as string);
  }
}
