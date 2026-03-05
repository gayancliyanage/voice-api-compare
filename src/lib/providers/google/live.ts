import { IRealtimeProvider, RealtimeSessionConfig } from '../types';
import { GOOGLE_LIVE_MODELS, GOOGLE_LIVE_VOICES } from './config';

export class GoogleLiveProvider implements IRealtimeProvider {
  name = 'google' as const;
  displayName = 'Gemini Live';
  models = GOOGLE_LIVE_MODELS;
  voices = GOOGLE_LIVE_VOICES;
  defaultModel = 'gemini-2.5-flash-native-audio-preview-12-2025';
  defaultVoice = 'Puck';
  connectionType = 'websocket' as const;

  async getSessionConfig(model: string, voice: string, systemPrompt?: string): Promise<RealtimeSessionConfig> {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

    const setup: Record<string, unknown> = {
      model: `models/${model}`,
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    };
    if (systemPrompt) {
      setup.systemInstruction = { parts: [{ text: systemPrompt }] };
    }

    return {
      type: 'websocket',
      url: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`,
      config: { setup },
    };
  }
}
