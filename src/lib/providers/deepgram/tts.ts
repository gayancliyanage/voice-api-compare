import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { VoiceOption } from '@/types/providers';
import { DEEPGRAM_TTS_MODELS } from './config';

export class DeepgramTTSProvider implements ITTSProvider {
  name = 'deepgram' as const;
  displayName = 'Deepgram Aura';
  models = DEEPGRAM_TTS_MODELS;
  voices: VoiceOption[] = DEEPGRAM_TTS_MODELS.map((m) => ({
    id: m.id,
    name: m.name,
    gender: m.description?.toLowerCase().includes('female') ? 'female' : 'male',
  }));
  defaultModel = 'aura-asteria-en';
  defaultVoice = 'aura-asteria-en';

  getVoicesForModel(): VoiceOption[] {
    // Deepgram voices are the models themselves
    return this.voices;
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) throw new Error('DEEPGRAM_API_KEY not configured');

    const startTime = Date.now();

    const response = await fetch(
      `https://api.deepgram.com/v1/speak?model=${model}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      }
    );

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Deepgram TTS error: ${response.status} ${error}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const totalLatency = Date.now() - startTime;

    return {
      audio: Buffer.from(audioBuffer),
      contentType: 'audio/mp3',
      metrics: {
        ttfb,
        totalLatency,
        audioSize: audioBuffer.byteLength,
        format: 'mp3',
      },
    };
  }
}
