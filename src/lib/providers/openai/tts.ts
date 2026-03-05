import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { ModelOption, VoiceOption } from '@/types/providers';
import { OPENAI_TTS_MODELS, OPENAI_TTS_VOICES } from './config';

export class OpenAITTSProvider implements ITTSProvider {
  name = 'openai' as const;
  displayName = 'OpenAI';
  models = OPENAI_TTS_MODELS;
  voices = OPENAI_TTS_VOICES;
  defaultModel = 'tts-1';
  defaultVoice = 'alloy';

  getVoicesForModel(model: string): VoiceOption[] {
    // All OpenAI TTS models support the same voices
    return this.voices;
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

    const format = options?.format || 'mp3';
    const startTime = Date.now();

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        input: text,
        voice,
        response_format: format,
        speed: options?.speed || 1.0,
      }),
    });

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI TTS error: ${response.status} ${error}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const totalLatency = Date.now() - startTime;

    const contentType = response.headers.get('content-type') || `audio/${format}`;

    return {
      audio: Buffer.from(audioBuffer),
      contentType,
      metrics: {
        ttfb,
        totalLatency,
        audioSize: audioBuffer.byteLength,
        format,
      },
    };
  }
}
