import { IRealtimeProvider, RealtimeSessionConfig } from '../types';
import { ELEVENLABS_REALTIME_MODELS, ELEVENLABS_VOICES } from './config';

export class ElevenLabsRealtimeProvider implements IRealtimeProvider {
  name = 'elevenlabs' as const;
  displayName = 'ElevenLabs Streaming';
  models = ELEVENLABS_REALTIME_MODELS;
  voices = ELEVENLABS_VOICES;
  defaultModel = 'eleven_flash_v2_5';
  defaultVoice = 'JBFqnCBsd6RMkjVDRZzb';
  connectionType = 'websocket' as const;

  async getSessionConfig(model: string, voice: string, systemPrompt?: string): Promise<RealtimeSessionConfig> {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) throw new Error('ELEVENLABS_API_KEY not configured');

    return {
      type: 'websocket',
      url: `wss://api.elevenlabs.io/v1/text-to-speech/${voice}/stream-input?model_id=${model}`,
      headers: {
        'xi-api-key': apiKey,
      },
      config: { model, voice, ...(systemPrompt && { systemPrompt }) },
    };
  }
}
