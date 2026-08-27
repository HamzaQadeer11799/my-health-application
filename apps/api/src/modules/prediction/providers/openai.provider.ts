import { Provider } from '@nestjs/common';
import OpenAI from 'openai';

export const OPENAI_PROVIDER = 'OPENAI_PROVIDER';

export const OpenAIProvider: Provider = {
  provide: OPENAI_PROVIDER,
  useFactory: () => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn('OPENAI_API_KEY not set - prediction calls will fail.');
    }
    return new OpenAI({ apiKey });
  },
};
