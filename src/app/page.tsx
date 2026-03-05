'use client';

import { useProviders } from '@/hooks/use-providers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Volume2, Mic, Radio, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { data, loading } = useProviders();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const configuredCount = data?.status.filter((s) => s.configured).length || 0;
  const totalCount = data?.status.length || 0;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Voice API Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Compare TTS, STT, and Realtime voice APIs across providers
        </p>
      </div>

      {/* Navigation cards */}
      <div className="grid grid-cols-3 gap-4">
        <Link href="/tts">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Volume2 className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="font-semibold">Text to Speech</p>
                <p className="text-sm text-muted-foreground">
                  {data?.ttsProviders.length || 0} providers
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/stt">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Mic className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="font-semibold">Speech to Text</p>
                <p className="text-sm text-muted-foreground">
                  {data?.sttProviders.length || 0} providers
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/realtime">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Radio className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="font-semibold">Realtime Voice</p>
                <p className="text-sm text-muted-foreground">
                  {data?.realtimeProviders.length || 0} providers
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Provider Status Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Provider Status
            <Badge variant="secondary">
              {configuredCount}/{totalCount} configured
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-1">
            <div className="grid grid-cols-5 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
              <div>Provider</div>
              <div>Status</div>
              <div className="text-center">TTS</div>
              <div className="text-center">STT</div>
              <div className="text-center">Realtime</div>
            </div>

            {data?.status.map((provider) => (
              <div
                key={provider.name}
                className="grid grid-cols-5 gap-4 items-center px-4 py-3 rounded-lg hover:bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: provider.color }}
                  />
                  <span className="font-medium">{provider.displayName}</span>
                </div>
                <div>
                  {provider.configured ? (
                    <Badge variant="default" className="bg-green-600 hover:bg-green-700">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Configured
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <XCircle className="h-3 w-3 mr-1" />
                      Not set
                    </Badge>
                  )}
                </div>
                <div className="text-center">
                  <CapabilityDot active={provider.capabilities.tts} />
                </div>
                <div className="text-center">
                  <CapabilityDot active={provider.capabilities.stt} />
                </div>
                <div className="text-center">
                  <CapabilityDot active={provider.capabilities.realtime} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CapabilityDot({ active }: { active: boolean }) {
  return (
    <div className="flex justify-center">
      <div
        className={`h-3 w-3 rounded-full ${
          active ? 'bg-green-500' : 'bg-muted-foreground/20'
        }`}
      />
    </div>
  );
}
