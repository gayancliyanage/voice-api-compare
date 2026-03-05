import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { VoiceOption } from '@/types/providers';
import { GOOGLE_TTS_MODELS, GOOGLE_TTS_VOICES, GOOGLE_GEMINI_VOICES, GOOGLE_CLOUD_VOICES } from './config';

export class GoogleTTSProvider implements ITTSProvider {
  name = 'google' as const;
  displayName = 'Google';
  models = GOOGLE_TTS_MODELS;
  voices = GOOGLE_TTS_VOICES;
  defaultModel = 'gemini-2.5-flash-preview-tts';
  defaultVoice = 'Kore';

  private isGeminiModel(model: string): boolean {
    return model.startsWith('gemini-');
  }

  getVoicesForModel(model: string): VoiceOption[] {
    if (this.isGeminiModel(model)) {
      return GOOGLE_GEMINI_VOICES;
    }
    return GOOGLE_CLOUD_VOICES.filter((v) =>
      model === 'wavenet' ? v.id.includes('Wavenet') : v.id.includes('Neural2')
    );
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    if (this.isGeminiModel(model)) {
      return this.synthesizeGemini(text, model, voice, options);
    }
    return this.synthesizeCloudTTS(text, model, voice, options);
  }

  private async synthesizeGemini(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

    const startTime = Date.now();

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: `Please read the following text aloud:\n\n${text}` }],
            },
          ],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        }),
      }
    );

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google Gemini TTS error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const totalLatency = Date.now() - startTime;

    // Extract audio from Gemini response
    const parts = data.candidates?.[0]?.content?.parts;
    if (!parts || parts.length === 0) {
      throw new Error('No audio in Gemini response');
    }

    const audioPart = parts.find((p: { inlineData?: { mimeType: string; data: string } }) => p.inlineData?.mimeType?.startsWith('audio/'));
    if (!audioPart?.inlineData) {
      throw new Error('No audio data in Gemini response');
    }

    const rawAudio = Buffer.from(audioPart.inlineData.data, 'base64');
    const mimeType = audioPart.inlineData.mimeType || 'audio/L16;rate=24000';

    console.log('[Google TTS] Audio mime:', mimeType, 'size:', rawAudio.byteLength);

    // Gemini returns raw PCM (audio/L16;rate=24000) - wrap in WAV header for browser playback
    let audioBuffer: Buffer;
    let contentType: string;

    if (mimeType.includes('L16') || mimeType.includes('pcm')) {
      // Parse sample rate from mime type (e.g. "audio/L16;rate=24000")
      const rateMatch = mimeType.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1]) : 24000;
      audioBuffer = this.wrapPCMasWAV(rawAudio, sampleRate, 1, 16);
      contentType = 'audio/wav';
    } else {
      audioBuffer = rawAudio;
      contentType = mimeType;
    }

    return {
      audio: audioBuffer,
      contentType,
      metrics: {
        ttfb,
        totalLatency,
        audioSize: audioBuffer.byteLength,
        format: contentType.split('/')[1] || 'wav',
      },
    };
  }

  private async synthesizeCloudTTS(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

    const startTime = Date.now();

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: 'en-US',
            name: voice,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: options?.speed || 1.0,
          },
        }),
      }
    );

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google Cloud TTS error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const audioBuffer = Buffer.from(data.audioContent, 'base64');
    const totalLatency = Date.now() - startTime;

    return {
      audio: audioBuffer,
      contentType: 'audio/mp3',
      metrics: {
        ttfb,
        totalLatency,
        audioSize: audioBuffer.byteLength,
        format: 'mp3',
      },
    };
  }

  private wrapPCMasWAV(pcmData: Buffer, sampleRate: number, channels: number, bitsPerSample: number): Buffer {
    const byteRate = sampleRate * channels * (bitsPerSample / 8);
    const blockAlign = channels * (bitsPerSample / 8);
    const dataSize = pcmData.byteLength;
    const headerSize = 44;
    const buffer = Buffer.alloc(headerSize + dataSize);

    // RIFF header
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(36 + dataSize, 4);
    buffer.write('WAVE', 8);

    // fmt chunk
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16);          // chunk size
    buffer.writeUInt16LE(1, 20);           // PCM format
    buffer.writeUInt16LE(channels, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(byteRate, 28);
    buffer.writeUInt16LE(blockAlign, 32);
    buffer.writeUInt16LE(bitsPerSample, 34);

    // data chunk
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataSize, 40);
    pcmData.copy(buffer, 44);

    return buffer;
  }
}
