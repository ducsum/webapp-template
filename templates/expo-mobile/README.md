# expo-mobile

Status: **initial native navigation and screen shell implemented; GitHub Actions install, typecheck and Android export passed; device validation and shared API contract pending**.

## Purpose

A native-first foundation for products targeting iOS and Android. It is a separate application runtime from the Next.js web template.

## Stack

Expo SDK 57, Expo Router, React Native and TypeScript strict. SDK 57 is selected for the initial device smoke-test path because the current Expo transition guidance recommends SDK 57 for Expo Go on physical devices; SDK 58 can be adopted after a development-build validation.

## Run locally

Requirements: Node.js 20.19+ and pnpm. Install Android Studio/emulator or use an Android device with a compatible Expo Go version. iOS simulator requires macOS and Xcode.

```bash
pnpm install
pnpm start
```

Then scan the QR code with Expo Go, or use:

```bash
pnpm android
pnpm ios
```

Typecheck:

```bash
pnpm typecheck
```

## Included

- Expo Router root stack and three tabs: Home, Activity and Settings.
- Native-first React Native screens and Safe Area handling.
- Dashboard cards, activity feed and settings examples.
- Synthetic sample data only.
- Strict TypeScript configuration.

## Not implemented yet

- Shared API client/contracts package.
- Secure credential storage adapter and real authentication.
- Offline synchronization, push notifications and native integrations.
- Component/unit tests, CI and lockfile.
- Device smoke-test evidence on Android and iOS.

Do not treat this starter as production-ready until these items are implemented and validated.

See [Architecture v2](../../docs/system-architecture-v2.md) and [Starter Implementation Plan](../../docs/starter-implementation-plan.md).
