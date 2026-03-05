import { TTSMetrics } from '@/types/tts';
import { STTMetrics, WordTimestamp } from '@/types/stt';
import { ProviderName, ModelOption, VoiceOption } from '@/types/providers';

export interface ITTSProvider {
  name: ProviderName;
  displayName: string;
  models: ModelOption[];
  voices: VoiceOption[];
  defaultModel: string;
  defaultVoice: string;

  synthesize(text: string, model: string, voice: string, options?: TTSOptions): Promise<TTSResponse>;
  getVoicesForModel?(model: string): VoiceOption[];
}

export interface TTSOptions {
  speed?: number;
  format?: 'mp3' | 'wav' | 'opus' | 'pcm';
}

export interface TTSResponse {
  audio: Buffer;
  contentType: string;
  metrics: TTSMetrics;
}

export interface ISTTProvider {
  name: ProviderName;
  displayName: string;
  models: ModelOption[];
  defaultModel: string;
  supportedFormats: string[];

  transcribe(audio: Buffer, model: string, options?: STTOptions): Promise<STTResponse>;
}

export interface STTOptions {
  language?: string;
  format?: string;
  sampleRate?: number;
}

export interface STTResponse {
  transcript: string;
  confidence?: number;
  words?: WordTimestamp[];
  metrics: STTMetrics;
}

export interface IRealtimeProvider {
  name: ProviderName;
  displayName: string;
  models: ModelOption[];
  voices: VoiceOption[];
  defaultModel: string;
  defaultVoice: string;
  connectionType: 'websocket' | 'webrtc';

  getSessionConfig(model: string, voice: string, systemPrompt?: string): Promise<RealtimeSessionConfig>;
}

export interface RealtimeSessionConfig {
  type: 'websocket' | 'webrtc';
  url?: string;
  token?: string;
  headers?: Record<string, string>;
  config?: Record<string, unknown>;
}
