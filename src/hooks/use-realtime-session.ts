'use client';

import { useState, useRef, useCallback } from 'react';
import { ProviderName } from '@/types/providers';
import { RealtimeConnectionState, VoiceAgentState, ConversationTurn } from '@/types/realtime';

interface RealtimeSessionState {
  connectionState: RealtimeConnectionState;
  voiceState: VoiceAgentState;
  transcript: ConversationTurn[];
  connectionLatency?: number;
  error?: string;
}

export function useRealtimeSession(provider: ProviderName) {
  const [state, setState] = useState<RealtimeSessionState>({
    connectionState: 'disconnected',
    voiceState: 'IDLE',
    transcript: [],
  });

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);

  const addTurn = useCallback((role: 'user' | 'assistant', text: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      transcript: [...prev.transcript, { role, text, timestamp: Date.now() }],
    }));
  }, []);

  // Play PCM16 base64 audio chunk through speakers, queued sequentially
  const playPCMAudio = useCallback((base64Audio: string, sampleRate: number) => {
    try {
      if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
        playbackCtxRef.current = new AudioContext({ sampleRate });
        nextPlayTimeRef.current = 0;
      }
      const ctx = playbackCtxRef.current;

      // Decode base64 to Int16 PCM
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const int16 = new Int16Array(bytes.buffer);

      // Convert Int16 to Float32 for Web Audio
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768;
      }

      // Create and play audio buffer, queued to avoid overlapping chunks
      const audioBuffer = ctx.createBuffer(1, float32.length, sampleRate);
      audioBuffer.getChannelData(0).set(float32);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      const now = ctx.currentTime;
      const startTime = Math.max(now, nextPlayTimeRef.current);
      source.start(startTime);
      nextPlayTimeRef.current = startTime + audioBuffer.duration;
    } catch (err) {
      console.error('Audio playback error:', err);
    }
  }, []);

  const connectWebRTC = useCallback(async (token: string, model: string) => {
    setState((prev) => ({ ...prev, connectionState: 'connecting' }));
    const connectStart = Date.now();

    try {
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // Setup remote audio
      const audioEl = new Audio();
      audioEl.autoplay = true;
      pc.ontrack = (e) => {
        audioEl.srcObject = e.streams[0];
      };

      // Add local mic
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // Setup data channel for events
      const dc = pc.createDataChannel('oai-events');
      dc.onmessage = (e) => {
        try {
          const event = JSON.parse(e.data);
          if (event.type === 'response.audio_transcript.done') {
            addTurn('assistant', event.transcript);
          }
          if (event.type === 'conversation.item.input_audio_transcription.completed') {
            addTurn('user', event.transcript);
          }
        } catch {
          // ignore parse errors
        }
      };

      // Create and set offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpResponse = await fetch(
        `https://api.openai.com/v1/realtime?model=${model}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/sdp',
          },
          body: offer.sdp,
        }
      );

      if (!sdpResponse.ok) throw new Error(`SDP exchange failed: ${sdpResponse.status}`);

      const answerSdp = await sdpResponse.text();
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

      setState((prev) => ({
        ...prev,
        connectionState: 'connected',
        voiceState: 'LISTENING',
        connectionLatency: Date.now() - connectStart,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        connectionState: 'error',
        error: error instanceof Error ? error.message : 'WebRTC connection failed',
      }));
    }
  }, [addTurn]);

  const connectWebSocket = useCallback(async (url: string, config: Record<string, unknown>) => {
    setState((prev) => ({ ...prev, connectionState: 'connecting' }));
    const connectStart = Date.now();

    try {
      // Get mic permission FIRST, before opening WebSocket
      // This avoids a race condition where ws.onopen fires while
      // we're still awaiting getUserMedia (missing the open event)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      // Use a zero-gain node so mic audio doesn't echo through speakers
      const silentGain = audioContext.createGain();
      silentGain.gain.value = 0;
      let setupComplete = false;
      let sendingAudio = false;

      const ws = new WebSocket(url);
      wsRef.current = ws;

      const startSendingAudio = () => {
        if (sendingAudio) return;
        sendingAudio = true;
        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(audioContext.destination);
        console.log(`[${provider}] Audio streaming started`);
      };

      processor.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN || !setupComplete) return;
        const input = e.inputBuffer.getChannelData(0);

        // Convert Float32 to Int16
        const int16 = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }

        // Convert to base64
        const bytes = new Uint8Array(int16.buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Audio = btoa(binary);

        if (provider === 'google') {
          ws.send(JSON.stringify({
            realtimeInput: {
              audio: { mimeType: 'audio/pcm;rate=16000', data: base64Audio },
            },
          }));
        } else if (provider === 'deepgram') {
          ws.send(int16.buffer);
        }
      };

      ws.onopen = () => {
        console.log(`[${provider}] WebSocket connected`);

        // Send setup message for Gemini Live
        if (provider === 'google') {
          const setupMsg = (config as { setup?: unknown }).setup || config;
          console.log(`[${provider}] Sending setup:`, JSON.stringify(setupMsg));
          ws.send(JSON.stringify({ setup: setupMsg }));
        } else {
          // Non-Google providers: ready immediately
          setupComplete = true;
          startSendingAudio();

          setState((prev) => ({
            ...prev,
            connectionState: 'connected',
            voiceState: 'LISTENING',
            connectionLatency: Date.now() - connectStart,
          }));
        }
      };

      ws.onmessage = (e) => {
        try {
          console.log(`[${provider}] Message received, type:`, typeof e.data, e.data instanceof Blob ? `(Blob ${e.data.size}b)` : '');

          // Handle Blob data (browser may receive as Blob)
          if (e.data instanceof Blob) {
            e.data.text().then((text) => {
              try {
                const msg = JSON.parse(text);
                handleMessage(msg);
              } catch (err) {
                console.error(`[${provider}] Failed to parse Blob message:`, err);
              }
            });
            return;
          }

          const msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
          handleMessage(msg);
        } catch (err) {
          console.error(`[${provider}] Message handling error:`, err);
        }
      };

      const handleMessage = (msg: Record<string, unknown>) => {
        // Gemini: setupComplete signal
        if (msg.setupComplete !== undefined) {
          console.log(`[${provider}] Setup complete`);
          setupComplete = true;
          startSendingAudio();

          setState((prev) => ({
            ...prev,
            connectionState: 'connected',
            voiceState: 'LISTENING',
            connectionLatency: Date.now() - connectStart,
          }));
          return;
        }

        // Gemini Live: audio + text responses
        const serverContent = msg.serverContent as Record<string, unknown> | undefined;
        const modelTurn = serverContent?.modelTurn as { parts?: Array<{ inlineData?: { mimeType?: string; data?: string }; text?: string }> } | undefined;
        if (modelTurn?.parts) {
          for (const part of modelTurn.parts) {
            if (part.inlineData?.mimeType?.startsWith('audio/') && part.inlineData.data) {
              playPCMAudio(part.inlineData.data, 24000);
            }
            if (part.text) {
              addTurn('assistant', part.text);
            }
          }
        }

        // Gemini Live: turn complete
        if (serverContent?.turnComplete) {
          console.log(`[${provider}] Turn complete`);
          nextPlayTimeRef.current = 0;
          setState((prev) => ({ ...prev, voiceState: 'LISTENING' }));
        }

        // Deepgram responses
        const deepgramMsg = msg as { type?: string; channel?: { alternatives?: Array<{ transcript?: string }> } };
        if (deepgramMsg.type === 'Results' && deepgramMsg.channel?.alternatives?.[0]?.transcript) {
          addTurn('user', deepgramMsg.channel.alternatives[0].transcript);
        }
      };

      ws.onerror = (e) => {
        console.error(`[${provider}] WebSocket error:`, e);
        setState((prev) => ({
          ...prev,
          connectionState: 'error',
          error: 'WebSocket connection error',
        }));
      };

      ws.onclose = (e) => {
        console.log(`[${provider}] WebSocket closed: code=${e.code} reason="${e.reason}" wasClean=${e.wasClean}`);
        const errorMsg = e.code !== 1000 && e.code !== 1005
          ? `Connection closed (code ${e.code}${e.reason ? ': ' + e.reason : ''})`
          : undefined;
        setState((prev) => ({
          ...prev,
          connectionState: errorMsg ? 'error' : 'disconnected',
          voiceState: 'IDLE',
          error: errorMsg || prev.error,
        }));
      };
    } catch (error) {
      setState((prev) => ({
        ...prev,
        connectionState: 'error',
        error: error instanceof Error ? error.message : 'WebSocket connection failed',
      }));
    }
  }, [provider, addTurn, playPCMAudio]);

  const connect = useCallback(async (model: string, voice: string, systemPrompt?: string) => {
    try {
      const response = await fetch(`/api/realtime/${provider}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, voice, ...(systemPrompt && { systemPrompt }) }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const sessionConfig = await response.json();

      if (sessionConfig.type === 'webrtc') {
        await connectWebRTC(sessionConfig.token, model);
      } else {
        await connectWebSocket(sessionConfig.url, sessionConfig.config || sessionConfig);
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        connectionState: 'error',
        error: error instanceof Error ? error.message : 'Connection failed',
      }));
    }
  }, [provider, connectWebRTC, connectWebSocket]);

  const disconnect = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    wsRef.current?.close();
    wsRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
    playbackCtxRef.current?.close();
    playbackCtxRef.current = null;
    nextPlayTimeRef.current = 0;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    setState({
      connectionState: 'disconnected',
      voiceState: 'IDLE',
      transcript: [],
    });
  }, []);

  return { ...state, connect, disconnect };
}
