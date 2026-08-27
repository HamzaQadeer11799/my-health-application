import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Socket } from 'socket.io';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { User } from '@common/database/entities/user.entity';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient<Socket>();

    const rawToken =
      (client.handshake.query?.token as string) ||
      (client.handshake.headers['authorization'] as string) ||
      '';

    if (!rawToken) {
      throw new UnauthorizedException('Token not provided');
    }

    // Support "Bearer <token>" format
    const token = rawToken.startsWith('Bearer ') ? rawToken.replace('Bearer ', '') : rawToken;

    try {
      const jwtSecret = this.configService.get<string>('JWT_SECRET');
      if (!jwtSecret) {
        throw new Error('JWT_SECRET not configured');
      }

      const decoded = jwt.verify(token, jwtSecret) as { _id: string };

      // Attach decoded user info to the socket for use in gateway handlers
      client.data.user = decoded;

      // Update user's socket ID (optional)
      if (decoded._id) {
        // await this.userRepository.update({ id: decoded._id }, { socketId: client.id });
      }

      return true;
    } catch (error) {
      console.error('WebSocket auth failed:', error.message);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
