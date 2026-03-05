'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ProviderBadge } from '@/components/shared/provider-badge';
import { useRealtimeSession } from '@/hooks/use-realtime-session';
import { ProviderName } from '@/types/providers';
import { Phone, PhoneOff, Loader2, Wifi, WifiOff } from 'lucide-react';

interface RealtimeProviderCardProps {
  provider: {
    name: string;
    displayName: string;
    models: { id: string; name: string; description?: string }[];
    voices: { id: string; name: string; gender?: string }[];
    defaultModel: string;
    defaultVoice: string;
    connectionType: string;
  };
  systemPrompt?: string;
}

export function RealtimeProviderCard({ provider, systemPrompt }: RealtimeProviderCardProps) {
  const [model, setModel] = useState(provider.defaultModel);
  const [voice, setVoice] = useState(provider.defaultVoice);
  const session = useRealtimeSession(provider.name as ProviderName);

  const statusColor = {
    disconnected: 'bg-muted-foreground/20',
    connecting: 'bg-yellow-500 animate-pulse',
    connected: 'bg-green-500',
    error: 'bg-red-500',
  }[session.connectionState];

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center gap-2">
            <ProviderBadge provider={provider.name} />
            <div className={`h-2.5 w-2.5 rounded-full ${statusColor}`} />
          </div>
          <Badge variant="outline" className="text-xs">
            {provider.connectionType === 'webrtc' ? 'WebRTC' : 'WebSocket'}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {/* Model/Voice Selectors */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-muted-foreground">Model</label>
            <Select value={model} onValueChange={setModel} disabled={session.connectionState === 'connected'}>
              <SelectTrigger className="h-8 text-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provider.models.map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Voice</label>
            <Select value={voice} onValueChange={setVoice} disabled={session.connectionState === 'connected'}>
              <SelectTrigger className="h-8 text-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {provider.voices.map((v) => (
                  <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Connect/Disconnect */}
        <div className="flex gap-2">
          {session.connectionState === 'disconnected' || session.connectionState === 'error' ? (
            <Button
              className="flex-1"
              onClick={() => session.connect(model, voice, systemPrompt)}
            >
              <Phone className="h-4 w-4 mr-2" />
              Connect
            </Button>
          ) : session.connectionState === 'connecting' ? (
            <Button className="flex-1" disabled>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Connecting...
            </Button>
          ) : (
            <Button className="flex-1" variant="destructive" onClick={session.disconnect}>
              <PhoneOff className="h-4 w-4 mr-2" />
              Disconnect
            </Button>
          )}
        </div>

        {/* Connection Info */}
        {session.connectionState === 'connected' && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Wifi className="h-3 w-3 text-green-500" />
            Connected
            {session.connectionLatency && (
              <span>({session.connectionLatency}ms)</span>
            )}
          </div>
        )}

        {session.error && (
          <div className="flex items-center gap-2 text-xs text-destructive">
            <WifiOff className="h-3 w-3" />
            {session.error}
          </div>
        )}

        {/* Transcript */}
        <div className="border rounded-lg">
          <div className="px-3 py-2 border-b bg-muted/50 text-xs font-medium text-muted-foreground">
            Transcript
          </div>
          <ScrollArea className="h-[200px]">
            <div className="p-3 space-y-2">
              {session.transcript.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  {session.connectionState === 'connected'
                    ? 'Start speaking...'
                    : 'Connect to start a conversation'}
                </p>
              ) : (
                session.transcript.map((turn, i) => (
                  <div key={i} className={`text-sm ${turn.role === 'user' ? 'text-right' : ''}`}>
                    <span className="text-xs text-muted-foreground">
                      {turn.role === 'user' ? 'You' : 'AI'}:
                    </span>
                    <p className={`mt-0.5 px-3 py-1.5 rounded-lg inline-block max-w-[80%] ${
                      turn.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}>
                      {turn.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
