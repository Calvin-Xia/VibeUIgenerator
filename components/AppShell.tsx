'use client';

import { TopBar } from './TopBar';
import { MainLayout } from './MainLayout';
import { useUndoRedo } from '@/lib/hooks/useUndoRedo';

export function AppShell() {
  useUndoRedo();

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background">
      <TopBar />
      <MainLayout />
    </div>
  );
}
