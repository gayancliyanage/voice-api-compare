import { NextRequest, NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';
import { ProviderName } from '@/types/providers';

export async function POST(request: NextRequest) {
  const registry = initializeProviders();

  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const providersJson = formData.get('providers') as string;

    if (!audioFile || !providersJson) {
      return NextResponse.json({ error: 'audio and providers required' }, { status: 400 });
    }

    const providers: { provider: ProviderName; model: string }[] = JSON.parse(providersJson);
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());

    const results = await Promise.allSettled(
      providers.map(async (config) => {
        const provider = registry.getSTTProvider(config.provider);
        if (!provider) throw new Error(`Provider '${config.provider}' not found`);

        const result = await provider.transcribe(
          audioBuffer,
          config.model || provider.defaultModel,
        );

        return {
          provider: config.provider,
          model: config.model || provider.defaultModel,
          transcript: result.transcript,
          confidence: result.confidence,
          words: result.words,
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
    console.error('STT comparison error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Comparison failed' },
      { status: 500 }
    );
  }
}
