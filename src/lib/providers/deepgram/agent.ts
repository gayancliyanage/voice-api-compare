import { IRealtimeProvider, RealtimeSessionConfig } from '../types';
import { DEEPGRAM_REALTIME_MODELS, DEEPGRAM_REALTIME_VOICES } from './config';

export class DeepgramAgentProvider implements IRealtimeProvider {
  name = 'deepgram' as const;
  displayName = 'Deepgram Voice Agent';
  models = DEEPGRAM_REALTIME_MODELS;
  voices = DEEPGRAM_REALTIME_VOICES;
  defaultModel = 'aura-asteria-en';
  defaultVoice = 'aura-asteria-en';
  connectionType = 'websocket' as const;

  async getSessionConfig(model: string, voice: string, systemPrompt?: string): Promise<RealtimeSessionConfig> {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) throw new Error('DEEPGRAM_API_KEY not configured');

    return {
      type: 'websocket',
      url: 'wss://agent.deepgram.com/agent',
      token: apiKey,
      config: { model, voice, ...(systemPrompt && { systemPrompt }) },
    };
  }
}
