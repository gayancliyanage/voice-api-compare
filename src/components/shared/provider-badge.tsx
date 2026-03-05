'use client';

import { Badge } from '@/components/ui/badge';

const PROVIDER_COLORS: Record<string, string> = {
  openai: 'bg-[#10a37f]/10 text-[#10a37f] border-[#10a37f]/20',
  elevenlabs: 'bg-[#6c47ff]/10 text-[#6c47ff] border-[#6c47ff]/20',
  google: 'bg-[#4285f4]/10 text-[#4285f4] border-[#4285f4]/20',
  deepgram: 'bg-[#13ef93]/10 text-[#0a7a4a] border-[#13ef93]/20',
  assemblyai: 'bg-[#ff6b35]/10 text-[#ff6b35] border-[#ff6b35]/20',
  azure: 'bg-[#0078d4]/10 text-[#0078d4] border-[#0078d4]/20',
  polly: 'bg-[#ff9900]/10 text-[#ff9900] border-[#ff9900]/20',
};

const PROVIDER_NAMES: Record<string, string> = {
  openai: 'OpenAI',
  elevenlabs: 'ElevenLabs',
  google: 'Google',
  deepgram: 'Deepgram',
  assemblyai: 'AssemblyAI',
  azure: 'Azure',
  polly: 'Polly',
};

export function ProviderBadge({ provider }: { provider: string }) {
  return (
    <Badge variant="outline" className={PROVIDER_COLORS[provider] || ''}>
      {PROVIDER_NAMES[provider] || provider}
    </Badge>
  );
}
