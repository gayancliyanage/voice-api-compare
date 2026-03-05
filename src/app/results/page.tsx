'use client';

import { useComparisonStore } from '@/lib/comparison/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProviderBadge } from '@/components/shared/provider-badge';
import { History, Download, Trash2 } from 'lucide-react';

export default function ResultsPage() {
  const { history, clearHistory } = useComparisonStore();

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voice-api-results-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const rows = [['Timestamp', 'Type', 'Provider', 'Model', 'Latency (ms)', 'Input']];

    for (const entry of history) {
      const type = 'results' in entry && Array.isArray(entry.results)
        ? (entry.results[0] && 'audioUrl' in entry.results[0] ? 'TTS' : 'STT')
        : 'Unknown';

      if ('results' in entry && Array.isArray(entry.results)) {
        for (const result of entry.results) {
          rows.push([
            new Date(entry.timestamp).toISOString(),
            type,
            'provider' in result ? String(result.provider) : '',
            'model' in result ? String(result.model) : '',
            'metrics' in result && result.metrics && typeof result.metrics === 'object' && 'totalLatency' in result.metrics
              ? String(result.metrics.totalLatency)
              : '',
            'text' in entry ? String(entry.text) : '',
          ]);
        }
      }
    }

    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voice-api-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <History className="h-6 w-6" />
            Results History
          </h1>
          <p className="text-muted-foreground mt-1">
            {history.length} comparison{history.length !== 1 ? 's' : ''} recorded
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportJSON} disabled={history.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            JSON
          </Button>
          <Button variant="outline" size="sm" onClick={exportCSV} disabled={history.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button variant="destructive" size="sm" onClick={clearHistory} disabled={history.length === 0}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>
      </div>

      {history.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No results yet. Run some TTS or STT comparisons to see them here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((entry, i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {'text' in entry ? 'TTS' : 'STT'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {'text' in entry && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    &ldquo;{String(entry.text)}&rdquo;
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {'results' in entry && Array.isArray(entry.results) && entry.results.map((result, j) => (
                    <div key={j} className="flex items-center gap-2 text-sm">
                      {'provider' in result && <ProviderBadge provider={String(result.provider)} />}
                      {'metrics' in result && result.metrics && typeof result.metrics === 'object' && 'totalLatency' in result.metrics && (
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {String(result.metrics.totalLatency)}ms
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
