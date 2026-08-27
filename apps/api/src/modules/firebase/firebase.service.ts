import { Inject, Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FcmService {
  constructor(
    @Inject('FIREBASE_ADMIN')
    private readonly firebase: typeof admin,
  ) {}

  async sendPush(
    device: string,
    token: string,
    title: string,
    body: string,
    data: Record<string, string> = {},
    options?: {
      isCritical?: boolean;
      priority?: 'high' | 'normal';
      androidType?: string; // 👈 custom android type
    },
  ) {
    if (!token) return;

    try {
      const androidData = {
        ...data,
        title,
        body,
        type:
          data?.type ||
          options?.androidType ||
          (options?.isCritical ? 'CRITICAL_ALERT' : 'GENERAL_NOTIFICATION'),
      };
      const message: any = {
        token,
      };

      if (device === 'ios' || device === 'web') {
        message.apns = {
          headers: {
            'apns-push-type': 'alert',
            'apns-priority': '10',
          },
          payload: {
            aps: {
              alert: {
                title,
                body,
              },
              sound: 'default',
              badge: 1,
              'mutable-content': 1,
              'interruption-level': options?.isCritical ? 'critical' : 'time-sensitive',
            },
          },
        };
      } else if (device === 'android') {
        message.data = {
          ...androidData,
        };

        message.android = {
          priority: 'high',
        };
      }

      // 🔥 High priority / critical
      if (options?.isCritical || options?.priority === 'high') {
        // ANDROID
        message.android = {
          priority: 'high',
          // notification: {
          //   priority: 'high',
          //   defaultSound: true,
          //   defaultVibrateTimings: true,
          //   channelId: 'critical_alerts',
          // },
          data: {
            ...androidData,
            priority: 'high',
            type: 'CRITICAL_ALERT',
          },
        };

        // IOS (APNS)
        message.apns = {
          headers: {
            'apns-priority': '10',
            'apns-push-type': 'alert',
          },
          payload: {
            aps: {
              alert: {
                title,
                body,
              },
              sound: 'default',
              badge: 1,
              'interruption-level': 'critical',
            },
          },
        };

        // WEB
        message.webpush = {
          notification: {
            requireInteraction: true,
            urgency: 'high',
          },
        };
      }
      await this.firebase.messaging().send(message);

      console.log(`✅ ${options?.isCritical ? 'Critical' : 'Regular'} FCM sent → ${token}`);
    } catch (err) {
      console.error('❌ FCM push error:', err);
    }
  }
}
