'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProviderBadge } from '@/components/shared/provider-badge';

interface STTProviderCardProps {
  provider: {
    name: string;
    displayName: string;
    models: { id: string; name: string; description?: string }[];
    defaultModel: string;
  };
  enabled: boolean;
  selectedModel: string;
  onToggle: () => void;
  onModelChange: (model: string) => void;
}

export function STTProviderCard({
  provider,
  enabled,
  selectedModel,
  onToggle,
  onModelChange,
}: STTProviderCardProps) {
  return (
    <Card className={enabled ? 'border-primary/30' : 'opacity-60'}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <ProviderBadge provider={provider.name} />
          <Switch checked={enabled} onCheckedChange={onToggle} />
        </CardTitle>
      </CardHeader>
      {enabled && (
        <CardContent>
          <div>
            <label className="text-xs text-muted-foreground">Model</label>
            <Select value={selectedModel} onValueChange={onModelChange}>
              <SelectTrigger className="h-8 text-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provider.models.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                    {m.description && (
                      <span className="text-muted-foreground ml-2">- {m.description}</span>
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
