import { NextRequest, NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';
import { ProviderName } from '@/types/providers';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: providerName } = await params;
  const registry = initializeProviders();
  const provider = registry.getTTSProvider(providerName as ProviderName);

  if (!provider) {
    return NextResponse.json({ error: `TTS provider '${providerName}' not found` }, { status: 404 });
  }

  if (!registry.isProviderConfigured(providerName as ProviderName)) {
    return NextResponse.json({ error: `Provider '${providerName}' is not configured` }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { text, model, voice, speed, format } = body;

    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    const result = await provider.synthesize(
      text,
      model || provider.defaultModel,
      voice || provider.defaultVoice,
      { speed, format }
    );

    return new Response(new Uint8Array(result.audio) as unknown as BodyInit, {
      headers: {
        'Content-Type': result.contentType,
        'X-TTS-TTFB': result.metrics.ttfb.toString(),
        'X-TTS-Total-Latency': result.metrics.totalLatency.toString(),
        'X-TTS-Audio-Size': result.metrics.audioSize.toString(),
        'X-TTS-Model': model || provider.defaultModel,
        'X-TTS-Voice': voice || provider.defaultVoice,
      },
    });
  } catch (error) {
    console.error(`TTS error for ${providerName}:`, error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'TTS synthesis failed' },
      { status: 500 }
    );
  }
}
