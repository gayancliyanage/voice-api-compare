'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Settings, RotateCcw } from 'lucide-react';
import type { CampaignConfig, ElevenLabsPhoneNumber } from '@/types/outbound';
import { DEFAULT_VENTAZ_PITCH, DEFAULT_FIRST_MESSAGE } from '@/types/outbound';

interface CampaignFormProps {
  config: CampaignConfig;
  onChange: (config: CampaignConfig) => void;
  phoneNumbers: ElevenLabsPhoneNumber[];
  disabled?: boolean;
}

const VOICE_OPTIONS = [
  { id: 'JBFqnCBsd6RMkjVDRZzb', label: 'George - warm, authoritative' },
  { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Sarah - soft, friendly' },
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel - calm, professional' },
  { id: 'ErXwobaYiN019PkySvjV', label: 'Antoni - well-rounded' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', label: 'Josh - deep, engaging' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', label: 'Elli - young, pleasant' },
  { id: 'cjVigY5qzO86Huf0OWal', label: 'Chuck - natural, conversational' },
];

const MODEL_OPTIONS = [
  { value: 'gpt-4o', label: 'GPT-4o (OpenAI)' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini (OpenAI)' },
  { value: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet' },
  { value: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
];

export function CampaignForm({ config, onChange, phoneNumbers, disabled }: CampaignFormProps) {
  const update = (partial: Partial<CampaignConfig>) => {
    onChange({ ...config, ...partial });
  };

  const resetToDefaults = () => {
    onChange({
      ...config,
      systemPrompt: DEFAULT_VENTAZ_PITCH,
      firstMessage: DEFAULT_FIRST_MESSAGE,
    });
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Campaign Configuration
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetToDefaults}
            disabled={disabled}
            className="text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset Defaults
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Phone Number Selection */}
        <div className="space-y-2">
          <Label>Outbound Phone Number</Label>
          {phoneNumbers.length > 0 ? (
            <Select
              value={config.phoneNumberId}
              onValueChange={(v) => update({ phoneNumberId: v })}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a phone number" />
              </SelectTrigger>
              <SelectContent>
                {phoneNumbers.map((pn) => (
                  <SelectItem key={pn.phone_number_id} value={pn.phone_number_id}>
                    {pn.phone_number} {pn.label ? `(${pn.label})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md space-y-2">
              <p>No phone numbers found. You need to import a Twilio phone number into ElevenLabs.</p>
              <ol className="list-decimal list-inside text-xs space-y-1">
                <li>
                  Get a phone number from{' '}
                  <a href="https://www.twilio.com/console/phone-numbers" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    Twilio Console
                  </a>
                </li>
                <li>
                  Import it in{' '}
                  <a href="https://elevenlabs.io/app/conversational-ai/phone-numbers" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    ElevenLabs Dashboard &rarr; Phone Numbers
                  </a>
                </li>
              </ol>
            </div>
          )}
        </div>

        {/* Sales Pitch / System Prompt */}
        <div className="space-y-2">
          <Label>Sales Pitch (System Prompt)</Label>
          <Textarea
            value={config.systemPrompt}
            onChange={(e) => update({ systemPrompt: e.target.value })}
            placeholder="Enter the AI agent's sales pitch instructions..."
            className="min-h-[200px] resize-y text-sm"
            disabled={disabled}
          />
        </div>

        {/* First Message */}
        <div className="space-y-2">
          <Label>Opening Message</Label>
          <Textarea
            value={config.firstMessage}
            onChange={(e) => update({ firstMessage: e.target.value })}
            placeholder="The first thing the agent says when the call connects..."
            className="min-h-[60px] resize-none text-sm"
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Use {'{{customer_name}}'} to insert the contact&apos;s name dynamically.
          </p>
        </div>

        {/* Voice, Model, Duration Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Voice</Label>
            <Select
              value={config.voiceId}
              onValueChange={(v) => update({ voiceId: v })}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select voice" />
              </SelectTrigger>
              <SelectContent>
                {VOICE_OPTIONS.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>LLM Model</Label>
            <Select
              value={config.model}
              onValueChange={(v) => update({ model: v })}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                {MODEL_OPTIONS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Max Duration (min)</Label>
            <Input
              type="number"
              min={1}
              max={60}
              value={config.maxDurationMinutes}
              onChange={(e) => update({ maxDurationMinutes: parseInt(e.target.value) || 10 })}
              disabled={disabled}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
