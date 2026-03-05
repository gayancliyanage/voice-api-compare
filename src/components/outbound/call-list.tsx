'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  BarChart3,
  Phone,
  Clock,
  CreditCard,
  CheckCircle2,
  XCircle,
  AlertCircle,
  PhoneOff,
  Loader2,
  Cpu,
} from 'lucide-react';
import type { PhoneContact } from '@/types/outbound';

interface CallListProps {
  contacts: PhoneContact[];
  campaignActive: boolean;
}

export function CallList({ contacts, campaignActive }: CallListProps) {
  const [selectedContact, setSelectedContact] = useState<PhoneContact | null>(null);

  const stats = {
    total: contacts.length,
    pending: contacts.filter((c) => c.status === 'pending').length,
    active: contacts.filter((c) =>
      ['queued', 'initiated', 'in-progress', 'processing'].includes(c.status)
    ).length,
    completed: contacts.filter((c) => c.status === 'completed').length,
    failed: contacts.filter((c) => c.status === 'failed').length,
    noAnswer: contacts.filter((c) => c.status === 'no-answer').length,
  };

  const processed = stats.completed + stats.failed + stats.noAnswer;
  const progressPct = stats.total > 0 ? Math.round((processed / stats.total) * 100) : 0;
  const totalDuration = contacts.reduce((sum, c) => sum + (c.duration || 0), 0);
  const totalCost = contacts.reduce((sum, c) => sum + (c.cost || 0), 0);

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Campaign Results
            {campaignActive && (
              <Badge variant="default" className="bg-green-600 ml-2">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Active
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Progress: {processed}/{stats.total} calls
              </span>
              <span className="font-medium">{progressPct}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <StatCard icon={Phone} label="Active" value={stats.active} color="text-blue-500" />
            <StatCard
              icon={CheckCircle2}
              label="Completed"
              value={stats.completed}
              color="text-green-500"
            />
            <StatCard icon={XCircle} label="Failed" value={stats.failed} color="text-red-500" />
            <StatCard
              icon={Clock}
              label="Total Time"
              value={formatDuration(totalDuration)}
              color="text-purple-500"
            />
            <StatCard
              icon={CreditCard}
              label="Credits"
              value={totalCost > 0 ? totalCost.toLocaleString() : '0'}
              color="text-amber-500"
            />
          </div>

          {/* Call Results */}
          {contacts.some((c) => c.status !== 'pending') && (
            <div className="border rounded-lg overflow-hidden">
              <div className="grid grid-cols-[1fr_100px_80px_80px_80px] gap-2 px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground border-b">
                <div>Contact</div>
                <div>Status</div>
                <div>Duration</div>
                <div>Credits</div>
                <div>Details</div>
              </div>
              <ScrollArea className="max-h-[400px]">
                {contacts
                  .filter((c) => c.status !== 'pending')
                  .map((contact) => (
                    <div
                      key={contact.id}
                      className="grid grid-cols-[1fr_100px_80px_80px_80px] gap-2 px-3 py-2 items-center text-sm border-b last:border-b-0 hover:bg-muted/30"
                    >
                      <div>
                        <div className="font-medium truncate">{contact.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">
                          {contact.phoneNumber}
                        </div>
                      </div>
                      <div>
                        <CallStatusIcon status={contact.status} />
                      </div>
                      <div className="text-xs">
                        {contact.duration ? formatDuration(contact.duration) : '-'}
                      </div>
                      <div className="text-xs">
                        {contact.cost ? contact.cost.toLocaleString() : '-'}
                      </div>
                      <div>
                        {(contact.status === 'completed' || contact.status === 'failed') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={() => setSelectedContact(contact)}
                          >
                            View
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
              </ScrollArea>
            </div>
          )}

          {contacts.every((c) => c.status === 'pending') && (
            <div className="text-center py-6 text-muted-foreground">
              <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No calls initiated yet</p>
              <p className="text-xs mt-1">Start the campaign to see results here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Call Detail Dialog */}
      <Dialog open={!!selectedContact} onOpenChange={() => setSelectedContact(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Call Details - {selectedContact?.name}</DialogTitle>
          </DialogHeader>
          {selectedContact && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Phone:</span>{' '}
                  <span className="font-mono">{selectedContact.phoneNumber}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Duration:</span>{' '}
                  {selectedContact.duration ? formatDuration(selectedContact.duration) : 'N/A'}
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>{' '}
                  <CallStatusIcon status={selectedContact.status} />
                </div>
                <div>
                  <span className="text-muted-foreground">Credits:</span>{' '}
                  {selectedContact.cost ? selectedContact.cost.toLocaleString() : 'N/A'}
                </div>
                {selectedContact.endedReason && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">End Reason:</span>{' '}
                    {selectedContact.endedReason}
                  </div>
                )}
              </div>

              {selectedContact.summary && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Summary</h4>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                    {selectedContact.summary}
                  </p>
                </div>
              )}

              {selectedContact.transcript && (
                <div>
                  <h4 className="text-sm font-medium mb-1">Transcript</h4>
                  <ScrollArea className="h-[200px]">
                    <pre className="text-xs whitespace-pre-wrap bg-muted/50 p-3 rounded-md font-mono">
                      {selectedContact.transcript}
                    </pre>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="bg-muted/30 rounded-lg p-3 text-center">
      <Icon className={`h-4 w-4 mx-auto mb-1 ${color}`} />
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function CallStatusIcon({ status }: { status: PhoneContact['status'] }) {
  switch (status) {
    case 'queued':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-blue-600">
          <Clock className="h-3 w-3" /> Queued
        </span>
      );
    case 'initiated':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-yellow-600">
          <Phone className="h-3 w-3" /> Dialing
        </span>
      );
    case 'in-progress':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-green-600">
          <Loader2 className="h-3 w-3 animate-spin" /> In Call
        </span>
      );
    case 'processing':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-purple-600">
          <Cpu className="h-3 w-3" /> Processing
        </span>
      );
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
          <CheckCircle2 className="h-3 w-3" /> Done
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-red-600">
          <AlertCircle className="h-3 w-3" /> Failed
        </span>
      );
    case 'no-answer':
      return (
        <span className="inline-flex items-center gap-1 text-xs text-orange-600">
          <PhoneOff className="h-3 w-3" /> No Answer
        </span>
      );
    default:
      return <span className="text-xs text-muted-foreground">Pending</span>;
  }
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}
