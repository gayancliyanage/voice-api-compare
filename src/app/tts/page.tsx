'use client';

import { useState, useEffect } from 'react';
import { useProviders } from '@/hooks/use-providers';
import { useTTSComparison } from '@/hooks/use-tts-comparison';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { TTSProviderCard } from '@/components/tts/tts-provider-card';
import { TTSResultCard } from '@/components/tts/tts-result-card';
import { Loader2, Volume2 } from 'lucide-react';

const SAMPLE_TEXTS = [
  'ආයුබෝවන්! ඔබට කොහොමද? මම ඔබට උදව් කරන්න සූදානම්.',
  'ශ්‍රී ලංකාව ඉන්දියන් සාගරයේ පිහිටි අලංකාර දූපතකි. මෙහි බොහෝ ඓතිහාසික සහ සංස්කෘතික උරුමයන් පවතී.',
  'අද කාලගුණය ඉතාමත් හොඳයි. අහස නිල් පාටින් බබළනවා. සුළං සැහැල්ලුවෙන් හමනවා. පිටත ගියොත් හොඳයි.',
  'කෘත්‍රිම බුද්ධිය මගින් පරිගණක වලට මිනිස් හඬට සමාන ලෙස කතා කිරීමේ හැකියාව ලබා දී ඇත. මෙය තාක්ෂණික ලෝකයේ විශාල පෙරළියකි.',
];

interface ProviderState {
  name: string;
  enabled: boolean;
  model: string;
  voice: string;
}

export default function TTSPage() {
  const { data, loading: providersLoading } = useProviders();
  const { results, loading, error, generateAll } = useTTSComparison();
  const [text, setText] = useState(SAMPLE_TEXTS[0]);
  const [providers, setProviders] = useState<ProviderState[]>([]);

  // Initialize provider selections when data loads
  useEffect(() => {
    if (data?.ttsProviders && providers.length === 0) {
      setProviders(
        data.ttsProviders.map((p) => ({
          name: p.name,
          enabled: true,
          model: p.defaultModel,
          voice: p.defaultVoice,
        }))
      );
    }
  }, [data, providers.length]);

  const handleGenerate = () => {
    const selected = providers
      .filter((p) => p.enabled)
      .map((p) => ({
        provider: p.name as import('@/types/providers').ProviderName,
        model: p.model,
        voice: p.voice,
      }));

    if (selected.length === 0 || !text.trim()) return;
    generateAll(text, selected);
  };

  const enabledCount = providers.filter((p) => p.enabled).length;

  // Find best metrics for highlighting
  const successResults = results.filter((r) => !r.error);
  const bestTTFB = successResults.length
    ? Math.min(...successResults.map((r) => r.metrics.ttfb))
    : undefined;
  const bestLatency = successResults.length
    ? Math.min(...successResults.map((r) => r.metrics.totalLatency))
    : undefined;

  if (providersLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Volume2 className="h-6 w-6 text-blue-500" />
          TTS Comparison
        </h1>
        <p className="text-muted-foreground mt-1">
          Compare text-to-speech across providers with latency metrics
        </p>
      </div>

      {/* Text Input */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Input Text</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to synthesize..."
            className="min-h-[100px] resize-none"
          />
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TEXTS.map((sample, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setText(sample)}
              >
                {['සුභ පැතුම්', 'ශ්‍රී ලංකාව', 'කාලගුණය', 'AI තාක්ෂණය'][i]}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Provider Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Providers</h2>
          <Button onClick={handleGenerate} disabled={loading || enabledCount === 0 || !text.trim()}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 mr-2" />
                Generate All ({enabledCount})
              </>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {providers.map((p) => {
            const providerData = data?.ttsProviders.find((tp) => tp.name === p.name);
            if (!providerData) return null;
            return (
              <TTSProviderCard
                key={p.name}
                provider={providerData}
                enabled={p.enabled}
                selectedModel={p.model}
                selectedVoice={p.voice}
                onToggle={() =>
                  setProviders((prev) =>
                    prev.map((pp) =>
                      pp.name === p.name ? { ...pp, enabled: !pp.enabled } : pp
                    )
                  )
                }
                onModelChange={(model) =>
                  setProviders((prev) =>
                    prev.map((pp) => (pp.name === p.name ? { ...pp, model } : pp))
                  )
                }
                onVoiceChange={(voice) =>
                  setProviders((prev) =>
                    prev.map((pp) => (pp.name === p.name ? { ...pp, voice } : pp))
                  )
                }
              />
            );
          })}
        </div>
      </div>

      {/* Error */}
      {error && (
        <Card className="border-destructive/30">
          <CardContent className="p-4 text-destructive text-sm">{error}</CardContent>
        </Card>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Results</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {results.map((result) => (
              <TTSResultCard
                key={result.id}
                result={result}
                bestTTFB={bestTTFB}
                bestLatency={bestLatency}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
