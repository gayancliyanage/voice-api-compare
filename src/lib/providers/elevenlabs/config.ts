import { ModelOption, VoiceOption } from '@/types/providers';

export const ELEVENLABS_TTS_MODELS: ModelOption[] = [
  { id: 'eleven_flash_v2_5', name: 'Flash v2.5', description: 'Low latency, good quality' },
  { id: 'eleven_turbo_v2_5', name: 'Turbo v2.5', description: 'Fast generation' },
  { id: 'eleven_multilingual_v2', name: 'Multilingual v2', description: 'Multi-language support' },
];

export const ELEVENLABS_VOICES: VoiceOption[] = [
  { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', gender: 'male' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah', gender: 'female' },
  { id: 'FGY2WhTYpPnrIDTdsKH5', name: 'Laura', gender: 'female' },
  { id: 'IKne3meq5aSn9XLyUdCD', name: 'Charlie', gender: 'male' },
  { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel', gender: 'male' },
  { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily', gender: 'female' },
];

export const ELEVENLABS_REALTIME_MODELS: ModelOption[] = [
  { id: 'eleven_flash_v2_5', name: 'Flash v2.5', description: 'Low latency streaming' },
];
