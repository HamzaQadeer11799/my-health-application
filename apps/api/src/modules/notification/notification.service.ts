import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@common/database/entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { SocketGateway } from '@common/sockets/socket.gateway'; // 👈 reuse your existing gateway

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notifRepo: Repository<Notification>,
    private readonly socketGateway: SocketGateway, // 👈 use existing gateway
  ) {}

  async create(dto: CreateNotificationDto) {
    const notification = this.notifRepo.create({
      ...dto,
      user: { id: dto.userId },
      sentAt: new Date(),
      delivered: false,
    });

    const saved = await this.notifRepo.save(notification);

    // --- Send via WebSocket (your existing real-time system)
    this.socketGateway.emitToUser(dto.userId, {
      title: 'New Notification',
      ...dto.content,
    });

    // --- Mark as delivered
    // --- Mark as delivered
    await this.notifRepo.update(saved.id, {
      delivered: true,
      deliveryMeta: { via: 'socket', timestamp: new Date().toISOString() } as any, // ✅ cast fixes TS2322
    });

    return saved;
  }

  async findByUser(userId: string) {
    return this.notifRepo.find({
      where: { userId },
      order: { sentAt: 'DESC' },
    });
  }
}
