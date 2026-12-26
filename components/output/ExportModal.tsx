'use client';

import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { OutputPanel } from './OutputPanel';

export function ExportModal({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[95dvh] max-w-4xl gap-0 overflow-auto p-0">
        <DialogTitle className="px-4 pt-4">Export Code</DialogTitle>
        <DialogDescription className="px-4">
          Copy a snippet or download a complete kit.
        </DialogDescription>
        <OutputPanel initial="react" />
      </DialogContent>
    </Dialog>
  );
}
