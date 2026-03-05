import { ProviderName } from './providers';

export interface ComparisonSession {
  id: string;
  type: 'tts' | 'stt' | 'realtime';
  timestamp: number;
  input: string;
  results: ProviderResult[];
}

export interface ProviderResult {
  provider: ProviderName;
  model: string;
  latency: number;
  success: boolean;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface LatencyBreakdown {
  ttfb?: number;
  processing?: number;
  total: number;
}
