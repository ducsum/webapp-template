# expo-mobile

Status: **native shell connected to the shared Task API client; device smoke testing pending**.

## Purpose

Native-first iOS/Android foundation that shares the Task API contract and persisted data with the Next.js starter.

## Stack

Expo SDK 57, Expo Router, React Native, TypeScript strict, shared Zod contracts and typed API client.

## Run locally

Requirements: Node.js 22+ and pnpm 10+. Start PostgreSQL and Fastify first; see [API setup](../api-fastify/README.md).

From the repository root:

```bash
pnpm install
cp templates/expo-mobile/.env.example templates/expo-mobile/.env
```

Set `EXPO_PUBLIC_API_BASE_URL` in that file:
- Physical Android/iOS device: use the development computer's LAN IP, e.g. `http://192.168.1.20:4000`.
- Android emulator: `http://10.0.2.2:4000`.
- iOS simulator: usually `http://localhost:4000`.

Then run:

```bash
pnpm --filter @template/expo-mobile start
```

## Included

- Expo Router tabs and native-first screens.
- Task creation, listing and status updates using the same shared API client as Web.
- Shared Task DTO types and runtime response validation.
- Loading, empty and API error states.

## Quality checks

```bash
pnpm --filter @template/expo-mobile typecheck
pnpm --filter @template/expo-mobile exec expo export --platform android
```

A physical device must be on the same network as the API host. Ensure the host firewall allows inbound TCP connections to port 4000 from the trusted LAN.

## Not production-ready

Secure credential storage, authentication, offline sync, push notifications, automated component tests and physical-device validation are not implemented. The reference API has no user authentication or tenant isolation; do not expose it to the public internet.
