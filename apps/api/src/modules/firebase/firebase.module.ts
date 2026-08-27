import { Global, Module } from '@nestjs/common';
import { FirebaseAdminProvider } from './firebase.provider';
import { FcmService } from './firebase.service';

@Global()
@Module({
  providers: [FirebaseAdminProvider, FcmService],
  exports: [FirebaseAdminProvider, FcmService],
})
export class FirebaseModule {}
