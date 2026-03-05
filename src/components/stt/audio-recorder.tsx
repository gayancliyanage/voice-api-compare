'use client';

import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, Square, Trash2 } from 'lucide-react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

export function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const {
    recording,
    audioBlob,
    audioUrl,
    duration,
    startRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder();

  const handleStop = () => {
    stopRecording();
    // Use a slight delay to ensure blob is ready
    setTimeout(() => {
      const recorder = document.querySelector('audio') as HTMLAudioElement;
      // The blob will be available via the hook state
    }, 100);
  };

  // Notify parent when recording is complete
  if (audioBlob && !recording) {
    // Trigger on next render cycle
    setTimeout(() => onRecordingComplete(audioBlob), 0);
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          {!recording ? (
            <Button onClick={startRecording} variant={audioBlob ? 'outline' : 'default'}>
              <Mic className="h-4 w-4 mr-2" />
              {audioBlob ? 'Re-record' : 'Record'}
            </Button>
          ) : (
            <Button onClick={handleStop} variant="destructive">
              <Square className="h-4 w-4 mr-2" />
              Stop ({duration}s)
            </Button>
          )}

          {recording && (
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm text-muted-foreground">Recording...</span>
            </div>
          )}

          {audioUrl && !recording && (
            <>
              <audio controls src={audioUrl} className="h-8 flex-1" />
              <Button variant="ghost" size="icon" onClick={clearRecording}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
