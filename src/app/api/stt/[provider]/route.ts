import { NextRequest, NextResponse } from 'next/server';
import { initializeProviders } from '@/lib/providers/init';
import { ProviderName } from '@/types/providers';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: providerName } = await params;
  const registry = initializeProviders();
  const provider = registry.getSTTProvider(providerName as ProviderName);

  if (!provider) {
    return NextResponse.json({ error: `STT provider '${providerName}' not found` }, { status: 404 });
  }

  if (!registry.isProviderConfigured(providerName as ProviderName)) {
    return NextResponse.json({ error: `Provider '${providerName}' is not configured` }, { status: 400 });
  }

  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const model = formData.get('model') as string;
    const language = formData.get('language') as string;

    if (!audioFile) {
      return NextResponse.json({ error: 'audio file is required' }, { status: 400 });
    }

    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());

    const result = await provider.transcribe(
      audioBuffer,
      model || provider.defaultModel,
      { language }
    );

    return NextResponse.json({
      provider: providerName,
      model: model || provider.defaultModel,
      transcript: result.transcript,
      confidence: result.confidence,
      words: result.words,
      metrics: result.metrics,
    });
  } catch (error) {
    console.error(`STT error for ${providerName}:`, error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'STT transcription failed' },
      { status: 500 }
    );
  }
}
