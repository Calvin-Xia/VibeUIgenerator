'use client';

import { useFrameValue } from '@/lib/hooks/useFrameValue';
import { getBadgeStyles } from '@/lib/generator';

export function BadgePreview() {
  const tokens = useFrameValue((state) => state.tokens);
  const styles = getBadgeStyles(tokens);

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Variants</div>
        <div className="flex flex-wrap gap-3">
          <span style={styles.solid} className="transition-transform hover:scale-105">
            Solid
          </span>
          <span style={styles.outline} className="transition-transform hover:scale-105">
            Outline
          </span>
          <span style={styles.soft} className="transition-transform hover:scale-105">
            Soft
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Status Badges</div>
        <div className="flex flex-wrap gap-3">
          <span style={styles.success} className="transition-transform hover:scale-105">
            Success
          </span>
          <span style={styles.error} className="transition-transform hover:scale-105">
            Error
          </span>
          <span style={styles.warning} className="transition-transform hover:scale-105">
            Warning
          </span>
          <span style={styles.soft} className="transition-transform hover:scale-105">
            Info
          </span>
        </div>
      </div>
    </div>
  );
}
