'use client';

import { useFrameValue } from '@/lib/hooks/useFrameValue';
import { getAvatarStyles } from '@/lib/generator';

export function AvatarPreview() {
  const tokens = useFrameValue((state) => state.tokens);
  const styles = getAvatarStyles(tokens);

  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Fallback Avatars</div>
        <div className="flex flex-wrap items-center gap-4">
          {['JD', 'AB', 'XY'].map((name) => (
            <div
              key={name}
              style={styles.container}
              className="transition-transform hover:scale-105"
            >
              <span style={styles.fallback}>{name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-sm font-medium text-muted-foreground">Different Sizes</div>
        <div className="flex flex-wrap items-center gap-4">
          {[32, tokens.avatar.size, 56].map((size, i) => (
            <div
              key={i}
              style={{ ...styles.container, width: size, height: size }}
              className="transition-transform hover:scale-105"
            >
              <span style={{ ...styles.fallback, fontSize: size * 0.4 }}>{'SML'[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
