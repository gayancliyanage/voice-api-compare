import { NextRequest, NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';
import { ProviderName } from '@/types/providers';

export async function POST(request: NextRequest) {
  const registry = initializeProviders();

  try {
    const body = await request.json();
    const { text, providers } = body;

    if (!text || !providers?.length) {
      return NextResponse.json({ error: 'text and providers array required' }, { status: 400 });
    }

    const results = await Promise.allSettled(
      providers.map(async (config: { provider: ProviderName; model: string; voice: string }) => {
        const provider = registry.getTTSProvider(config.provider);
        if (!provider) throw new Error(`Provider '${config.provider}' not found`);

        const result = await provider.synthesize(
          text,
          config.model || provider.defaultModel,
          config.voice || provider.defaultVoice,
        );

        // Convert audio buffer to base64
        const audioBase64 = result.audio.toString('base64');

        return {
          provider: config.provider,
          model: config.model || provider.defaultModel,
          voice: config.voice || provider.defaultVoice,
          audioBase64,
          contentType: result.contentType,
          metrics: result.metrics,
        };
      })
    );

    const response = results.map((result, i) => {
      if (result.status === 'fulfilled') {
        return { success: true, ...result.value };
      }
      return {
        success: false,
        provider: providers[i].provider,
        error: result.reason?.message || 'Unknown error',
      };
    });

    return NextResponse.json({ results: response });
  } catch (error) {
    console.error('TTS comparison error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Comparison failed' },
      { status: 500 }
    );
  }
}
