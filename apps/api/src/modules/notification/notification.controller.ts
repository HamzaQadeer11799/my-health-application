import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Notification } from '@common/database/entities/notification.entity';
import { JwtAuthGuard } from '@common/guards/jwt-auth.guard';
import { LoginUser } from '@common/decorators/login.user.decorator';

@ApiTags('Notifications')
@Controller('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notifService: NotificationService) {}

  @Post()
  @ApiOperation({ summary: 'Send a new notification (push/inapp/email)' })
  @ApiResponse({ type: Notification })
  async create(@Body() dto: CreateNotificationDto) {
    return this.notifService.create(dto);
  }

  @Get('')
  @ApiOperation({ summary: 'Get all notifications for a user' })
  @ApiResponse({ type: [Notification] })
  async findByUser(@LoginUser() user) {
    return this.notifService.findByUser(user?.id as string);
  }
}
