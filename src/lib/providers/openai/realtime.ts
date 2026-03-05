import { IRealtimeProvider, RealtimeSessionConfig } from '../types';
import { OPENAI_REALTIME_MODELS, OPENAI_TTS_VOICES } from './config';

export class OpenAIRealtimeProvider implements IRealtimeProvider {
  name = 'openai' as const;
  displayName = 'OpenAI Realtime';
  models = OPENAI_REALTIME_MODELS;
  voices = OPENAI_TTS_VOICES;
  defaultModel = 'gpt-4o-realtime-preview';
  defaultVoice = 'alloy';
  connectionType = 'webrtc' as const;

  async getSessionConfig(model: string, voice: string, systemPrompt?: string): Promise<RealtimeSessionConfig> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

    // Create ephemeral token for WebRTC
    const sessionBody: Record<string, unknown> = {
      model,
      voice,
      modalities: ['text', 'audio'],
      input_audio_transcription: { model: 'whisper-1' },
    };
    if (systemPrompt) {
      sessionBody.instructions = systemPrompt;
    }

    const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sessionBody),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI Realtime session error: ${response.status} ${error}`);
    }

    const session = await response.json();

    return {
      type: 'webrtc',
      token: session.client_secret?.value,
      config: {
        model,
        voice,
        sessionId: session.id,
      },
    };
  }
}
