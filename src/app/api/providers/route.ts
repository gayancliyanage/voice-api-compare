import { NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';

export async function GET() {
  const registry = initializeProviders();
  const status = registry.getProviderStatus();

  const ttsProviders = registry.getAllTTSProviders().map((p) => ({
    name: p.name,
    displayName: p.displayName,
    models: p.models,
    voices: p.voices,
    defaultModel: p.defaultModel,
    defaultVoice: p.defaultVoice,
  }));

  const sttProviders = registry.getAllSTTProviders().map((p) => ({
    name: p.name,
    displayName: p.displayName,
    models: p.models,
    defaultModel: p.defaultModel,
    supportedFormats: p.supportedFormats,
  }));

  const realtimeProviders = registry.getAllRealtimeProviders().map((p) => ({
    name: p.name,
    displayName: p.displayName,
    models: p.models,
    voices: p.voices,
    defaultModel: p.defaultModel,
    defaultVoice: p.defaultVoice,
    connectionType: p.connectionType,
  }));

  return NextResponse.json({
    status,
    ttsProviders,
    sttProviders,
    realtimeProviders,
  });
}
