import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '@modules/users/users.service';
import { CacheService } from '@common/cache/cache.service';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { User } from '@common/database/entities/user.entity';
import { ProductService } from '@modules/products/product.service';
import { ILogger } from '@common/logger/logger.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly localSecret: string;
  private readonly keyCache = new Map<string, string>();

  constructor(
    private usersService: UsersService,
    private productService: ProductService,
    private cacheService: CacheService,
    private configService: ConfigService,
    @Inject('LOGGER_SERVICE') private readonly logger: ILogger,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKeyProvider: async (req, rawToken, done) => {
        try {
          const appName = req.headers['x-app'] as string;
          if (!appName || appName === 'self') {
            const secret = this.configService.get<string>('JWT_SECRET');
            return done(null, secret);
          }

          const keyPath = path.resolve(process.cwd(), `keys/${appName}-public.pem`);

          if (!this.keyCache.has(appName)) {
            if (!fs.existsSync(keyPath)) {
              this.logger.error(`No key found for app: ${appName}`);
              return done(new UnauthorizedException(`No key found for app: ${appName}`), undefined);
            }
            const key = fs.readFileSync(keyPath, 'utf8');
            this.keyCache.set(appName, key);
            this.logger.log(`Public key loaded and cached for app: ${appName}`);
          }

          return done(null, this.keyCache.get(appName));
        } catch (err) {
          this.logger.error(`Error in secretOrKeyProvider: ${err.message}`, JwtStrategy.name);
          return done(err, undefined);
        }
      },
      algorithms: ['RS256', 'HS256'],
      passReqToCallback: true,
    });

    this.localSecret = configService.get<string>('JWT_SECRET')!;
  }

  async validate(req: any, payload: any): Promise<any> {
    try {
      // 🚫 Check if token is blacklisted
      const token = this.extractTokenFromRequest(req);
      if (token) {
        const isBlacklisted = await this.usersService.isTokenBlacklisted(token);
        if (isBlacklisted) {
          this.logger.warn(`Blocked blacklisted token for user: ${payload.sub || payload._id}`);
          throw new UnauthorizedException('Token has been revoked');
        }
      }

      const appName = (req.headers['x-app'] as string) || 'self';
      const fcmToken = payload.deviceToken;
      const cacheKey = `${appName}:user:${payload.sub ? payload.sub : payload._id}`;

      let user: User | null = await this.cacheService.get<User>(cacheKey);

      if (!user) {
        this.logger.log(`Cache miss for user: ${payload.sub ?? payload._id}, fetching from DB`);

        user =
          !appName || appName === 'self'
            ? await this.usersService.findByEmail(payload.email as string)
            : await this.usersService.findByMainAppId(payload.sub as string);

        if (!user) {
          this.logger.log(`User not found, creating new user for: ${payload.email}`);

          const [newUser, product] = await Promise.all([
            this.usersService.create({
              mainAppId: payload.sub || payload._id,
              email: payload.email,
              fcmToken,
            }),
            this.productService.findByName(appName),
          ]);

          user = newUser;

          if (user && product) {
            await this.productService.linkUser({
              userId: user.id,
              productId: product.id,
            });
            this.logger.log(`User linked to product: ${appName}`);
          }
        }

        /**
         * 🔄 Update FCM token on first load
         */
        if (user && fcmToken && user.fcmToken !== fcmToken) {
          this.logger.log(`Updating FCM token for user: ${user.id}`);
          user.fcmToken = fcmToken;
          user.deviceType = payload.deviceType;

          await this.usersService.update(user.id, {
            fcmToken,
            deviceType: payload.deviceType,
          });
        }

        /**
         * 🧠 Cache user data
         */
        await this.cacheService.set(cacheKey, user, 60 * 60 * 5); // 5 hours
        this.logger.log(`User cached: ${cacheKey}`);
      } else {
        /**
         * 🔄 Update FCM token if changed (from cache)
         */
        if (fcmToken && user.fcmToken !== fcmToken) {
          this.logger.log(`FCM token changed for cached user: ${user.id}`);
          user.fcmToken = fcmToken;
          user.deviceType = payload.deviceType;

          // Update in background
          this.usersService
            .update(user.id, {
              fcmToken,
              deviceType: payload.deviceType,
            })
            .catch((err) => {
              this.logger.error(`Failed to update FCM token: ${err.message}`);
            });

          // Update cache
          await this.cacheService.set(cacheKey, user, 60 * 60 * 5);
        }
      }

      if (!user) {
        this.logger.error(`User validation failed for payload: ${JSON.stringify(payload)}`);
        throw new UnauthorizedException('User not found');
      }

      this.logger.log(`User validated successfully: ${user.id}`);

      return {
        ...(user as User),
        app: appName,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`JWT validation error: ${error.message}`, JwtStrategy.name);
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Extract raw JWT token from request
   */
  private extractTokenFromRequest(req: any): string | null {
    const authorization = req.headers?.authorization;
    if (!authorization) {
      return null;
    }

    const [type, token] = authorization.split(' ');
    return type === 'Bearer' && token ? token : null;
  }
}
