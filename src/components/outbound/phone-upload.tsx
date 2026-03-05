'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Upload, Plus, Trash2, Users, X } from 'lucide-react';
import type { PhoneContact } from '@/types/outbound';

interface PhoneUploadProps {
  contacts: PhoneContact[];
  onContactsChange: (contacts: PhoneContact[]) => void;
  disabled?: boolean;
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function parsePhoneNumber(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+1${cleaned}`;
  if (cleaned.length === 11 && cleaned.startsWith('1')) return `+${cleaned}`;
  return cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
}

function parseCSVLine(line: string): { phone: string; name: string } | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;

  const parts = trimmed.split(/[,\t]/).map((p) => p.trim().replace(/^["']|["']$/g, ''));

  if (parts.length >= 2) {
    const firstIsPhone = /^\+?\d[\d\s()-]{6,}$/.test(parts[0]);
    if (firstIsPhone) {
      return { phone: parts[0], name: parts[1] };
    }
    return { phone: parts[1], name: parts[0] };
  }

  if (parts.length === 1 && /^\+?\d[\d\s()-]{6,}$/.test(parts[0])) {
    return { phone: parts[0], name: '' };
  }

  return null;
}

export function PhoneUpload({ contacts, onContactsChange, disabled }: PhoneUploadProps) {
  const [bulkText, setBulkText] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualName, setManualName] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addContact = (phone: string, name: string) => {
    const phoneNumber = parsePhoneNumber(phone);
    if (!phoneNumber || phoneNumber.length < 8) return false;

    if (contacts.some((c) => c.phoneNumber === phoneNumber)) return false;

    const newContact: PhoneContact = {
      id: generateId(),
      phoneNumber,
      name: name || 'Unknown',
      status: 'pending',
    };
    onContactsChange([...contacts, newContact]);
    return true;
  };

  const handleAddManual = () => {
    if (addContact(manualPhone, manualName)) {
      setManualPhone('');
      setManualName('');
    }
  };

  const handleBulkAdd = () => {
    const lines = bulkText.split('\n');
    let added = 0;
    for (const line of lines) {
      const parsed = parseCSVLine(line);
      if (parsed && addContact(parsed.phone, parsed.name)) {
        added++;
      }
    }
    if (added > 0) {
      setBulkText('');
      setShowBulk(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const startIdx =
        lines[0]?.toLowerCase().includes('phone') || lines[0]?.toLowerCase().includes('name')
          ? 1
          : 0;

      for (let i = startIdx; i < lines.length; i++) {
        const parsed = parseCSVLine(lines[i]);
        if (parsed) {
          addContact(parsed.phone, parsed.name);
        }
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeContact = (id: string) => {
    onContactsChange(contacts.filter((c) => c.id !== id));
  };

  const clearAll = () => {
    onContactsChange([]);
  };

  const pendingCount = contacts.filter((c) => c.status === 'pending').length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Phone Numbers
            {contacts.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {contacts.length} contact{contacts.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </span>
          {contacts.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAll}
              disabled={disabled}
              className="text-xs text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Clear All
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Single Contact */}
        <div className="flex gap-2">
          <Input
            placeholder="Phone number (e.g. +1234567890)"
            value={manualPhone}
            onChange={(e) => setManualPhone(e.target.value)}
            disabled={disabled}
            className="flex-1"
            onKeyDown={(e) => e.key === 'Enter' && handleAddManual()}
          />
          <Input
            placeholder="Name (optional)"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            disabled={disabled}
            className="w-40"
            onKeyDown={(e) => e.key === 'Enter' && handleAddManual()}
          />
          <Button
            variant="outline"
            size="icon"
            onClick={handleAddManual}
            disabled={disabled || !manualPhone.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Upload / Bulk Actions */}
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={handleFileUpload}
            disabled={disabled}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
          >
            <Upload className="h-3 w-3 mr-1" />
            Upload CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowBulk(!showBulk)}
            disabled={disabled}
          >
            {showBulk ? 'Hide' : 'Paste Numbers'}
          </Button>
        </div>

        {/* Bulk Paste Area */}
        {showBulk && (
          <div className="space-y-2">
            <Textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={`Paste phone numbers (one per line):\n+1234567890, John Doe\n+1987654321, Jane Smith\n+1555555555`}
              className="min-h-[120px] text-sm font-mono resize-y"
              disabled={disabled}
            />
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Format: phone,name or just phone number (one per line)
              </p>
              <Button size="sm" onClick={handleBulkAdd} disabled={disabled || !bulkText.trim()}>
                Add All
              </Button>
            </div>
          </div>
        )}

        {/* Contact List */}
        {contacts.length > 0 && (
          <div className="border rounded-lg overflow-hidden">
            <div className="grid grid-cols-[1fr_120px_100px_40px] gap-2 px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground border-b">
              <div>Phone Number</div>
              <div>Name</div>
              <div>Status</div>
              <div></div>
            </div>
            <div className="max-h-[300px] overflow-y-auto">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="grid grid-cols-[1fr_120px_100px_40px] gap-2 px-3 py-2 items-center text-sm border-b last:border-b-0 hover:bg-muted/30"
                >
                  <div className="font-mono text-xs">{contact.phoneNumber}</div>
                  <div className="truncate">{contact.name}</div>
                  <div>
                    <StatusBadge status={contact.status} />
                  </div>
                  <div>
                    {contact.status === 'pending' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeContact(contact.id)}
                        disabled={disabled}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {contacts.length > 0 && (
              <div className="px-3 py-2 bg-muted/30 text-xs text-muted-foreground border-t">
                {pendingCount} pending &middot; {contacts.length - pendingCount} processed
              </div>
            )}
          </div>
        )}

        {contacts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No contacts added yet</p>
            <p className="text-xs mt-1">Add numbers manually, paste them, or upload a CSV file</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: PhoneContact['status'] }) {
  const variants: Record<
    PhoneContact['status'],
    { label: string; className: string }
  > = {
    pending: {
      label: 'Ready',
      className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    queued: {
      label: 'Queued',
      className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    },
    initiated: {
      label: 'Dialing',
      className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
    },
    'in-progress': {
      label: 'In Call',
      className: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
    },
    processing: {
      label: 'Processing',
      className: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
    },
    completed: {
      label: 'Done',
      className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
    },
    failed: {
      label: 'Failed',
      className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    },
    'no-answer': {
      label: 'No Answer',
      className: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
    },
  };

  const v = variants[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${v.className}`}
    >
      {v.label}
    </span>
  );
}
