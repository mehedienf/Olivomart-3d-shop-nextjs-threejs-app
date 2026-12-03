# OlivoMart — 3D Virtual Supermarket E-commerce Platform

An interactive 3D Virtual Supermarket E-commerce web application built with **Next.js**, **React Three Fiber**, **Three.js**, **Drei**, **Rapier Physics**, **Tailwind CSS**, **TypeScript**, **Zustand**, and a **NestJS + MongoDB (Mongoose)** backend.

## Project Structure

- `apps/web/` — Next.js App Router frontend, 3D supermarket environment, character controller, camera rig, and HUD
- `packages/shared/` — Shared TypeScript types, zone definitions, and domain contracts
- `docs/` — [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md) & [Progress Checklist](./docs/PROGRESS.md)

## Phase 1 Features (Implemented)

- Stylized 3D supermarket with entrance plaza, automatic sliding glass doors, ceiling LED panels, 9 zoned aisles (`Grocery`, `Snacks & Drinks`, `Electronics`, `Household`, `Personal Care`, `Stationery`, `Kitchenware`, `Promotional Islands`), shopping cart bay, exit, and 3 checkout lanes with cashier NPC
- Controllable placeholder character (Male / Female presets) with Rapier capsule physics, ground detection, collision handling, and procedural idle/walk/run animations
- Switchable **Third-Person** (smooth orbit + collision-prevented camera boom + scroll zoom) and **First-Person** (eye-level camera, hidden avatar body) perspectives via `C` or HUD toggle
- Desktop controls (`WASD` / Arrow keys, `Shift` run, `Space` jump, `C` camera switch, Mouse look with Pointer Lock + drag fallback)
- WebGL capability check with graceful fallback view

## Development Commands

```bash
pnpm dev        # Start Next.js development server (http://localhost:3000)
pnpm typecheck  # Run TypeScript checks across all workspace packages
pnpm lint       # Run ESLint across workspace packages
pnpm test       # Run Vitest unit tests
pnpm build      # Build production Next.js bundle
```


Admin অ্যাকাউন্ট (admin@novamart3d.local / admin1234)