'use client';

import { useState, useCallback } from 'react';
import { ProviderName } from '@/types/providers';
import { TTSResult } from '@/types/tts';

interface TTSProviderConfig {
  provider: ProviderName;
  model: string;
  voice: string;
}

export function useTTSComparison() {
  const [results, setResults] = useState<TTSResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateAll = useCallback(async (text: string, providers: TTSProviderConfig[]) => {
    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await fetch('/api/tts/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, providers }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const ttsResults: TTSResult[] = data.results.map((r: {
        success: boolean;
        provider: ProviderName;
        model: string;
        voice: string;
        audioBase64?: string;
        contentType?: string;
        metrics?: TTSResult['metrics'];
        error?: string;
      }, i: number) => {
        if (r.success && r.audioBase64) {
          const binary = atob(r.audioBase64);
          const bytes = new Uint8Array(binary.length);
          for (let j = 0; j < binary.length; j++) {
            bytes[j] = binary.charCodeAt(j);
          }
          const blob = new Blob([bytes], { type: r.contentType || 'audio/mp3' });
          const audioUrl = URL.createObjectURL(blob);

          return {
            id: `${r.provider}-${Date.now()}-${i}`,
            provider: r.provider,
            model: r.model,
            voice: r.voice,
            text,
            audioUrl,
            audioBlob: blob,
            metrics: r.metrics!,
            timestamp: Date.now(),
          };
        }

        return {
          id: `${r.provider}-${Date.now()}-${i}`,
          provider: r.provider,
          model: r.model || '',
          voice: r.voice || '',
          text,
          audioUrl: '',
          audioBlob: new Blob(),
          metrics: { ttfb: 0, totalLatency: 0, audioSize: 0 },
          timestamp: Date.now(),
          error: r.error || 'Failed',
        };
      });

      setResults(ttsResults);
      return ttsResults;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Comparison failed';
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const generateSingle = useCallback(async (text: string, provider: ProviderName, model: string, voice: string): Promise<TTSResult | null> => {
    try {
      const response = await fetch(`/api/tts/${provider}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, model, voice }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);

      return {
        id: `${provider}-${Date.now()}`,
        provider,
        model,
        voice,
        text,
        audioUrl,
        audioBlob: blob,
        metrics: {
          ttfb: parseInt(response.headers.get('X-TTS-TTFB') || '0'),
          totalLatency: parseInt(response.headers.get('X-TTS-Total-Latency') || '0'),
          audioSize: parseInt(response.headers.get('X-TTS-Audio-Size') || '0'),
        },
        timestamp: Date.now(),
      };
    } catch (err) {
      return null;
    }
  }, []);

  return { results, loading, error, generateAll, generateSingle };
}
