import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { VoiceOption } from '@/types/providers';
import { AZURE_TTS_MODELS, AZURE_TTS_VOICES } from './config';

export class AzureTTSProvider implements ITTSProvider {
  name = 'azure' as const;
  displayName = 'Azure Speech';
  models = AZURE_TTS_MODELS;
  voices = AZURE_TTS_VOICES;
  defaultModel = 'neural';
  defaultVoice = 'en-US-JennyNeural';

  getVoicesForModel(): VoiceOption[] {
    return this.voices;
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const apiKey = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;
    if (!apiKey || !region) throw new Error('AZURE_SPEECH_KEY or AZURE_SPEECH_REGION not configured');

    const startTime = Date.now();

    const ssml = `
      <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>
        <voice name='${voice}'>
          <prosody rate='${((options?.speed || 1.0) * 100).toFixed(0)}%'>
            ${text}
          </prosody>
        </voice>
      </speak>
    `.trim();

    const response = await fetch(
      `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
        },
        body: ssml,
      }
    );

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Azure TTS error: ${response.status} ${error}`);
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
