'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ProviderName } from '@/types/providers';
import { TTSComparisonResult } from '@/types/tts';
import { STTComparisonResult } from '@/types/stt';

interface ProviderSelection {
  provider: ProviderName;
  model: string;
  voice: string;
  enabled: boolean;
}

interface ComparisonStore {
  // TTS state
  ttsText: string;
  ttsProviders: ProviderSelection[];
  ttsResults: TTSComparisonResult[];
  ttsLoading: boolean;

  // STT state
  sttProviders: (Omit<ProviderSelection, 'voice'> & { model: string })[];
  sttResults: STTComparisonResult[];
  sttLoading: boolean;

  // History
  history: (TTSComparisonResult | STTComparisonResult)[];

  // TTS actions
  setTTSText: (text: string) => void;
  setTTSProviders: (providers: ProviderSelection[]) => void;
  toggleTTSProvider: (provider: ProviderName) => void;
  updateTTSProvider: (provider: ProviderName, updates: Partial<ProviderSelection>) => void;
  setTTSResults: (results: TTSComparisonResult) => void;
  setTTSLoading: (loading: boolean) => void;

  // STT actions
  setSTTProviders: (providers: (Omit<ProviderSelection, 'voice'> & { model: string })[]) => void;
  toggleSTTProvider: (provider: ProviderName) => void;
  setSTTResults: (results: STTComparisonResult) => void;
  setSTTLoading: (loading: boolean) => void;

  // History actions
  addToHistory: (result: TTSComparisonResult | STTComparisonResult) => void;
  clearHistory: () => void;
}

export const useComparisonStore = create<ComparisonStore>()(
  persist(
    (set) => ({
      ttsText: '',
      ttsProviders: [],
      ttsResults: [],
      ttsLoading: false,

      sttProviders: [],
      sttResults: [],
      sttLoading: false,

      history: [],

      setTTSText: (text) => set({ ttsText: text }),
      setTTSProviders: (providers) => set({ ttsProviders: providers }),
      toggleTTSProvider: (provider) =>
        set((state) => ({
          ttsProviders: state.ttsProviders.map((p) =>
            p.provider === provider ? { ...p, enabled: !p.enabled } : p
          ),
        })),
      updateTTSProvider: (provider, updates) =>
        set((state) => ({
          ttsProviders: state.ttsProviders.map((p) =>
            p.provider === provider ? { ...p, ...updates } : p
          ),
        })),
      setTTSResults: (results) =>
        set((state) => ({
          ttsResults: [results, ...state.ttsResults].slice(0, 50),
        })),
      setTTSLoading: (loading) => set({ ttsLoading: loading }),

      setSTTProviders: (providers) => set({ sttProviders: providers }),
      toggleSTTProvider: (provider) =>
        set((state) => ({
          sttProviders: state.sttProviders.map((p) =>
            p.provider === provider ? { ...p, enabled: !p.enabled } : p
          ),
        })),
      setSTTResults: (results) =>
        set((state) => ({
          sttResults: [results, ...state.sttResults].slice(0, 50),
        })),
      setSTTLoading: (loading) => set({ sttLoading: loading }),

      addToHistory: (result) =>
        set((state) => ({
          history: [result, ...state.history].slice(0, 100),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'voice-api-compare',
      partialize: (state) => ({
        ttsText: state.ttsText,
        history: state.history,
      }),
    }
  )
);
