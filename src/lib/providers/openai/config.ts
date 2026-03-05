import { ModelOption, VoiceOption } from '@/types/providers';

export const OPENAI_TTS_MODELS: ModelOption[] = [
  { id: 'tts-1', name: 'TTS-1', description: 'Optimized for speed' },
  { id: 'tts-1-hd', name: 'TTS-1 HD', description: 'Optimized for quality' },
  { id: 'gpt-4o-mini-tts', name: 'GPT-4o Mini TTS', description: 'Latest model with instruction following' },
];

export const OPENAI_TTS_VOICES: VoiceOption[] = [
  { id: 'alloy', name: 'Alloy', gender: 'neutral' },
  { id: 'ash', name: 'Ash', gender: 'male' },
  { id: 'ballad', name: 'Ballad', gender: 'male' },
  { id: 'coral', name: 'Coral', gender: 'female' },
  { id: 'echo', name: 'Echo', gender: 'male' },
  { id: 'fable', name: 'Fable', gender: 'male' },
  { id: 'nova', name: 'Nova', gender: 'female' },
  { id: 'onyx', name: 'Onyx', gender: 'male' },
  { id: 'sage', name: 'Sage', gender: 'female' },
  { id: 'shimmer', name: 'Shimmer', gender: 'female' },
];

export const OPENAI_STT_MODELS: ModelOption[] = [
  { id: 'gpt-4o-transcribe', name: 'GPT-4o Transcribe', description: 'Latest transcription model' },
  { id: 'whisper-1', name: 'Whisper-1', description: 'Classic Whisper model' },
];

export const OPENAI_REALTIME_MODELS: ModelOption[] = [
  { id: 'gpt-4o-realtime-preview', name: 'GPT-4o Realtime', description: 'Realtime conversation model' },
  { id: 'gpt-4o-mini-realtime-preview', name: 'GPT-4o Mini Realtime', description: 'Faster, cheaper realtime' },
];
