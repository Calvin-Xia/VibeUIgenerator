'use client';

import { useState } from 'react';
import { Mixer } from './Mixer';
import { useVibeStore, useActions } from '@/lib/store/vibeStore';
import { toast } from '@/components/ui/use-toast';
import { Heart, Trash2, Plus, Download, Upload, Share2 } from 'lucide-react';
import { encodePresetsToURL } from '@/lib/generator/normalize';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { getButtonStyles } from '@/lib/generator';
import type { Preset } from '@/lib/types/tokens';

function PresetCard({ preset, favorite }: { preset: Preset; favorite: boolean }) {
  const actions = useActions();
  const { id, name, tokens } = preset;
  const style = getButtonStyles(tokens);
  return (
    <div className="relative overflow-hidden rounded-lg border bg-card hover:shadow-md">
      <button
        className="w-full text-left"
        onClick={() => {
          actions.applyPreset(preset);
          toast({ title: 'Applied ' + name });
        }}
      >
        <span
          className="flex h-20 items-center justify-center"
          style={{ background: tokens.theme.palette.bg }}
        >
          <span style={{ ...style, height: 32, padding: '4px 14px', letterSpacing: 0 }}>Aa</span>
        </span>
        <span className="block truncate px-2 py-2 pr-7 text-xs font-medium">{name}</span>
        <span
          className="block truncate px-2 pb-2 text-[11px] text-muted-foreground"
          title={preset.description}
        >
          {preset.description}
        </span>
      </button>
      <button
        aria-label={'Favorite ' + name}
        aria-pressed={favorite}
        onClick={() => actions.toggleFavorite(id)}
        className="absolute right-0 top-20 p-2 text-muted-foreground aria-pressed:text-red-500"
      >
        <Heart size={15} fill={favorite ? 'currentColor' : 'none'} />
      </button>
      {!preset.isBuiltIn && (
        <button
          aria-label={'Delete ' + name}
          className="absolute right-1 top-1 rounded bg-background p-1.5 hover:text-destructive"
          onClick={() => {
            if (window.confirm('Delete preset “' + name + '”?')) actions.removeSavedPreset(id);
          }}
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}

export function PresetPanel() {
  const presets = useVibeStore((state) => state.presets);
  const actions = useActions();

  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [activeTab, setActiveTab] = useState<'built-in' | 'mix' | 'saved' | 'favorites'>(
    'built-in'
  );
  const [query, search] = useState('');
  const [limit, setLimit] = useState(24);

  const handleSavePreset = () => {
    if (!presetName.trim()) {
      toast({ title: 'Please enter a name', variant: 'destructive' });
      return;
    }

    const newPreset = {
      id: `preset-${Date.now()}`,
      name: presetName,
      description: 'Custom preset',
      tags: ['custom'],
      tokens: useVibeStore.getState().tokens,
      isBuiltIn: false,
      createdAt: Date.now(),
    };

    actions.addSavedPreset(newPreset);
    toast({ title: 'Preset saved!', description: `"${presetName}" has been saved` });
    setShowSaveDialog(false);
    setPresetName('');
  };

  const favorites = new Set(presets.favorites);
  const list =
    activeTab === 'favorites'
      ? [...presets.builtIn, ...presets.saved].filter((p) => favorites.has(p.id))
      : activeTab === 'saved'
        ? presets.saved
        : presets.builtIn;
  const matches = query
    ? list.filter((p) =>
        [p.name, p.description, ...(p.tags ?? [])]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase())
      )
    : list;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Presets</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const json = actions.exportPresets();
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'vibeui-presets.json';
                a.click();
                URL.revokeObjectURL(url);
                toast({ title: 'Presets exported successfully' });
              }}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary/80"
              title="Export presets"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';
                input.onchange = async (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (!file) return;

                  const text = await file.text();
                  const success = actions.importJSON(text) || actions.importPresets(text);

                  if (success) {
                    toast({ title: 'Styles imported successfully' });
                  } else {
                    toast({
                      title: 'Import failed',
                      description: 'Invalid preset file format',
                      variant: 'destructive',
                    });
                  }
                };
                input.click();
              }}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary/80"
              title="Import presets"
            >
              <Upload className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                const savedPresets = presets.saved || [];
                if (savedPresets.length === 0) {
                  toast({ title: 'No saved presets to share', variant: 'destructive' });
                  return;
                }
                const encoded = encodePresetsToURL(savedPresets);
                const url = `${window.location.origin}/?presets=${encoded}`;
                navigator.clipboard.writeText(url);
                toast({
                  title: 'Preset collection link copied!',
                  description: 'Share this link with others',
                });
              }}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary/80"
              title="Share preset collection"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
              <DialogTrigger asChild>
                <button className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  Save
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save Preset</DialogTitle>
                  <DialogDescription>
                    Give your current configuration a name to save it for later.
                  </DialogDescription>
                </DialogHeader>
                <Input
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  placeholder="My awesome preset"
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSavePreset}>Save</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="border-b bg-muted/30 px-2 py-2">
        <div className="flex items-center gap-1">
          {(['built-in', 'mix', 'saved', 'favorites'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                search('');
                setLimit(24);
              }}
              className={`flex-1 rounded px-1 py-1.5 text-xs font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div key={activeTab} className="vibe-scroll flex-1 overflow-y-auto p-4">
        {activeTab === 'mix' ? (
          <Mixer />
        ) : (
          <>
            <Input
              type="search"
              placeholder="Search presets"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="mt-3 grid grid-cols-2 gap-3">
              {matches.slice(0, limit).map((preset) => (
                <PresetCard key={preset.id} preset={preset} favorite={favorites.has(preset.id)} />
              ))}
            </div>
            {matches.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">No presets found</p>
            )}
            {matches.length > limit && (
              <button className="w-full py-3 text-sm" onClick={() => setLimit(limit + 24)}>
                Show more
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
