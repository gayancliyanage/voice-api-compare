'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProviderBadge } from '@/components/shared/provider-badge';

interface TTSProviderCardProps {
  provider: {
    name: string;
    displayName: string;
    models: { id: string; name: string; description?: string }[];
    voices: { id: string; name: string; gender?: string }[];
    defaultModel: string;
    defaultVoice: string;
  };
  enabled: boolean;
  selectedModel: string;
  selectedVoice: string;
  onToggle: () => void;
  onModelChange: (model: string) => void;
  onVoiceChange: (voice: string) => void;
}

export function TTSProviderCard({
  provider,
  enabled,
  selectedModel,
  selectedVoice,
  onToggle,
  onModelChange,
  onVoiceChange,
}: TTSProviderCardProps) {
  return (
    <Card className={enabled ? 'border-primary/30' : 'opacity-60'}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <ProviderBadge provider={provider.name} />
          </div>
          <Switch checked={enabled} onCheckedChange={onToggle} />
        </CardTitle>
      </CardHeader>
      {enabled && (
        <CardContent className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground">Model</label>
            <Select value={selectedModel} onValueChange={onModelChange}>
              <SelectTrigger className="h-8 text-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provider.models.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <span>{m.name}</span>
                    {m.description && (
                      <span className="text-muted-foreground ml-2">- {m.description}</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Voice</label>
            <Select value={selectedVoice} onValueChange={onVoiceChange}>
              <SelectTrigger className="h-8 text-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provider.voices.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                    {v.gender && (
                      <span className="text-muted-foreground ml-1">({v.gender})</span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
