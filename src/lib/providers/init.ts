import { registry } from './registry';
import { OpenAITTSProvider } from './openai/tts';
import { OpenAISTTProvider } from './openai/stt';
import { OpenAIRealtimeProvider } from './openai/realtime';
import { ElevenLabsTTSProvider } from './elevenlabs/tts';
import { ElevenLabsRealtimeProvider } from './elevenlabs/realtime';
import { GoogleTTSProvider } from './google/tts';
import { GoogleSTTProvider } from './google/stt';
import { GoogleLiveProvider } from './google/live';
import { DeepgramTTSProvider } from './deepgram/tts';
import { DeepgramSTTProvider } from './deepgram/stt';
import { DeepgramAgentProvider } from './deepgram/agent';
import { AssemblyAISTTProvider } from './assemblyai/stt';
import { AzureTTSProvider } from './azure/tts';
import { AzureSTTProvider } from './azure/stt';
import { PollyTTSProvider } from './polly/tts';

let initialized = false;

export function initializeProviders() {
  if (initialized) return registry;

  // TTS providers
  registry.registerTTS(new OpenAITTSProvider());
  registry.registerTTS(new ElevenLabsTTSProvider());
  registry.registerTTS(new GoogleTTSProvider());
  registry.registerTTS(new DeepgramTTSProvider());
  registry.registerTTS(new AzureTTSProvider());
  registry.registerTTS(new PollyTTSProvider());

  // STT providers
  registry.registerSTT(new OpenAISTTProvider());
  registry.registerSTT(new GoogleSTTProvider());
  registry.registerSTT(new DeepgramSTTProvider());
  registry.registerSTT(new AssemblyAISTTProvider());
  registry.registerSTT(new AzureSTTProvider());

  // Realtime providers
  registry.registerRealtime(new OpenAIRealtimeProvider());
  registry.registerRealtime(new ElevenLabsRealtimeProvider());
  registry.registerRealtime(new GoogleLiveProvider());
  registry.registerRealtime(new DeepgramAgentProvider());

  initialized = true;
  return registry;
}
