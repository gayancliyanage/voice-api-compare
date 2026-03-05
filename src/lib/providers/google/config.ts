import { ModelOption, VoiceOption } from '@/types/providers';

export const GOOGLE_TTS_MODELS: ModelOption[] = [
  { id: 'gemini-2.5-flash-preview-tts', name: 'Gemini 2.5 Flash TTS', description: 'Latest Gemini TTS (multilingual)' },
  { id: 'gemini-2.5-pro-preview-tts', name: 'Gemini 2.5 Pro TTS', description: 'Highest quality Gemini TTS' },
  { id: 'wavenet', name: 'WaveNet', description: 'Cloud TTS neural voices' },
  { id: 'neural2', name: 'Neural2', description: 'Cloud TTS next-gen voices' },
];

export const GOOGLE_GEMINI_VOICES: VoiceOption[] = [
  { id: 'Zephyr', name: 'Zephyr', description: 'Bright' },
  { id: 'Puck', name: 'Puck', description: 'Upbeat' },
  { id: 'Charon', name: 'Charon', description: 'Informative' },
  { id: 'Kore', name: 'Kore', description: 'Firm' },
  { id: 'Fenrir', name: 'Fenrir', description: 'Excitable' },
  { id: 'Leda', name: 'Leda', description: 'Youthful' },
  { id: 'Orus', name: 'Orus', description: 'Firm' },
  { id: 'Aoede', name: 'Aoede', description: 'Breezy' },
  { id: 'Callirrhoe', name: 'Callirrhoe', description: 'Easy-going' },
  { id: 'Autonoe', name: 'Autonoe', description: 'Bright' },
  { id: 'Enceladus', name: 'Enceladus', description: 'Breathy' },
  { id: 'Iapetus', name: 'Iapetus', description: 'Clear' },
  { id: 'Umbriel', name: 'Umbriel', description: 'Easy-going' },
  { id: 'Algieba', name: 'Algieba', description: 'Smooth' },
  { id: 'Despina', name: 'Despina', description: 'Smooth' },
  { id: 'Erinome', name: 'Erinome', description: 'Clear' },
  { id: 'Algenib', name: 'Algenib', description: 'Gravelly' },
  { id: 'Rasalgethi', name: 'Rasalgethi', description: 'Informative' },
  { id: 'Laomedeia', name: 'Laomedeia', description: 'Upbeat' },
  { id: 'Achernar', name: 'Achernar', description: 'Soft' },
  { id: 'Alnilam', name: 'Alnilam', description: 'Firm' },
  { id: 'Schedar', name: 'Schedar', description: 'Even' },
  { id: 'Gacrux', name: 'Gacrux', description: 'Mature' },
  { id: 'Pulcherrima', name: 'Pulcherrima', description: 'Forward' },
  { id: 'Achird', name: 'Achird', description: 'Friendly' },
  { id: 'Zubenelgenubi', name: 'Zubenelgenubi', description: 'Casual' },
  { id: 'Vindemiatrix', name: 'Vindemiatrix', description: 'Gentle' },
  { id: 'Sadachbia', name: 'Sadachbia', description: 'Lively' },
  { id: 'Sadaltager', name: 'Sadaltager', description: 'Knowledgeable' },
  { id: 'Sulafat', name: 'Sulafat', description: 'Warm' },
];

export const GOOGLE_CLOUD_VOICES: VoiceOption[] = [
  { id: 'en-US-Wavenet-A', name: 'Wavenet A', gender: 'male', language: 'en-US' },
  { id: 'en-US-Wavenet-C', name: 'Wavenet C', gender: 'female', language: 'en-US' },
  { id: 'en-US-Wavenet-D', name: 'Wavenet D', gender: 'male', language: 'en-US' },
  { id: 'en-US-Wavenet-F', name: 'Wavenet F', gender: 'female', language: 'en-US' },
  { id: 'en-US-Neural2-A', name: 'Neural2 A', gender: 'male', language: 'en-US' },
  { id: 'en-US-Neural2-C', name: 'Neural2 C', gender: 'female', language: 'en-US' },
  { id: 'en-US-Neural2-D', name: 'Neural2 D', gender: 'male', language: 'en-US' },
  { id: 'en-US-Neural2-F', name: 'Neural2 F', gender: 'female', language: 'en-US' },
];

export const GOOGLE_TTS_VOICES: VoiceOption[] = [
  ...GOOGLE_GEMINI_VOICES,
  ...GOOGLE_CLOUD_VOICES,
];

export const GOOGLE_STT_MODELS: ModelOption[] = [
  { id: 'latest_long', name: 'Latest Long', description: 'Best for long audio' },
  { id: 'latest_short', name: 'Latest Short', description: 'Best for short audio' },
];

export const GOOGLE_LIVE_MODELS: ModelOption[] = [
  { id: 'gemini-2.5-flash-native-audio-preview-12-2025', name: 'Gemini 2.5 Flash Native Audio (Dec)', description: 'Latest native audio model' },
  { id: 'gemini-2.5-flash-native-audio-preview-09-2025', name: 'Gemini 2.5 Flash Native Audio (Sep)', description: 'Stable native audio model' },
];

export const GOOGLE_LIVE_VOICES: VoiceOption[] = GOOGLE_GEMINI_VOICES;
