export type ProviderName =
  | 'openai'
  | 'elevenlabs'
  | 'google'
  | 'deepgram'
  | 'assemblyai'
  | 'azure'
  | 'polly';

export type Capability = 'tts' | 'stt' | 'realtime';

export interface ProviderConfig {
  name: ProviderName;
  displayName: string;
  capabilities: Capability[];
  envKeys: string[];
  color: string;
  icon?: string;
}

export interface ProviderStatus {
  name: ProviderName;
  displayName: string;
  configured: boolean;
  capabilities: {
    tts: boolean;
    stt: boolean;
    realtime: boolean;
  };
  color: string;
}

export interface VoiceOption {
  id: string;
  name: string;
  description?: string;
  gender?: string;
  language?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  description?: string;
}
