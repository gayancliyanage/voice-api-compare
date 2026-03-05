import { ModelOption, VoiceOption } from '@/types/providers';

export const POLLY_TTS_MODELS: ModelOption[] = [
  { id: 'neural', name: 'Neural', description: 'Neural TTS engine' },
  { id: 'standard', name: 'Standard', description: 'Standard TTS engine' },
  { id: 'generative', name: 'Generative', description: 'Long-form generative engine' },
];

export const POLLY_TTS_VOICES: VoiceOption[] = [
  { id: 'Joanna', name: 'Joanna', gender: 'female', language: 'en-US' },
  { id: 'Matthew', name: 'Matthew', gender: 'male', language: 'en-US' },
  { id: 'Ivy', name: 'Ivy', gender: 'female', language: 'en-US' },
  { id: 'Kendra', name: 'Kendra', gender: 'female', language: 'en-US' },
  { id: 'Kimberly', name: 'Kimberly', gender: 'female', language: 'en-US' },
  { id: 'Salli', name: 'Salli', gender: 'female', language: 'en-US' },
  { id: 'Joey', name: 'Joey', gender: 'male', language: 'en-US' },
  { id: 'Justin', name: 'Justin', gender: 'male', language: 'en-US' },
  { id: 'Kevin', name: 'Kevin', gender: 'male', language: 'en-US' },
  { id: 'Ruth', name: 'Ruth', gender: 'female', language: 'en-US' },
  { id: 'Stephen', name: 'Stephen', gender: 'male', language: 'en-US' },
];
