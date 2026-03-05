import { ModelOption, VoiceOption } from '@/types/providers';

export const AZURE_TTS_MODELS: ModelOption[] = [
  { id: 'neural', name: 'Neural', description: 'Standard neural voices' },
  { id: 'neural-hd', name: 'Neural HD', description: 'High-definition neural voices' },
];

export const AZURE_TTS_VOICES: VoiceOption[] = [
  { id: 'en-US-JennyNeural', name: 'Jenny', gender: 'female', language: 'en-US' },
  { id: 'en-US-GuyNeural', name: 'Guy', gender: 'male', language: 'en-US' },
  { id: 'en-US-AriaNeural', name: 'Aria', gender: 'female', language: 'en-US' },
  { id: 'en-US-DavisNeural', name: 'Davis', gender: 'male', language: 'en-US' },
  { id: 'en-US-AmberNeural', name: 'Amber', gender: 'female', language: 'en-US' },
  { id: 'en-US-AnaNeural', name: 'Ana', gender: 'female', language: 'en-US' },
  { id: 'en-US-AndrewNeural', name: 'Andrew', gender: 'male', language: 'en-US' },
  { id: 'en-US-EmmaNeural', name: 'Emma', gender: 'female', language: 'en-US' },
  { id: 'en-US-BrianNeural', name: 'Brian', gender: 'male', language: 'en-US' },
];

export const AZURE_STT_MODELS: ModelOption[] = [
  { id: 'default', name: 'Default', description: 'Azure Speech to Text' },
];
