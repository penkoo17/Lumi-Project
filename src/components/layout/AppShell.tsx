import type { ReactNode } from 'react';
import type { View } from '../../app/navigation';
import { Sidebar } from './Sidebar';
import { MobileTabBar } from './MobileTabBar';

interface AppShellProps {
  view: View;
  onNavigate: (view: View) => void;
  children: ReactNode;
}

export function AppShell({ view, onNavigate, children }: AppShellProps) {
  return (
    <div className="flex h-dvh overflow-hidden bg-white">
      <Sidebar view={view} onNavigate={onNavigate} />
      <main className="min-w-0 flex-1 overflow-hidden">{children}</main>
      <MobileTabBar view={view} onNavigate={onNavigate} />
    </div>
  );
}
