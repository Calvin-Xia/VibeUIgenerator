# PROJECT KNOWLEDGE BASE

**Generated:** 2026-05-29
**Updated:** 2026-09-15
**Branch:** main

## OVERVIEW

VibeUI Generator is a Next.js 15 App Router SPA for visual UI component styling. Users adjust button/card tokens via sliders, preview live, export code in 10 formats. Stack: TypeScript, Tailwind CSS, Zustand, Shiki, Framer Motion. Deploys to Cloudflare Workers via OpenNext.

## STRUCTURE

```
.
├── app/                    # Next.js App Router (layout, page, globals.css, icon.svg)
├── components/             # React components with barrel exports
│   ├── inspector/          # Parameter panel (sliders, color pickers, toggles, text)
│   ├── output/             # Code export panel (syntax highlighting, copy, download)
│   ├── presets/            # Preset management panel
│   ├── preview/            # Preview canvas (button/card rendering)
│   └── ui/                 # shadcn/ui primitives (button, dialog, input, tabs, toast)
├── lib/                    # Core logic
│   ├── generator/          # Style generation engine (THE core business logic)
│   ├── presets/            # Built-in preset data (12+ themes)
│   ├── store/              # Zustand state management with persist
│   ├── types/              # TypeScript type definitions (VibeTokens)
│   └── utils.ts            # General utilities
└── [config files]          # ESLint, Prettier, Tailwind, TypeScript, Vitest, Wrangler, OpenNext
```

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Modify component styles | `lib/generator/index.ts` | `getButtonStyles()`, `getCardStyles()`, `getInputStyles()`, `getInputFocusStyles()` |
| Add export format | `lib/generator/export.ts` | 10 generators: React, Vue, HTML, Tailwind, CSS, JSON, Figma, Style Dictionary, Styled Components, Emotion |
| Change color handling | `lib/generator/color.ts` | `withOpacity()`, `hexToRgb()`, `hslaToHex()`, `readableTextOn()` |
| Modify shadow logic | `lib/generator/shadow.ts` | `shadowFromElevation()` |
| Adjust token normalization | `lib/generator/normalize.ts` | URL encoding, JSON import, validation, `scheduleRecentScheme()` |
| Add syntax highlighting | `lib/generator/highlight.ts` | Shiki-based, supports 6 languages |
| Modify state management | `lib/store/vibeStore.ts` | Zustand with persist, localStorage |
| Modify undo/redo | `lib/store/history.ts` | `pushEntry()` with `coalesceKey` merges rapid edits |
| Add new preset | `lib/presets/builtIn.ts` | 12+ built-in presets |
| Change UI components | `components/` | Barrel exports per subdirectory |
| Modify inspector controls | `components/inspector/` | ColorPickerRow, SliderRow, ToggleRow, SelectRow, TextRow |
| Change preview rendering | `components/preview/` | ButtonPreview, CardPreview, CanvasBackground |
| Update code output | `components/output/` | CodeBlock, SyntaxHighlighter, ExportButtons, ExportModal |
| Edit main page | `app/page.tsx` | Single 'use client' SPA page |
| Modify root layout | `app/layout.tsx` | Inter font, Toaster, ThemeModeObserver |
| Change Tailwind theme | `tailwind.config.ts` | CSS variables via HSL, class-based dark mode |
| Update TypeScript config | `tsconfig.json` | Strict mode, `@/*` path alias |
| Modify ESLint rules | `eslint.config.mjs` | Flat config, `no-explicit-any` disabled, build output ignored |
| Change deployment | `wrangler.toml` | Cloudflare Workers, OpenNext (`.open-next/`) |
| Add tests | `lib/**/*.test.ts` | Co-located with source, Vitest |

## CONVENTIONS

**Path aliases**: Use `@/` prefix for all imports (e.g., `@/lib/generator/color`).

**Component structure**: Each subdirectory in `components/` has an `index.ts` barrel export. Import from the directory, not individual files.

**State management**: All state flows through Zustand store (`lib/store/vibeStore.ts`). Actions are created via `createActions()` pattern.

**Token system**: All styling is driven by `VibeTokens` interface (`lib/types/tokens.ts`). Changes to tokens automatically update preview and exports.

