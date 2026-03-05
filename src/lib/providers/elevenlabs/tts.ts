import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { VoiceOption } from '@/types/providers';
import { ELEVENLABS_TTS_MODELS, ELEVENLABS_VOICES } from './config';

export class ElevenLabsTTSProvider implements ITTSProvider {
  name = 'elevenlabs' as const;
  displayName = 'ElevenLabs';
  models = ELEVENLABS_TTS_MODELS;
  voices = ELEVENLABS_VOICES;
  defaultModel = 'eleven_flash_v2_5';
  defaultVoice = 'JBFqnCBsd6RMkjVDRZzb';

  getVoicesForModel(): VoiceOption[] {
    return this.voices;
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) throw new Error('ELEVENLABS_API_KEY not configured');

    const startTime = Date.now();
    const format = options?.format || 'mp3';

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voice}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          'Accept': `audio/${format}`,
        },
        body: JSON.stringify({
          text,
          model_id: model,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      }
    );

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`ElevenLabs TTS error: ${response.status} ${error}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const totalLatency = Date.now() - startTime;

    return {
      audio: Buffer.from(audioBuffer),
      contentType: `audio/${format}`,
      metrics: {
        ttfb,
        totalLatency,
        audioSize: audioBuffer.byteLength,
        format,
      },
    };
  }
}
