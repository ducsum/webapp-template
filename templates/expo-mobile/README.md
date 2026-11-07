# expo-mobile

Status: **starter specification — implementation pending**.

## Purpose

A native-first foundation for products targeting iOS and Android. It is a separate application runtime from the Next.js web template.

## Target stack

- Expo + Expo Router + React Native.
- TypeScript strict.
- Zod for input and API response validation.
- Shared, platform-neutral API contracts and domain packages where available.
- Platform secure-storage adapter for credentials.
- Vitest/Jest-compatible unit and component testing strategy, selected and pinned when implementation begins.

## Required starter experience

- Tab navigation: Home, Activity, Settings.
- A useful Home screen with sample content and a clear primary action.
- Activity screen showing a simple list with loading, empty and error states.
- Settings screen with app version/environment and non-sensitive preferences.
- Accessible touch targets, safe-area handling and keyboard-aware forms.
- A typed API client configured by public base URL and injected auth/transport adapters.
- No secrets or privileged credentials in Expo public config.

## Folder convention (target)

```text
app/
  (tabs)/
    index.tsx
    activity.tsx
    settings.tsx
  _layout.tsx
src/
  components/
  features/
  lib/
  services/
  theme/
  test/
assets/
app.json
eas.json
```

Keep platform APIs behind adapters. Do not import web-only packages, DOM APIs, Next.js modules or database drivers into the native bundle.

## Local development

Implementation must document exact commands for install, start, Android, iOS, lint, typecheck and tests. iOS simulator execution requires macOS; Android emulator/device smoke tests can be run on supported development hosts.

See [Architecture v2](../../docs/system-architecture-v2.md) and [Starter Implementation Plan](../../docs/starter-implementation-plan.md).
