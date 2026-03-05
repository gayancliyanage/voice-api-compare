import { ITTSProvider, TTSOptions, TTSResponse } from '../types';
import { VoiceOption } from '@/types/providers';
import { POLLY_TTS_MODELS, POLLY_TTS_VOICES } from './config';

export class PollyTTSProvider implements ITTSProvider {
  name = 'polly' as const;
  displayName = 'Amazon Polly';
  models = POLLY_TTS_MODELS;
  voices = POLLY_TTS_VOICES;
  defaultModel = 'neural';
  defaultVoice = 'Joanna';

  getVoicesForModel(): VoiceOption[] {
    return this.voices;
  }

  async synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse> {
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || 'us-east-1';

    if (!accessKeyId || !secretAccessKey) {
      throw new Error('AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY not configured');
    }

    const startTime = Date.now();

    // Use AWS Polly REST API with SigV4 signing
    const engineMap: Record<string, string> = {
      neural: 'neural',
      standard: 'standard',
      generative: 'generative',
    };

    const body = JSON.stringify({
      Engine: engineMap[model] || 'neural',
      OutputFormat: 'mp3',
      Text: text,
      TextType: 'text',
      VoiceId: voice,
    });

    // For simplicity, use the AWS SDK v4 signing approach via a helper
    // In production you'd use @aws-sdk/client-polly, but for simplicity we'll use the REST API
    const { SignatureV4 } = await import('@smithy/signature-v4');
    const { Sha256 } = await import('@aws-crypto/sha256-js');

    const signer = new SignatureV4({
      service: 'polly',
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      sha256: Sha256,
    });

    const url = `https://polly.${region}.amazonaws.com/v1/speech`;

    const signed = await signer.sign({
      method: 'POST',
      hostname: `polly.${region}.amazonaws.com`,
      path: '/v1/speech',
      protocol: 'https:',
      headers: {
        'Content-Type': 'application/json',
        host: `polly.${region}.amazonaws.com`,
      },
      body,
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: signed.headers as Record<string, string>,
      body,
    });

    const ttfb = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Polly TTS error: ${response.status} ${error}`);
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
