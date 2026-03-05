'use client';

import { useState, useEffect } from 'react';
import { ProviderStatus } from '@/types/providers';

interface ProviderData {
  status: ProviderStatus[];
  ttsProviders: Array<{
    name: string;
    displayName: string;
    models: Array<{ id: string; name: string; description?: string }>;
    voices: Array<{ id: string; name: string; gender?: string }>;
    defaultModel: string;
    defaultVoice: string;
  }>;
  sttProviders: Array<{
    name: string;
    displayName: string;
    models: Array<{ id: string; name: string; description?: string }>;
    defaultModel: string;
    supportedFormats: string[];
  }>;
  realtimeProviders: Array<{
    name: string;
    displayName: string;
    models: Array<{ id: string; name: string; description?: string }>;
    voices: Array<{ id: string; name: string; gender?: string }>;
    defaultModel: string;
    defaultVoice: string;
    connectionType: string;
  }>;
}

export function useProviders() {
  const [data, setData] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/providers')
      .then((res) => res.json())
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
