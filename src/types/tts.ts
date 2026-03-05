import { ProviderName, ModelOption, VoiceOption } from './providers';

export interface TTSRequest {
  text: string;
  provider: ProviderName;
  model: string;
  voice: string;
  speed?: number;
  format?: 'mp3' | 'wav' | 'opus' | 'pcm';
}

export interface TTSResult {
  id: string;
  provider: ProviderName;
  model: string;
  voice: string;
  text: string;
  audioUrl: string;
  audioBlob: Blob;
  metrics: TTSMetrics;
  timestamp: number;
  error?: string;
}

export interface TTSMetrics {
  ttfb: number; // Time to first byte (ms)
  totalLatency: number; // Total generation time (ms)
  audioSize: number; // Bytes
  audioDuration?: number; // Seconds
  sampleRate?: number;
  format?: string;
}

export interface TTSProviderConfig {
  provider: ProviderName;
  displayName: string;
  models: ModelOption[];
  voices: VoiceOption[];
  defaultModel: string;
  defaultVoice: string;
  supportsStreaming: boolean;
}

export interface TTSComparisonRequest {
  text: string;
  providers: {
    provider: ProviderName;
    model: string;
    voice: string;
  }[];
}

export interface TTSComparisonResult {
  id: string;
  text: string;
  results: TTSResult[];
  timestamp: number;
}
