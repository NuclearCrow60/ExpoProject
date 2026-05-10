# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Expo (SDK 54) + React Native 0.81 + React 19 app in TypeScript. Currently a blank-template starter — `App.tsx` is the default Expo welcome screen and there is no app code beyond it yet.

## Commands

- `npm start` — launch Metro / Expo dev server (then choose target from the CLI).
- `npm run android` / `npm run ios` / `npm run web` — start Expo for a specific platform.
- `npx tsc --noEmit` — typecheck. There is no configured lint or test runner; do not invent one.

## Architecture notes

- Entry point is `index.ts`, which calls `registerRootComponent(App)` from `expo`. This is required for both Expo Go and native builds — keep `index.ts` as `main` in `package.json` and do not replace it with a plain `AppRegistry.registerComponent` call.
- `app.json` has `newArchEnabled: true` (React Native New Architecture / Fabric + TurboModules). When adding native deps, verify New-Arch compatibility.
- `tsconfig.json` extends `expo/tsconfig.base` with `strict: true` — keep strict mode on for new code.
- `assets/` holds icons and splash referenced from `app.json`; paths there are load-bearing.
