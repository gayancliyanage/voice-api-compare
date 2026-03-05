'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useProviders } from '@/hooks/use-providers';
import { useSTTComparison } from '@/hooks/use-stt-comparison';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { STTProviderCard } from '@/components/stt/stt-provider-card';
import { STTResultCard } from '@/components/stt/stt-result-card';
import { Loader2, Mic, Upload, Square, Trash2 } from 'lucide-react';
import { ProviderName } from '@/types/providers';

interface ProviderState {
  name: string;
  enabled: boolean;
  model: string;
}

export default function STTPage() {
  const { data, loading: providersLoading } = useProviders();
  const { results, loading, error, transcribeAll } = useSTTComparison();
  const [providers, setProviders] = useState<ProviderState[]>([]);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (data?.sttProviders && providers.length === 0) {
      setProviders(
        data.sttProviders.map((p) => ({
          name: p.name,
          enabled: true,
          model: p.defaultModel,
        }))
      );
    }
  }, [data, providers.length]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };

      mediaRecorder.start(100);
      setRecording(true);
      setRecordDuration(0);
      const start = Date.now();
      timerRef.current = setInterval(() => {
        setRecordDuration(Math.floor((Date.now() - start) / 1000));
      }, 1000);
    } catch (err) {
      console.error('Failed to start recording:', err);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioBlob(file);
      setAudioUrl(URL.createObjectURL(file));
    }
  };

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordDuration(0);
  };

  const handleTranscribe = () => {
    if (!audioBlob) return;
    const selected = providers
      .filter((p) => p.enabled)
      .map((p) => ({
        provider: p.name as ProviderName,
        model: p.model,
      }));
    if (selected.length === 0) return;
    transcribeAll(audioBlob, selected);
  };

  const enabledCount = providers.filter((p) => p.enabled).length;
  const successResults = results.filter((r) => !r.error);
  const bestLatency = successResults.length
    ? Math.min(...successResults.map((r) => r.metrics.totalLatency))
    : undefined;

  if (providersLoading) {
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
          <Mic className="h-6 w-6 text-green-500" />
          STT Comparison
        </h1>
        <p className="text-muted-foreground mt-1">
          Compare speech-to-text across providers with accuracy metrics
        </p>
      </div>

      {/* Audio Input */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Audio Input</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            {!recording ? (
              <Button onClick={startRecording} variant={audioBlob ? 'outline' : 'default'}>
                <Mic className="h-4 w-4 mr-2" />
                {audioBlob ? 'Re-record' : 'Record'}
              </Button>
            ) : (
              <Button onClick={stopRecording} variant="destructive">
                <Square className="h-4 w-4 mr-2" />
                Stop ({recordDuration}s)
              </Button>
            )}

            <span className="text-sm text-muted-foreground">or</span>

            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Upload File
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {recording && (
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
                <span className="text-sm text-muted-foreground">Recording...</span>
              </div>
            )}
          </div>

          {audioUrl && !recording && (
            <div className="flex items-center gap-3">
              <audio controls src={audioUrl} className="h-10 flex-1" />
              <Button variant="ghost" size="icon" onClick={clearAudio}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Provider Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Providers</h2>
          <Button
            onClick={handleTranscribe}
            disabled={loading || enabledCount === 0 || !audioBlob}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Transcribing...
              </>
            ) : (
              <>
                <Mic className="h-4 w-4 mr-2" />
                Transcribe All ({enabledCount})
              </>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {providers.map((p) => {
            const providerData = data?.sttProviders.find((sp) => sp.name === p.name);
            if (!providerData) return null;
            return (
              <STTProviderCard
                key={p.name}
                provider={providerData}
                enabled={p.enabled}
                selectedModel={p.model}
                onToggle={() =>
                  setProviders((prev) =>
                    prev.map((pp) =>
                      pp.name === p.name ? { ...pp, enabled: !pp.enabled } : pp
                    )
                  )
                }
                onModelChange={(model) =>
                  setProviders((prev) =>
                    prev.map((pp) => (pp.name === p.name ? { ...pp, model } : pp))
                  )
                }
              />
            );
          })}
        </div>
      </div>

      {/* Error */}
      {error && (
        <Card className="border-destructive/30">
          <CardContent className="p-4 text-destructive text-sm">{error}</CardContent>
        </Card>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Results</h2>
          <div className="grid grid-cols-1 gap-4">
            {results.map((result) => (
              <STTResultCard
                key={result.id}
                result={result}
                bestLatency={bestLatency}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
