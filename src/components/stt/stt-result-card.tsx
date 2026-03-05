'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProviderBadge } from '@/components/shared/provider-badge';
import { MetricsCard } from '@/components/shared/metrics-card';
import { STTResult } from '@/types/stt';
import { AlertCircle } from 'lucide-react';

interface STTResultCardProps {
  result: STTResult;
  bestLatency?: number;
}

export function STTResultCard({ result, bestLatency }: STTResultCardProps) {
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

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ProviderBadge provider={result.provider} />
          <span className="text-xs text-muted-foreground">{result.model}</span>
          {result.confidence != null && (
            <span className="text-xs text-muted-foreground ml-auto">
              {(result.confidence * 100).toFixed(1)}% confidence
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-3 bg-muted rounded-lg">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.transcript}</p>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <MetricsCard
            label="Latency"
            value={result.metrics.totalLatency}
            unit="ms"
            highlight={bestLatency === result.metrics.totalLatency}
          />
          <MetricsCard
            label="RT Factor"
            value={result.metrics.realtimeFactor.toFixed(2)}
            unit="x"
          />
          <MetricsCard
            label="Words"
            value={result.metrics.wordCount}
          />
          <MetricsCard
            label="Characters"
            value={result.metrics.characterCount}
          />
        </div>
      </CardContent>
    </Card>
  );
}
