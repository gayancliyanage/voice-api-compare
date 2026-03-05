import { ISTTProvider, STTOptions, STTResponse } from '../types';
import { OPENAI_STT_MODELS } from './config';

export class OpenAISTTProvider implements ISTTProvider {
  name = 'openai' as const;
  displayName = 'OpenAI';
  models = OPENAI_STT_MODELS;
  defaultModel = 'whisper-1';
  supportedFormats = ['mp3', 'mp4', 'mpeg', 'mpga', 'wav', 'webm', 'flac', 'm4a', 'ogg'];

  async transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

    const startTime = Date.now();

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(audio)], { type: 'audio/wav' });
    formData.append('file', blob, 'audio.wav');
    formData.append('model', model);
    if (options?.language) formData.append('language', options.language);
    formData.append('response_format', 'verbose_json');
    formData.append('timestamp_granularities[]', 'word');

    const url = model === 'gpt-4o-transcribe'
      ? 'https://api.openai.com/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI STT error: ${response.status} ${error}`);
    }

    const data = await response.json();
    const totalLatency = Date.now() - startTime;

    const transcript = data.text || '';
    const words = data.words?.map((w: { word: string; start: number; end: number }) => ({
      word: w.word,
      start: w.start,
      end: w.end,
    }));

    const audioDuration = data.duration || 0;

    return {
      transcript,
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
