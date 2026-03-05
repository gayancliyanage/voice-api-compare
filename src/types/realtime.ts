import { ProviderName, ModelOption, VoiceOption } from './providers';

export type RealtimeConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';
export type VoiceAgentState = 'IDLE' | 'LISTENING' | 'THINKING' | 'SPEAKING';

export interface RealtimeConfig {
  provider: ProviderName;
  model: string;
  voice: string;
  instructions?: string;
}

export interface RealtimeSession {
  id: string;
  provider: ProviderName;
  model: string;
  voice: string;
  connectionState: RealtimeConnectionState;
  voiceState: VoiceAgentState;
  transcript: ConversationTurn[];
  metrics: RealtimeMetrics;
  startTime?: number;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  latency?: number;
}

export interface RealtimeMetrics {
  connectionLatency?: number;
  averageTurnLatency?: number;
  turnCount: number;
  totalDuration?: number;
}

export interface RealtimeProviderConfig {
  provider: ProviderName;
  displayName: string;
  models: ModelOption[];
  voices: VoiceOption[];
  defaultModel: string;
  defaultVoice: string;
  connectionType: 'websocket' | 'webrtc';
}
