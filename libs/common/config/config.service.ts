import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  get(key: string, fallback?: any) {
    return process.env[key] ?? fallback;
  }
}
