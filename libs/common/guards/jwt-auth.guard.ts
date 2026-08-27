import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
// The JwtAuthGuard uses the JwtStrategy behind the scenes.
export class JwtAuthGuard extends AuthGuard('jwt') {}
