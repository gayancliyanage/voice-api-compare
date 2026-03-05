import { ProviderName, ModelOption } from './providers';

export interface STTRequest {
  audio: Blob | File;
  provider: ProviderName;
  model: string;
  language?: string;
}

export interface STTResult {
  id: string;
  provider: ProviderName;
  model: string;
  transcript: string;
  confidence?: number;
  words?: WordTimestamp[];
  metrics: STTMetrics;
  timestamp: number;
  error?: string;
}

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  confidence?: number;
}

export interface STTMetrics {
  totalLatency: number;
  audioDuration: number;
  realtimeFactor: number; // latency / audioDuration
  wordCount: number;
  characterCount: number;
}

export interface STTProviderConfig {
  provider: ProviderName;
  displayName: string;
  models: ModelOption[];
  defaultModel: string;
  supportsStreaming: boolean;
  supportedFormats: string[];
}

export interface STTComparisonRequest {
  audioUrl?: string;
  providers: {
    provider: ProviderName;
    model: string;
  }[];
}

export interface STTComparisonResult {
  id: string;
  audioSource: string;
  results: STTResult[];
  timestamp: number;
}
