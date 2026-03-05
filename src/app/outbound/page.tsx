'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CampaignForm } from '@/components/outbound/campaign-form';
import { PhoneUpload } from '@/components/outbound/phone-upload';
import { CallList } from '@/components/outbound/call-list';
import {
  PhoneOutgoing,
  Play,
  Square,
  Loader2,
  AlertCircle,
  Terminal,
  ChevronDown,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import type { PhoneContact, CampaignConfig, ElevenLabsPhoneNumber } from '@/types/outbound';
import { DEFAULT_VENTAZ_PITCH, DEFAULT_FIRST_MESSAGE } from '@/types/outbound';

const DELAY_BETWEEN_CALLS_MS = 2000;
const POLL_INTERVAL_MS = 4000;

interface LogEntry {
  time: string;
  level: 'info' | 'error' | 'success';
  message: string;
}

export default function OutboundPage() {
  const [config, setConfig] = useState<CampaignConfig>({
    systemPrompt: DEFAULT_VENTAZ_PITCH,
    firstMessage: DEFAULT_FIRST_MESSAGE,
    voiceId: 'JBFqnCBsd6RMkjVDRZzb',
    model: 'gpt-4o',
    language: 'en',
    maxDurationMinutes: 10,
    phoneNumberId: '',
  });

  const [contacts, setContacts] = useState<PhoneContact[]>([]);
  const [phoneNumbers, setPhoneNumbers] = useState<ElevenLabsPhoneNumber[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [campaignActive, setCampaignActive] = useState(false);
  const [creatingAgent, setCreatingAgent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showLogs, setShowLogs] = useState(true);

  const campaignAbortRef = useRef(false);
  const pollingRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const addLog = useCallback((level: LogEntry['level'], message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { time, level, message }]);
  }, []);

  // Fetch available phone numbers on mount
  useEffect(() => {
    fetch('/api/outbound/phone-numbers')
      .then((res) => res.json())
      .then((data) => {
        setConfigured(data.configured ?? false);
        if (data.phoneNumbers?.length > 0) {
          setPhoneNumbers(data.phoneNumbers);
          if (!config.phoneNumberId) {
            setConfig((prev) => ({
              ...prev,
              phoneNumberId: data.phoneNumbers[0].phone_number_id,
            }));
          }
          addLog('success', `Found ${data.phoneNumbers.length} phone number(s)`);
        } else if (data.configured) {
          addLog('info', 'ElevenLabs configured but no phone numbers imported');
        } else {
          addLog('error', 'ElevenLabs API key not configured');
        }
      })
      .catch((err) => {
        setConfigured(false);
        addLog('error', `Failed to fetch phone numbers: ${err.message}`);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      pollingRef.current.forEach((timer) => clearInterval(timer));
      pollingRef.current.clear();
    };
  }, []);

  const updateContact = useCallback((id: string, updates: Partial<PhoneContact>) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  }, []);

  const pollCallStatus = useCallback(
    (contactId: string, conversationId: string) => {
      const timer = setInterval(async () => {
        try {
          const res = await fetch(`/api/outbound/calls/${conversationId}`);
          if (!res.ok) {
            const errText = await res.text().catch(() => '');
            addLog('error', `Poll failed for ${conversationId}: ${res.status} ${errText}`);
            return;
          }

          const data = await res.json();
          const status = data.status;

          addLog(
            'info',
            `Poll ${conversationId.slice(0, 8)}... status=${status} reason=${data.terminationReason || '-'} duration=${data.duration || 0}s`
          );

          if (status === 'done' || status === 'failed') {
            clearInterval(timer);
            pollingRef.current.delete(contactId);

            const termReason = data.terminationReason || '';
            let finalStatus: PhoneContact['status'] = 'completed';
            if (status === 'failed') {
              finalStatus =
                termReason.includes('no-answer') || termReason.includes('busy')
                  ? 'no-answer'
                  : 'failed';
            }

            updateContact(contactId, {
              status: finalStatus,
              duration: data.duration || undefined,
              summary: data.summary || undefined,
              transcript: data.transcript || undefined,
              endedReason: termReason || undefined,
              cost: data.cost || undefined,
            });

            addLog(
              status === 'done' ? 'success' : 'error',
              `Call ${conversationId.slice(0, 8)}... finished: ${finalStatus} (${termReason || 'ok'})`
            );
          } else if (['initiated', 'in-progress', 'processing'].includes(status)) {
            updateContact(contactId, { status });
          }
        } catch {
          // Polling error - will retry on next interval
        }
      }, POLL_INTERVAL_MS);

      pollingRef.current.set(contactId, timer);
    },
    [updateContact, addLog]
  );

  const createAgent = async (): Promise<string | null> => {
    setCreatingAgent(true);
    addLog('info', 'Creating ElevenLabs agent...');

    try {
      const res = await fetch('/api/outbound/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `VENTAZ AI Sales Agent - ${new Date().toLocaleString()}`,
          systemPrompt: config.systemPrompt,
          firstMessage: config.firstMessage,
          voiceId: config.voiceId,
          model: config.model,
          language: config.language,
          maxDurationMinutes: config.maxDurationMinutes,
        }),
      });

      const responseData = await res.json().catch(() => ({ error: 'Invalid response' }));

      if (!res.ok) {
        const errMsg = responseData.error || `HTTP ${res.status}`;
        addLog('error', `Agent creation failed: ${errMsg}`);
        setError(`Failed to create agent: ${errMsg}`);
        return null;
      }

      if (!responseData.agent_id) {
        addLog('error', `No agent_id in response: ${JSON.stringify(responseData)}`);
        setError('Agent created but no ID returned');
        return null;
      }

      addLog('success', `Agent created: ${responseData.agent_id}`);
      return responseData.agent_id;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Network error';
      addLog('error', `Agent creation error: ${errMsg}`);
      setError(errMsg);
      return null;
    } finally {
      setCreatingAgent(false);
    }
  };

  const startCampaign = async () => {
    if (contacts.length === 0 || !config.phoneNumberId) return;

    setError(null);
    setCampaignActive(true);
    campaignAbortRef.current = false;

    addLog('info', `Starting campaign with ${contacts.filter((c) => c.status === 'pending').length} contacts`);
    addLog('info', `Phone number ID: ${config.phoneNumberId}`);
    addLog('info', `Voice: ${config.voiceId}, Model: ${config.model}`);

    // Step 1: Create an ElevenLabs agent with current config
    const agentId = await createAgent();
    if (!agentId) {
      setCampaignActive(false);
      return;
    }

    setConfig((prev) => ({ ...prev, agentId }));

    // Step 2: Make calls sequentially
    const pendingContacts = contacts.filter((c) => c.status === 'pending');

    for (const contact of pendingContacts) {
      if (campaignAbortRef.current) {
        addLog('info', 'Campaign stopped by user');
        break;
      }

      updateContact(contact.id, { status: 'queued' });
      addLog('info', `Calling ${contact.name} (${contact.phoneNumber})...`);

      try {
        const res = await fetch('/api/outbound/call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneNumber: contact.phoneNumber,
            name: contact.name,
            agentId,
            phoneNumberId: config.phoneNumberId,
          }),
        });

        const responseData = await res.json().catch(() => ({ error: 'Invalid response' }));

        if (!res.ok) {
          const errMsg = responseData.error || `HTTP ${res.status}`;
          addLog('error', `Call to ${contact.phoneNumber} failed: ${errMsg}`);
          updateContact(contact.id, {
            status: 'failed',
            endedReason: errMsg,
          });
          continue;
        }

        if (!responseData.conversationId) {
          addLog('error', `No conversationId returned for ${contact.phoneNumber}: ${JSON.stringify(responseData)}`);
          updateContact(contact.id, {
            status: 'failed',
            endedReason: 'No conversation ID returned',
          });
          continue;
        }

        addLog('success', `Call initiated: ${contact.phoneNumber} -> conversation ${responseData.conversationId.slice(0, 12)}...`);
        updateContact(contact.id, {
          conversationId: responseData.conversationId,
          status: 'initiated',
        });

        // Start polling for this call
        pollCallStatus(contact.id, responseData.conversationId);
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Network error';
        addLog('error', `Call to ${contact.phoneNumber} error: ${errMsg}`);
        updateContact(contact.id, {
          status: 'failed',
          endedReason: errMsg,
        });
      }

      // Delay between calls
      if (!campaignAbortRef.current) {
        await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_CALLS_MS));
      }
    }

    addLog('info', 'Campaign dispatch complete. Waiting for active calls to finish...');
    setCampaignActive(false);
  };

  const stopCampaign = () => {
    campaignAbortRef.current = true;
    setCampaignActive(false);
    addLog('info', 'Campaign stopped');
  };

  const pendingCount = contacts.filter((c) => c.status === 'pending').length;
  const canStart =
    pendingCount > 0 && config.phoneNumberId && config.systemPrompt.trim() && !creatingAgent;

  // Not configured state
  if (configured === false) {
    return (
      <div className="p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <PhoneOutgoing className="h-6 w-6 text-orange-500" />
            Outbound Call Agent
          </h1>
          <p className="text-muted-foreground mt-1">
            AI-powered outbound sales calls for VENTAZ AI
          </p>
        </div>
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <AlertCircle className="h-12 w-12 mx-auto text-amber-500" />
            <h2 className="text-lg font-semibold">ElevenLabs Not Configured</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              To use the outbound call agent, you need your ElevenLabs API key and a Twilio phone
              number imported into ElevenLabs.
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-left max-w-lg mx-auto space-y-3">
              <h3 className="font-medium text-sm">Setup Steps:</h3>
              <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                <li>
                  Ensure{' '}
                  <code className="bg-muted px-1 rounded">ELEVENLABS_API_KEY</code> is set in your{' '}
                  <code className="bg-muted px-1 rounded">.env.local</code>
                </li>
                <li>
                  Get a phone number from{' '}
                  <a
                    href="https://www.twilio.com/console/phone-numbers"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    Twilio Console
                  </a>
                </li>
                <li>
                  Import it into ElevenLabs at{' '}
                  <a
                    href="https://elevenlabs.io/app/conversational-ai/phone-numbers"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline"
                  >
                    ElevenLabs &rarr; Phone Numbers
                  </a>{' '}
                  (provide your Twilio SID &amp; Auth Token)
                </li>
                <li>Restart the dev server</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (configured === null) {
    return (
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <PhoneOutgoing className="h-6 w-6 text-orange-500" />
            Outbound Call Agent
          </h1>
          <p className="text-muted-foreground mt-1">
            AI-powered outbound sales calls for VENTAZ AI
          </p>
        </div>
        <Badge variant="secondary" className="mt-1">
          Powered by ElevenLabs + Twilio
        </Badge>
      </div>

      {/* Error Banner */}
      {error && (
        <Card className="border-destructive/30">
          <CardContent className="p-4 text-destructive text-sm flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1 break-all">{error}</span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto text-xs flex-shrink-0"
              onClick={() => setError(null)}
            >
              Dismiss
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Campaign Configuration */}
      <CampaignForm
        config={config}
        onChange={setConfig}
        phoneNumbers={phoneNumbers}
        disabled={campaignActive || creatingAgent}
      />

      {/* Phone Numbers */}
      <PhoneUpload
        contacts={contacts}
        onContactsChange={setContacts}
        disabled={campaignActive || creatingAgent}
      />

      {/* Campaign Control */}
      <div className="flex items-center gap-3">
        {!campaignActive ? (
          <Button
            size="lg"
            onClick={startCampaign}
            disabled={!canStart}
            className="bg-green-600 hover:bg-green-700"
          >
            {creatingAgent ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Agent...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Start Campaign ({pendingCount} call{pendingCount !== 1 ? 's' : ''})
              </>
            )}
          </Button>
        ) : (
          <Button size="lg" variant="destructive" onClick={stopCampaign}>
            <Square className="h-4 w-4 mr-2" />
            Stop Campaign
          </Button>
        )}

        {!config.phoneNumberId && contacts.length > 0 && (
          <span className="text-sm text-amber-600">
            Select an outbound phone number above to start
          </span>
        )}
      </div>

      {/* Results */}
      {contacts.some((c) => c.status !== 'pending') && (
        <CallList contacts={contacts} campaignActive={campaignActive} />
      )}

      {/* Debug Log Panel */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle
            className="text-sm flex items-center justify-between cursor-pointer"
            onClick={() => setShowLogs(!showLogs)}
          >
            <span className="flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              API Logs
              {logs.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {logs.length}
                </Badge>
              )}
            </span>
            <span className="flex items-center gap-2">
              {logs.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLogs([]);
                  }}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
              {showLogs ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          </CardTitle>
        </CardHeader>
        {showLogs && (
          <CardContent className="pt-0">
            <ScrollArea className="h-[200px] rounded-md border bg-black/95 p-3">
              {logs.length === 0 ? (
                <p className="text-xs text-gray-500 font-mono">
                  Logs will appear here when you start a campaign...
                </p>
              ) : (
                <div className="space-y-0.5">
                  {logs.map((log, i) => (
                    <div key={i} className="text-xs font-mono flex gap-2">
                      <span className="text-gray-500 flex-shrink-0">{log.time}</span>
                      <span
                        className={
                          log.level === 'error'
                            ? 'text-red-400'
                            : log.level === 'success'
                              ? 'text-green-400'
                              : 'text-gray-300'
                        }
                      >
                        {log.message}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
