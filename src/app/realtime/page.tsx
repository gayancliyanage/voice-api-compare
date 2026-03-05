'use client';

import { useState } from 'react';
import { useProviders } from '@/hooks/use-providers';
import { RealtimeProviderCard } from '@/components/realtime/realtime-provider-card';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Radio, MessageSquare } from 'lucide-react';

export default function RealtimePage() {
  const { data, loading } = useProviders();
  const [systemPrompt, setSystemPrompt] = useState('');

  if (loading) {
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
          <Radio className="h-6 w-6 text-purple-500" />
          Realtime Voice
        </h1>
        <p className="text-muted-foreground mt-1">
          Compare live voice conversation across providers simultaneously
        </p>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4">
          <label className="text-sm font-medium flex items-center gap-2 mb-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            System Prompt
          </label>
          <Textarea
            placeholder="e.g. You are a helpful Sinhala tutor. Respond in Sinhala when appropriate."
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={2}
            className="resize-none text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1.5">
            Shared across all providers. Set before connecting.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data?.realtimeProviders.map((provider) => (
          <RealtimeProviderCard key={provider.name} provider={provider} systemPrompt={systemPrompt} />
        ))}
      </div>

      {(!data?.realtimeProviders || data.realtimeProviders.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          No realtime providers configured. Add API keys in .env.local to get started.
        </div>
      )}
    </div>
  );
}