**Testing**: Co-locate tests with source files (`*.test.ts`). Use `describe`/`it` blocks from Vitest. Import vitest APIs explicitly (no globals).

**Code formatting**: Prettier with single quotes, semicolons, 2-space indent, 100-char width. Tailwind classes auto-sorted by `prettier-plugin-tailwindcss`.

**Type safety**: `@typescript-eslint/no-explicit-any` is disabled globally. Avoid adding `any` types when possible.

## ANTI-PATTERNS (THIS PROJECT)

**DO NOT** import from individual component files—use barrel exports (`@/components/inspector` not `@/components/inspector/InspectorPanel`).

**DO NOT** modify `VibeTokens` interface without updating `DEFAULT_TOKENS` in `vibeStore.ts` and all generator functions.

**DO NOT** add server components—this is a client-side SPA. All components should have `'use client'` directive.

**DO NOT** use `as any` or `as never` type casts—fix the type instead.

**DO NOT** commit `.trae/` directory changes—this is IDE-specific and should be gitignored.

## UNIQUE STYLES

**Token-driven architecture**: All visual output (preview, export) is generated from `VibeTokens`. No hardcoded styles in generators.

**Co-located tests**: Tests sit next to source files, not in separate `__tests__/` directories.

**Zustand persist pattern**: Store uses `persist` middleware with `createJSONStorage(() => localStorage)`. Custom `sanitizePersistedState()` handles migration.

**URL sharing**: Tokens are encoded to URL params via `lz-string` compression. `encodeToURL()` and `loadFromURL()` handle serialization.

**Multi-format export**: Single `generateAllExports()` function produces 10 formats from one `VibeTokens` input. Every format must react to every token; `lib/generator/roundtrip.test.ts` enforces this.

**JSON export contract**: `generateJSONTokens()` must emit every `VibeTokens` group, because `importFromJSON()` validates the full shape. Omitting a group makes the exported file un-importable.

**Auto contrast**: Solid-filled surfaces pick their label with `readableTextOn()` instead of assuming white, so light accents stay legible.

**Interactive edit throttling**: `setToken()` coalesces repeated edits of one control into a single undo entry and defers the `localStorage` write via `scheduleRecentScheme()`.

## COMMANDS

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build (Next.js standalone output)
npm run lint         # ESLint check
npm run test         # Vitest test suite
npm run test:watch   # Vitest in watch mode
npm run typecheck    # TypeScript type checking (no emit)
npm run cf:build     # Build the OpenNext Cloudflare Worker
npm run cf:preview   # Build and preview the Worker locally
npm run cf:deploy    # Build and deploy the Worker to Cloudflare
```

## NOTES

**Deployment**: Cloudflare Workers via `@opennextjs/cloudflare` (`wrangler.toml` + `open-next.config.ts`), driven by `npm run cf:deploy`.

**Stale GitHub Pages workflow**: `.github/workflows/nextjs.yml` uploads `./out`, but `next.config.js` uses `output: 'standalone'`, so a plain `next build` never regenerates `out/`. The checked-out `out/` on disk dates from an earlier static-export setup. Treat this workflow as legacy; `.github/workflows/ci.yml` is the gate that runs on every push and PR.

**No `functions/` directory**: Removed with the move to OpenNext; the old Pages Functions passthrough handler is gone.

**Empty `apps/` directory**: Leftover from monorepo consideration. Untracked (git does not store empty directories).

**Icons**: `app/icon.svg` is picked up by the App Router. There is still no `public/` directory.

**No `components.json`**: shadcn/ui components were manually added, not via CLI. Future `npx shadcn add` commands won't work without it.

**Shiki external**: `next.config.js` marks Shiki as `serverExternalPackages`. Primary usage is client-side in `highlight.ts`.

**Security vulnerability**: Next.js 15.5.x has a security vulnerability per `package-lock.json`. Consider upgrading.

**Gate status**: `typecheck`, `lint`, `test` (66 tests), and `build` all pass. `npm run lint` ignores generated output (`.open-next/`, `.next/`, `.wrangler/`) — do not remove those ignores or it reports thousands of errors from build artifacts.
