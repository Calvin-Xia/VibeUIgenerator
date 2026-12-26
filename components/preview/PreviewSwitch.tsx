'use client';

import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { MousePointer2, Layout, Type, Tag, User, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PreviewSwitch({ onSelect }: { onSelect?: () => void }) {
  const selectedComponent = useVibeStore((state) => state.ui.selectedComponent);
  const actions = useActions();

  const tabs = [
    { id: 'button' as const, label: 'Button', icon: MousePointer2 },
    { id: 'card' as const, label: 'Card', icon: Layout },
    { id: 'input' as const, label: 'Input', icon: Type },
    { id: 'badge' as const, label: 'Badge', icon: Tag },
    { id: 'avatar' as const, label: 'Avatar', icon: User },
    { id: 'checkbox' as const, label: 'Checkbox', icon: CheckSquare },
  ];

  return (
    <div className="grid w-full grid-cols-3 gap-1 rounded-md bg-secondary p-1 sm:flex sm:flex-wrap sm:justify-center">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = selectedComponent === tab.id;

        return (
          <button
            key={tab.id}
            aria-pressed={isActive}
            onClick={() => {
              onSelect?.();
              actions.setSelectedComponent(tab.id);
            }}
            className={cn(
              'flex items-center justify-center gap-1 rounded px-1.5 py-1.5 text-xs font-medium transition-all',
              isActive
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
