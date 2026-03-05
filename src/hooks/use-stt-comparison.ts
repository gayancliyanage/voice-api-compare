'use client';

import { useState, useCallback } from 'react';
import { ProviderName } from '@/types/providers';
import { STTResult } from '@/types/stt';

interface STTProviderConfig {
  provider: ProviderName;
  model: string;
}

export function useSTTComparison() {
  const [results, setResults] = useState<STTResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const transcribeAll = useCallback(async (audioBlob: Blob, providers: STTProviderConfig[]) => {
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'audio.wav');
      formData.append('providers', JSON.stringify(providers));

      const response = await fetch('/api/stt/compare', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      const sttResults: STTResult[] = data.results.map((r: {
        success: boolean;
        provider: ProviderName;
        model: string;
        transcript?: string;
        confidence?: number;
        words?: STTResult['words'];
        metrics?: STTResult['metrics'];
        error?: string;
      }, i: number) => ({
        id: `${r.provider}-${Date.now()}-${i}`,
        provider: r.provider,
        model: r.model || '',
        transcript: r.transcript || '',
        confidence: r.confidence,
        words: r.words,
        metrics: r.metrics || { totalLatency: 0, audioDuration: 0, realtimeFactor: 0, wordCount: 0, characterCount: 0 },
        timestamp: Date.now(),
        error: r.success ? undefined : r.error,
      }));

      setResults(sttResults);
      return sttResults;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Comparison failed';
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { results, loading, error, transcribeAll };
}
