import { ISTTProvider, STTOptions, STTResponse } from '../types';
import { ASSEMBLYAI_STT_MODELS } from './config';

export class AssemblyAISTTProvider implements ISTTProvider {
  name = 'assemblyai' as const;
  displayName = 'AssemblyAI';
  models = ASSEMBLYAI_STT_MODELS;
  defaultModel = 'best';
  supportedFormats = ['wav', 'mp3', 'flac', 'ogg', 'webm', 'm4a'];

  async transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse> {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    if (!apiKey) throw new Error('ASSEMBLYAI_API_KEY not configured');

    const startTime = Date.now();

    // Step 1: Upload audio
    const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
      method: 'POST',
      headers: {
        'Authorization': apiKey,
        'Content-Type': 'application/octet-stream',
      },
      body: new Uint8Array(audio) as unknown as BodyInit,
    });

    if (!uploadResponse.ok) {
      throw new Error(`AssemblyAI upload error: ${uploadResponse.status}`);
    }

    const { upload_url } = await uploadResponse.json();

    // Step 2: Create transcription
    const transcriptResponse = await fetch('https://api.assemblyai.com/v2/transcript', {
      method: 'POST',
      headers: {
        'Authorization': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        audio_url: upload_url,
        speech_model: model,
        language_code: options?.language || 'en',
      }),
    });

    if (!transcriptResponse.ok) {
      throw new Error(`AssemblyAI transcription error: ${transcriptResponse.status}`);
    }

    const { id } = await transcriptResponse.json();

    // Step 3: Poll for result
    let result;
    while (true) {
      const pollResponse = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, {
        headers: { 'Authorization': apiKey },
      });

      result = await pollResponse.json();
      if (result.status === 'completed' || result.status === 'error') break;
      await new Promise((r) => setTimeout(r, 1000));
    }

    const totalLatency = Date.now() - startTime;

    if (result.status === 'error') {
      throw new Error(`AssemblyAI transcription failed: ${result.error}`);
    }

    const transcript = result.text || '';
    const confidence = result.confidence;
    const words = result.words?.map((w: { text: string; start: number; end: number; confidence: number }) => ({
      word: w.text,
      start: w.start / 1000,
      end: w.end / 1000,
      confidence: w.confidence,
    }));

    const audioDuration = result.audio_duration || 0;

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
