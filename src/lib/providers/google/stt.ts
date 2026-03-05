import { ISTTProvider, STTOptions, STTResponse } from '../types';
import { GOOGLE_STT_MODELS } from './config';

export class GoogleSTTProvider implements ISTTProvider {
  name = 'google' as const;
  displayName = 'Google Cloud STT';
  models = GOOGLE_STT_MODELS;
  defaultModel = 'latest_short';
  supportedFormats = ['wav', 'flac', 'mp3', 'ogg', 'webm'];

  async transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse> {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) throw new Error('GOOGLE_API_KEY not configured');

    const startTime = Date.now();
    const audioBase64 = audio.toString('base64');

    const response = await fetch(
      `https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            encoding: 'WEBM_OPUS',
            languageCode: options?.language || 'en-US',
            model,
            enableWordTimeOffsets: true,
            enableWordConfidence: true,
          },
          audio: { content: audioBase64 },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google STT error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const totalLatency = Date.now() - startTime;

    const result = data.results?.[0];
    const alternative = result?.alternatives?.[0];
    const transcript = alternative?.transcript || '';
    const confidence = alternative?.confidence;

    const words = alternative?.words?.map((w: { word: string; startTime: string; endTime: string; confidence?: number }) => ({
      word: w.word,
      start: parseFloat(w.startTime?.replace('s', '') || '0'),
      end: parseFloat(w.endTime?.replace('s', '') || '0'),
      confidence: w.confidence,
    }));

    return {
      transcript,
      confidence,
      words,
      metrics: {
        totalLatency,
        audioDuration: 0,
        realtimeFactor: 0,
        wordCount: transcript.split(/\s+/).filter(Boolean).length,
        characterCount: transcript.length,
      },
    };
  }
}
