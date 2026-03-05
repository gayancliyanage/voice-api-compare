import { ModelOption, VoiceOption } from '@/types/providers';

export const DEEPGRAM_TTS_MODELS: ModelOption[] = [
  { id: 'aura-asteria-en', name: 'Aura Asteria', description: 'Female English voice' },
  { id: 'aura-luna-en', name: 'Aura Luna', description: 'Female English voice' },
  { id: 'aura-stella-en', name: 'Aura Stella', description: 'Female English voice' },
  { id: 'aura-athena-en', name: 'Aura Athena', description: 'Female English voice' },
  { id: 'aura-hera-en', name: 'Aura Hera', description: 'Female English voice' },
  { id: 'aura-orion-en', name: 'Aura Orion', description: 'Male English voice' },
  { id: 'aura-arcas-en', name: 'Aura Arcas', description: 'Male English voice' },
  { id: 'aura-perseus-en', name: 'Aura Perseus', description: 'Male English voice' },
  { id: 'aura-angus-en', name: 'Aura Angus', description: 'Male English voice (Irish accent)' },
  { id: 'aura-orpheus-en', name: 'Aura Orpheus', description: 'Male English voice' },
  { id: 'aura-helios-en', name: 'Aura Helios', description: 'Male English voice (British)' },
  { id: 'aura-zeus-en', name: 'Aura Zeus', description: 'Male English voice' },
];

export const DEEPGRAM_STT_MODELS: ModelOption[] = [
  { id: 'nova-2', name: 'Nova-2', description: 'Best accuracy and speed' },
  { id: 'nova-2-general', name: 'Nova-2 General', description: 'General purpose' },
  { id: 'enhanced', name: 'Enhanced', description: 'Enhanced accuracy' },
  { id: 'base', name: 'Base', description: 'Fast, basic transcription' },
];

export const DEEPGRAM_REALTIME_MODELS: ModelOption[] = [
  { id: 'aura-asteria-en', name: 'Aura Asteria (Agent)', description: 'Voice Agent API' },
];

export const DEEPGRAM_REALTIME_VOICES: VoiceOption[] = [
  { id: 'aura-asteria-en', name: 'Asteria', gender: 'female' },
  { id: 'aura-orion-en', name: 'Orion', gender: 'male' },
];
