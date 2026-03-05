import { ISTTProvider, STTOptions, STTResponse } from '../types';
import { AZURE_STT_MODELS } from './config';

export class AzureSTTProvider implements ISTTProvider {
  name = 'azure' as const;
  displayName = 'Azure Speech';
  models = AZURE_STT_MODELS;
  defaultModel = 'default';
  supportedFormats = ['wav', 'mp3', 'ogg', 'flac'];

  async transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse> {
    const apiKey = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;
    if (!apiKey || !region) throw new Error('AZURE_SPEECH_KEY or AZURE_SPEECH_REGION not configured');

    const startTime = Date.now();

    const params = new URLSearchParams({
      language: options?.language || 'en-US',
      format: 'detailed',
      wordLevelTimestamps: 'true',
    });

    const response = await fetch(
      `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?${params}`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': apiKey,
          'Content-Type': 'audio/wav',
          'Accept': 'application/json',
        },
        body: new Uint8Array(audio) as unknown as BodyInit,
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Azure STT error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const totalLatency = Date.now() - startTime;

    const best = data.NBest?.[0];
    const transcript = best?.Display || data.DisplayText || '';
    const confidence = best?.Confidence;

    const words = best?.Words?.map((w: { Word: string; Offset: number; Duration: number; Confidence: number }) => ({
      word: w.Word,
      start: w.Offset / 10000000,
      end: (w.Offset + w.Duration) / 10000000,
      confidence: w.Confidence,
    }));

    const audioDuration = data.Duration ? data.Duration / 10000000 : 0;

    return {
      transcript,
      confidence,
      words,
      metrics: {
        totalLatency,
        audioDuration,
        realtimeFactor: audioDuration > 0 ? totalLatency / 1000 / audioDuration : 0,
        wordCount: transcript.split(/\s+/).filter(Boolean).length,
        characterCount: transcript.length,
      },
    };
  }
}
