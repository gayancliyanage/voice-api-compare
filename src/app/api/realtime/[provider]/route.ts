import { NextRequest, NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';
import { ProviderName } from '@/types/providers';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: providerName } = await params;
  const registry = initializeProviders();
  const provider = registry.getRealtimeProvider(providerName as ProviderName);

  if (!provider) {
    return NextResponse.json({ error: `Realtime provider '${providerName}' not found` }, { status: 404 });
  }

  if (!registry.isProviderConfigured(providerName as ProviderName)) {
    return NextResponse.json({ error: `Provider '${providerName}' is not configured` }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { model, voice, systemPrompt } = body;

    const sessionConfig = await provider.getSessionConfig(
      model || provider.defaultModel,
      voice || provider.defaultVoice,
      systemPrompt || undefined,
    );

    return NextResponse.json({
      provider: providerName,
      connectionType: provider.connectionType,
      ...sessionConfig,
    });
  } catch (error) {
    console.error(`Realtime session error for ${providerName}:`, error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Session creation failed' },
      { status: 500 }
    );
  }
}
