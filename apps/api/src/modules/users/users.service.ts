import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { User } from '@common/database/entities/user.entity';
import { CreateOrUpdateUserProfileDto } from './dto/create-user-profile.dto';
import { ILogger } from '@common/logger/logger.interface';
import { CacheService } from '@common/cache/cache.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private cacheService: CacheService,
    private configService: ConfigService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {}

  // ========== CHANGED: Complete refactor to handle new nested DTO structure ==========
  async createOrUpdateProfile(userId: string, input: CreateOrUpdateUserProfileDto) {
    this.logger.log(`Updating user profile for userId=${userId}`);

    try {
      // ========== CHANGED: Extract and validate DOB from nested personal_info ==========
      let dob: Date | undefined;
      if (input.personal_info?.date_of_birth) {
        dob = new Date(input.personal_info.date_of_birth);
        const now = new Date();

        if (dob > now) {
          throw new BadRequestException('Date of birth cannot be in the future');
        }

        const age = now.getFullYear() - dob.getFullYear();
        if (age > 110) {
          throw new BadRequestException('Age cannot be greater than 110 years');
        }
      }

      // ========== CHANGED: Extract and convert height with unit handling ==========
      // ========== HEIGHT ==========
      let heightCm: number | undefined;
      let heightUnit: 'cm' | 'ft' | 'in' | undefined;

      if (input.health_metrics?.height) {
        const { value, unit } = input.health_metrics.height;

        heightUnit = unit; // store original unit

        if (unit === 'cm') heightCm = value;

        if (unit === 'in') heightCm = value * 2.54;

        if (unit === 'ft') heightCm = value * 30.48;

        if (heightCm! < 50 || heightCm! > 250) {
          throw new BadRequestException('Height must be between 50 cm and 250 cm');
        }
      }

      // ========== WEIGHT ==========
      let weightKg: number | undefined;
      let weightUnit: 'kg' | 'lbs' | undefined;

      if (input.health_metrics?.weight) {
        const { value, unit } = input.health_metrics.weight;

        weightUnit = unit; // store original unit

        if (unit === 'kg') weightKg = value;

        if (unit === 'lbs') weightKg = value * 0.453592;

        if (weightKg! < 2 || weightKg! > 300) {
          throw new BadRequestException('Weight must be between 2 kg and 300 kg');
        }
      }
      const isWatchConnected =
        input.is_watch_connected !== undefined ? input.is_watch_connected : undefined;
      // Check if user exists
      let user = await this.userRepo.findOne({ where: { id: userId } });

      if (!user) {
        this.logger.warn(`No user found for ID ${userId}, creating new record.`);
        // ========== CHANGED: Map nested DTO to flat entity structure ==========
        user = this.userRepo.create({
          id: userId,
          dob,
          gender: input.personal_info?.gender,
          heightCm,
          weightKg,
          bloodType: input.health_metrics?.blood_group,
          medicalNotes: input.medical_notes,
          occupation: input.occupation, // Store as JSON object
          routines: input.routines || [], // Store as array of IDs
          isWatchConnected: isWatchConnected ?? false, // ✅ safe default
          watchConnectionUpdatedAt: isWatchConnected ? new Date() : undefined,
        });
      } else {
        // ========== CHANGED: Update only provided fields from nested structure ==========
        if (dob !== undefined) user.dob = dob;
        if (input.personal_info?.gender !== undefined) user.gender = input.personal_info.gender;
        if (heightCm !== undefined) {
          user.heightCm = heightCm ?? user.heightCm;
          user.heightInputUnit = heightUnit ?? user.heightInputUnit;
        }
        if (weightKg !== undefined) {
          user.weightKg = weightKg ?? user.weightKg;
          user.weightInputUnit = weightUnit ?? user.weightInputUnit;
        }
        if (input.health_metrics?.blood_group !== undefined)
          user.bloodType = input.health_metrics.blood_group;
        if (input.medical_notes !== undefined) user.medicalNotes = input.medical_notes;
        if (input.occupation !== undefined) user.occupation = input.occupation;
        if (input.routines !== undefined) user.routines = input.routines;
        // ===== WATCH CONNECTION (PRESERVE PREVIOUS STATE) =====
        if (isWatchConnected !== undefined && user.isWatchConnected !== isWatchConnected) {
          user.isWatchConnected = isWatchConnected;
          user.watchConnectionUpdatedAt = new Date();
        }
      }

      // Save
      await this.userRepo.save(user);

      // Reload with computed fields
      const saved = await this.userRepo.findOne({ where: { id: user.id } });
      if (!saved) {
        this.logger.error(`Failed to reload user after save for userId=${userId}`);
        throw new BadRequestException('Failed to retrieve saved user');
      }
      if (saved.computeDerivedFields) saved.computeDerivedFields();

      this.logger.log(`User profile updated successfully for userId=${userId}`);

      // ========== CHANGED: Use new formatting method ==========
      return this.formatProfileResponse(saved);
    } catch (error) {
      this.logger.error(
        `Failed to update profile for userId=${userId} error  ${JSON.stringify(error.stack)}`,
        UsersService.name,
      );
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('An unexpected error occurred while updating profile');
    }
  }

  // ========== CHANGED: Simplified getProfile to use new formatter ==========
  async getProfile(userId: string) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['userProducts'],
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    user.computeDerivedFields();
    // ========== REMOVED: delete password - now handled in formatter ==========

    return this.formatProfileResponse(user);
  }

  // ========== NEW: Format response to match required structure ==========
  private formatProfileResponse(user: User) {
    // ========== Convert HEIGHT back to original input unit ==========
    let formattedHeight: any = undefined;

    if (user.heightCm && user.heightInputUnit) {
      if (user.heightInputUnit === 'cm') {
        formattedHeight = { value: user.heightCm, unit: 'cm' };
      }

      if (user.heightInputUnit === 'in') {
        formattedHeight = {
          value: +(user.heightCm / 2.54).toFixed(1),
          unit: 'in',
        };
      }

      if (user.heightInputUnit === 'ft') {
        const totalInches = user.heightCm / 2.54;
        const feet = Math.floor(totalInches / 12);
        const inches = +(totalInches % 12).toFixed(1);

        formattedHeight = {
          value: `${feet}ft ${inches}in`,
          unit: 'ft',
        };
      }
    }

    // ========== Convert WEIGHT back to original input unit ==========
    let formattedWeight: any = undefined;

    if (user.weightKg && user.weightInputUnit) {
      if (user.weightInputUnit === 'kg') {
        formattedWeight = { value: user.weightKg, unit: 'kg' };
      }

      if (user.weightInputUnit === 'lbs') {
        formattedWeight = {
          value: +(user.weightKg / 0.453592).toFixed(1),
          unit: 'lbs',
        };
      }
    }

    // ========== FINAL RESPONSE STRUCTURE (your original format) ==========
    return {
      success: true,
      message: 'Health profile retrieved successfully',
      data: {
        user_id: user.id,
        profile: {
          last_updated: user.updatedAt?.toISOString() || new Date().toISOString(),

          personal_info: {
            date_of_birth: user.dob?.toISOString().split('T')[0],
            age:
              user.ageYears !== undefined
                ? {
                    years: user.ageYears,
                    months: user.ageMonths || 0,
                    days: user.ageDays || 0,
                  }
                : undefined,
            gender: user.gender,
          },

          health_metrics: {
            blood_group: user.bloodType,

            // NEW: Return height in ORIGINAL format
            height: formattedHeight,

            // NEW: Return weight in ORIGINAL format
            weight: formattedWeight,

            bmi: user.bmi
              ? {
                  value: user.bmi,
                  category: user.bmiCategory,
                }
              : undefined,
          },

          medical_notes: user.medicalNotes,
          occupation: user.occupation,

          routines: user.routines || [],

          user_products:
            user.userProducts?.map((up) => ({
              product_id: up.productId,
            })) || [],

          isWatchConnected: user?.isWatchConnected ?? false,
        },
      },
    };
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email },
    });
  }

  async create(data: Partial<User>): Promise<User> {
    const userExists = await this.userRepo.findOne({
      where: {
        email: data.email,
      },
    });
    if (!userExists) {
      const user = this.userRepo.create(data);
      return this.userRepo.save(user);
    }
    if (userExists && data?.mainAppId) {
      userExists.mainAppId = data.mainAppId;
      await this.userRepo.save(userExists);
    }
    return userExists;
  }
  async update(
    userId: string,
    updateData: Partial<Pick<User, 'email' | 'fcmToken' | 'deviceType'>>,
  ): Promise<User> {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    if (!updateData || Object.keys(updateData).length === 0) {
      throw new BadRequestException('No update data provided');
    }

    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // ✅ Validate email if provided
    if (updateData.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updateData.email)) {
        throw new BadRequestException('Invalid email format');
      }
    }

    // ✅ Validate FCM token if provided
    if (updateData.fcmToken !== undefined) {
      if (typeof updateData.fcmToken !== 'string' || updateData.fcmToken.trim().length < 10) {
        throw new BadRequestException('Invalid FCM token');
      }

      // ✅ Check if FCM token exists for other users and remove it
      const existingUserWithToken = await this.userRepo.findOne({
        where: {
          fcmToken: updateData.fcmToken,
          id: Not(userId), // Exclude current user
        },
      });

      if (existingUserWithToken) {
        // Remove FCM token from the other user
        existingUserWithToken.fcmToken = null;
        await this.userRepo.save(existingUserWithToken);
      }
    }
    this.logger.log(`fcm token update ${JSON.stringify(updateData)}`, UsersService.name);
    const updatedUser = this.userRepo.merge(user, updateData);
    const updateUser = await this.userRepo.save(updatedUser);

    this.logger.log(`user updated data ${JSON.stringify(updateUser)}`);
    return updateUser;
  }

  async logout(userId: string, req: Request) {
    this.logger.log(`Logout attempt for userId: ${userId}`, UsersService.name);

    if (!userId?.trim()) {
      this.logger.warn(`Invalid userId provided for logout`, UsersService.name);
      throw new BadRequestException('Valid User ID is required');
    }

    try {
      const user = await this.userRepo.findOne({
        where: { id: userId },
      });

      if (!user) {
        this.logger.warn(`User not found for logout: ${userId}`, UsersService.name);
        throw new NotFoundException('User not found');
      }

      this.logger.log(`User found, clearing FCM token for userId: ${userId}`, UsersService.name);

      // Extract JWT token from request headers
      const token = this.extractTokenFromHeader(req);

      user.fcmToken = null;
      await this.userRepo.save(user);

      this.logger.log(`FCM token cleared successfully for userId: ${userId}`, UsersService.name);

      // Determine app name from headers
      const appName = (req.headers['x-app'] as string) || 'self';

      // 🔥 Invalidate user cache (non-blocking)
      const cacheKey = `${appName}:user:${user.mainAppId ?? user.id}`;

      try {
        await this.cacheService.del(cacheKey);
        this.logger.log(`Cache deleted successfully for key: ${cacheKey}`, UsersService.name);
      } catch (cacheError) {
        this.logger.error(
          `Failed to delete cache for key ${cacheKey}: ${JSON.stringify(cacheError)}`,
          UsersService.name,
        );
      }

      // 🚫 Blacklist JWT token
      if (token) {
        try {
          await this.blacklistToken(token);
          this.logger.log(
            `JWT token blacklisted successfully for userId: ${userId}`,
            UsersService.name,
          );
        } catch (tokenError) {
          this.logger.error(
            `Failed to blacklist token for userId ${userId}: ${JSON.stringify(tokenError)}`,
            UsersService.name,
          );
        }
      } else {
        this.logger.warn(`No token found to blacklist for userId: ${userId}`, UsersService.name);
      }

      this.logger.log(`Logout completed successfully for userId: ${userId}`, UsersService.name);
      return true;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Logout failed for userId ${userId}: ${error.message}`, UsersService.name);
      throw new InternalServerErrorException('Failed to logout user');
    }
  }

  /**
   * Extract JWT token from Authorization header
   */
  private extractTokenFromHeader(req: Request): string | null {
    const authorization = req.headers['authorization'] as string | undefined;
    if (!authorization) {
      return null;
    }

    const [type, token] = authorization.split(' ');
    return type === 'Bearer' && token ? token : null;
  }

  /**
   * Blacklist JWT token in Redis with TTL matching token expiry
   */
  private async blacklistToken(token: string): Promise<void> {
    try {
      // Decode token to get expiration time (without verification since it's from another server)
      const decoded = this.decodeToken(token);

      if (!decoded || !decoded.exp) {
        this.logger.warn(`Token has no expiration, using default TTL`, UsersService.name);
        // Default TTL of 24 hours if no exp claim
        await this.cacheService.set(`blacklist:token:${token}`, 'true', 24 * 60 * 60);
        return;
      }

      // Calculate remaining TTL (exp is in seconds)
      const now = Math.floor(Date.now() / 1000);
      const ttl = decoded.exp - now;

      if (ttl <= 0) {
        this.logger.log(`Token already expired, skipping blacklist`, UsersService.name);
        return;
      }

      // Store token in blacklist with TTL
      await this.cacheService.set(`blacklist:token:${token}`, 'true', ttl);

      this.logger.log(`Token blacklisted with TTL: ${ttl} seconds`, UsersService.name);
    } catch (error) {
      this.logger.error(`Error blacklisting token: ${error.message}`, UsersService.name);
      throw error;
    }
  }

  /**
   * Decode JWT token without verification (since it's from another backend)
   */
  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = parts[1];
      const decoded = Buffer.from(payload, 'base64').toString('utf-8');
      return JSON.parse(decoded);
    } catch (error) {
      this.logger.error(`Failed to decode token: ${error.message}`, UsersService.name);
      return null;
    }
  }

  /**
   * Check if token is blacklisted (use this in your auth guard/middleware)
   */
  async isTokenBlacklisted(token: string): Promise<boolean> {
    try {
      const result = await this.cacheService.get(`blacklist:token:${token}`);
      return result === 'true';
    } catch (error) {
      this.logger.error(`Error checking token blacklist: ${error.message}`, UsersService.name);
      // Fail open - allow request if cache check fails
      return false;
    }
  }

  async findByMainAppId(mainAppId: string): Promise<User | null> {
    if (mainAppId) {
      return this.userRepo.findOne({ where: { mainAppId } });
    }
    return null;
  }
}
