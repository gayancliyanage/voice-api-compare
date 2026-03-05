import { ISTTProvider, STTOptions, STTResponse } from '../types';
import { DEEPGRAM_STT_MODELS } from './config';

export class DeepgramSTTProvider implements ISTTProvider {
  name = 'deepgram' as const;
  displayName = 'Deepgram';
  models = DEEPGRAM_STT_MODELS;
  defaultModel = 'nova-2';
  supportedFormats = ['wav', 'mp3', 'flac', 'ogg', 'webm', 'm4a'];

  async transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse> {
    const apiKey = process.env.DEEPGRAM_API_KEY;
    if (!apiKey) throw new Error('DEEPGRAM_API_KEY not configured');

    const startTime = Date.now();

    const params = new URLSearchParams({
      model,
      punctuate: 'true',
      utterances: 'true',
      smart_format: 'true',
    });
    if (options?.language) params.set('language', options.language);

    const response = await fetch(
      `https://api.deepgram.com/v1/listen?${params}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Token ${apiKey}`,
          'Content-Type': 'audio/wav',
        },
        body: new Uint8Array(audio) as unknown as BodyInit,
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Deepgram STT error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const totalLatency = Date.now() - startTime;

    const channel = data.results?.channels?.[0];
    const alternative = channel?.alternatives?.[0];
    const transcript = alternative?.transcript || '';
    const confidence = alternative?.confidence;

    const words = alternative?.words?.map((w: { word: string; start: number; end: number; confidence: number }) => ({
      word: w.word,
      start: w.start,
      end: w.end,
      confidence: w.confidence,
    }));

    const audioDuration = data.metadata?.duration || 0;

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
