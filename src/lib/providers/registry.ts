import { ProviderName, ProviderConfig, ProviderStatus, Capability } from '@/types/providers';
import { ITTSProvider, ISTTProvider, IRealtimeProvider } from './types';

const PROVIDER_CONFIGS: Record<ProviderName, ProviderConfig> = {
  openai: {
    name: 'openai',
    displayName: 'OpenAI',
    capabilities: ['tts', 'stt', 'realtime'],
    envKeys: ['OPENAI_API_KEY'],
    color: '#10a37f',
  },
  elevenlabs: {
    name: 'elevenlabs',
    displayName: 'ElevenLabs',
    capabilities: ['tts', 'realtime'],
    envKeys: ['ELEVENLABS_API_KEY'],
    color: '#6c47ff',
  },
  google: {
    name: 'google',
    displayName: 'Google',
    capabilities: ['tts', 'stt', 'realtime'],
    envKeys: ['GOOGLE_API_KEY'],
    color: '#4285f4',
  },
  deepgram: {
    name: 'deepgram',
    displayName: 'Deepgram',
    capabilities: ['tts', 'stt', 'realtime'],
    envKeys: ['DEEPGRAM_API_KEY'],
    color: '#13ef93',
  },
  assemblyai: {
    name: 'assemblyai',
    displayName: 'AssemblyAI',
    capabilities: ['stt'],
    envKeys: ['ASSEMBLYAI_API_KEY'],
    color: '#ff6b35',
  },
  azure: {
    name: 'azure',
    displayName: 'Azure Speech',
    capabilities: ['tts', 'stt'],
    envKeys: ['AZURE_SPEECH_KEY', 'AZURE_SPEECH_REGION'],
    color: '#0078d4',
  },
  polly: {
    name: 'polly',
    displayName: 'Amazon Polly',
    capabilities: ['tts'],
    envKeys: ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'],
    color: '#ff9900',
  },
};

class ProviderRegistry {
  private ttsProviders = new Map<ProviderName, ITTSProvider>();
  private sttProviders = new Map<ProviderName, ISTTProvider>();
  private realtimeProviders = new Map<ProviderName, IRealtimeProvider>();

  registerTTS(provider: ITTSProvider) {
    this.ttsProviders.set(provider.name, provider);
  }

  registerSTT(provider: ISTTProvider) {
    this.sttProviders.set(provider.name, provider);
  }

  registerRealtime(provider: IRealtimeProvider) {
    this.realtimeProviders.set(provider.name, provider);
  }

  getTTSProvider(name: ProviderName): ITTSProvider | undefined {
    return this.ttsProviders.get(name);
  }

  getSTTProvider(name: ProviderName): ISTTProvider | undefined {
    return this.sttProviders.get(name);
  }

  getRealtimeProvider(name: ProviderName): IRealtimeProvider | undefined {
    return this.realtimeProviders.get(name);
  }

  getAllTTSProviders(): ITTSProvider[] {
    return Array.from(this.ttsProviders.values());
  }

  getAllSTTProviders(): ISTTProvider[] {
    return Array.from(this.sttProviders.values());
  }

  getAllRealtimeProviders(): IRealtimeProvider[] {
    return Array.from(this.realtimeProviders.values());
  }

  isProviderConfigured(name: ProviderName): boolean {
    const config = PROVIDER_CONFIGS[name];
    if (!config) return false;
    return config.envKeys.every((key) => !!process.env[key]);
  }

  getProviderStatus(): ProviderStatus[] {
    return Object.values(PROVIDER_CONFIGS).map((config) => {
      const configured = config.envKeys.every((key) => !!process.env[key]);
      return {
        name: config.name,
        displayName: config.displayName,
        configured,
        capabilities: {
          tts: configured && config.capabilities.includes('tts'),
          stt: configured && config.capabilities.includes('stt'),
          realtime: configured && config.capabilities.includes('realtime'),
        },
        color: config.color,
      };
    });
  }

  getProviderConfig(name: ProviderName): ProviderConfig | undefined {
    return PROVIDER_CONFIGS[name];
  }

  getConfiguredProviders(capability?: Capability): ProviderName[] {
    return Object.values(PROVIDER_CONFIGS)
      .filter((config) => {
        const configured = config.envKeys.every((key) => !!process.env[key]);
        if (!configured) return false;
        if (capability) return config.capabilities.includes(capability);
        return true;
      })
      .map((c) => c.name);
  }
}

export const registry = new ProviderRegistry();
export { PROVIDER_CONFIGS };
