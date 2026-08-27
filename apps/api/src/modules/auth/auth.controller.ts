import { Controller, Post, Body, Inject, UseGuards, Req, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ILogger } from '@common/logger/logger.interface';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';
import { User } from '@common/database/entities';
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login and get JWT token' })
  @ApiResponse({ status: 200, description: 'User authenticated successfully' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('/user-exists/:userId')
  @ApiOperation({ summary: 'check user exists' })
  @ApiResponse({ status: 200, description: 'Data returned successfully' })
  async userExists(@Param('userId') userId: string) {
    return this.authService.userExists(userId);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user and clear FCM token' })
  @ApiResponse({ status: 200, description: 'User logged out successfully' })
  async logout(@LoginUser() user: User, @Req() req: Request) {
    return this.authService.logout(user, req);
  }
}
