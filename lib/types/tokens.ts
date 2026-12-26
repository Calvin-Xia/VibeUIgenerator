export interface ThemeTokens {
  mode: 'light' | 'dark';
  palette: {
    accent: string;
    accent2?: string;
    bg: string;
    surface: string;
    text: string;
    mutedText: string;
    border: string;
  };
  typography: {
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    letterSpacing: number;
  };
  radius: {
    baseRadius: number;
  };
  spacing: {
    paddingX: number;
    paddingY: number;
    cardPadding: number;
  };
}

export interface EffectsTokens {
  shadow: {
    elevation: number;
    softness: number;
    spread: number;
    color: string;
  };
  border: {
    width: number;
    opacity: number;
  };
  glass: {
    enabled: boolean;
    blur: number;
    opacity: number;
    saturation: number;
  };
  gradient: {
    enabled: boolean;
    angle: number;
    stops: Array<{ color: string; pos: number }>;
  };
  noise: {
    enabled: boolean;
    intensity: number;
  };
  glow: {
    enabled: boolean;
    size: number;
    opacity: number;
  };
}

export interface InteractionTokens {
  transition: {
    duration: number;
    easing: string;
  };
  hover: {
    lift: number;
    brighten: number;
    shadowBoost: number;
  };
  active: {
    press: number;
    darken: number;
  };
}

export interface ButtonTokens {
  variant: 'solid' | 'outline' | 'ghost';
  height: number;
  radius: number;
  override: {
    bg?: string;
    text?: string;
    border?: string;
  };
}

export interface CardTokens {
  radius: number;
  padding: number;
  surfaceAlpha: number;
  borderAlpha: number;
}

export interface InputTokens {
  height: number;
  radius: number;
  borderWidth: number;
  focusRingWidth: number;
  focusRingOffset: number;
  placeholderOpacity: number;
}

export interface BadgeTokens {
  radius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  fontWeight: number;
  variant: 'solid' | 'outline' | 'soft';
  statusColors?: {
    success: string;
    error: string;
    warning: string;
  };
}

export interface AvatarTokens {
  size: number;
  radius: number;
  borderWidth: number;
  fallbackBg: string;
  fallbackText: string;
}

export interface CheckboxTokens {
  size: number;
  radius: number;
  borderWidth: number;
  checkSize: number;
  indicatorStyle: 'check' | 'dot';
}

export interface VibeTokens {
  schemaVersion: string;
  theme: ThemeTokens;
  effects: EffectsTokens;
  interaction: InteractionTokens;
  button: ButtonTokens;
  card: CardTokens;
  input: InputTokens;
  badge: BadgeTokens;
  avatar: AvatarTokens;
  checkbox: CheckboxTokens;
}

export interface Preset {
  id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  tags?: string[];
  tokens: VibeTokens;
  isBuiltIn?: boolean;
  createdAt?: number;
}

export const componentTypes = ['button', 'card', 'input', 'badge', 'avatar', 'checkbox'] as const;
export type ComponentType = (typeof componentTypes)[number];
