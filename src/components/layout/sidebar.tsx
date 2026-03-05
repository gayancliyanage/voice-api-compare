'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Volume2,
  Mic,
  Radio,
  History,
  PhoneOutgoing,
} from 'lucide-react';

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tts', label: 'Text to Speech', icon: Volume2 },
  { href: '/stt', label: 'Speech to Text', icon: Mic },
  { href: '/realtime', label: 'Realtime', icon: Radio },
  { href: '/outbound', label: 'Outbound Calls', icon: PhoneOutgoing },
  { href: '/results', label: 'Results', icon: History },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r bg-card flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b">
        <h1 className="text-lg font-bold tracking-tight">Voice API Compare</h1>
        <p className="text-xs text-muted-foreground mt-1">Side-by-side comparison</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t text-xs text-muted-foreground">
        Voice API Compare v1.0
      </div>
    </aside>
  );
}
