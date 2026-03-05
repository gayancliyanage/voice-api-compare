'use client';

import { Card, CardContent } from '@/components/ui/card';

interface MetricsCardProps {
  label: string;
  value: string | number;
  unit?: string;
  highlight?: boolean;
}

export function MetricsCard({ label, value, unit, highlight }: MetricsCardProps) {
  return (
    <Card className={highlight ? 'border-primary/50 bg-primary/5' : ''}>
      <CardContent className="p-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold tabular-nums">
          {value}
          {unit && <span className="text-xs text-muted-foreground ml-1">{unit}</span>}
        </p>
      </CardContent>
    </Card>
  );
}
