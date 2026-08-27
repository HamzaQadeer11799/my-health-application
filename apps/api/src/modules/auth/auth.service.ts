import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '@modules/users/users.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ILogger } from '@common/logger/logger.interface';
import { User } from '@common/database/entities';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  async register(dto: RegisterDto) {
    try {
      const hashed = await bcrypt.hash(dto.password, 10);
      const dob = dto.dob ? new Date(dto.dob) : null;

      if (dob && isNaN(dob.getTime())) {
        throw new Error('Invalid date format for dob');
      }
      const user = await this.usersService.create({
        email: dto.email,
        password: hashed,
        dob: dto.dob,
      });
      return this.generateToken(user);
    } catch (error) {
      this.logger.error(`Registration failed: ${error}`, AuthService.name);
      return { message: error.message, error: error.message };
    }
  }

  async login(dto: LoginDto) {
    try {
      const user = await this.usersService.findByEmail(dto.email);

      if (!user || !(await bcrypt.compare(dto.password, user?.password))) {
        this.logger.warn(`Failed login attempt for email ${dto.email}`, AuthService.name);
        throw new UnauthorizedException('Invalid credentials');
      }

      // const { password, ...userWithoutPassword } = user;
      return this.generateToken(user);
    } catch (error) {
      this.logger.error(`Login failed for email ${dto.email}: ${error.message}`, AuthService.name);
      return { message: error.message, error: error.message };
    }
  }

  generateToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async logout(user: User, req: Request) {
    return this.usersService.logout(user?.id, req);
  }

  async userExists(userId: string) {
    const userExist = await this.usersService.findByMainAppId(userId);
    if (userExist) {
      return { exists: true };
    }
    return { exists: false };
  }
}
