'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProviderBadge } from '@/components/shared/provider-badge';
import { MetricsCard } from '@/components/shared/metrics-card';
import { AudioPlayer } from '@/components/shared/audio-player';
import { TTSResult } from '@/types/tts';
import { AlertCircle } from 'lucide-react';

interface TTSResultCardProps {
  result: TTSResult;
  bestTTFB?: number;
  bestLatency?: number;
}

export function TTSResultCard({ result, bestTTFB, bestLatency }: TTSResultCardProps) {
  if (result.error) {
    return (
      <Card className="border-destructive/30">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ProviderBadge provider={result.provider} />
            <span className="text-xs text-muted-foreground">{result.model}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="h-4 w-4" />
            {result.error}
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ProviderBadge provider={result.provider} />
          <span className="text-xs text-muted-foreground">{result.model}</span>
          <span className="text-xs text-muted-foreground">/ {result.voice}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {result.audioUrl && <AudioPlayer src={result.audioUrl} compact />}
        <div className="grid grid-cols-3 gap-2">
          <MetricsCard
            label="TTFB"
            value={result.metrics.ttfb}
            unit="ms"
            highlight={bestTTFB === result.metrics.ttfb}
          />
          <MetricsCard
            label="Total Latency"
            value={result.metrics.totalLatency}
            unit="ms"
            highlight={bestLatency === result.metrics.totalLatency}
          />
          <MetricsCard
            label="Size"
            value={formatSize(result.metrics.audioSize)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
