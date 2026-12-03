# 3D Virtual Supermarket E-commerce Platform — Master Implementation Plan

See also [PROGRESS.md](./PROGRESS.md) for the live phase checklist.

## 1. Repository Inspection & Current State

- **Workspace**: `/Volumes/Volume/Project/3dshop`
- **Initial State**: Empty directory (`0` files).
- **Toolchain**: Node.js `v22.23.5`, npm `10.9.9`, pnpm, Git.

## 2. Target Monorepo Architecture

```text
3dshop/
├── package.json                  # Workspace scripts & shared dev tooling
├── pnpm-workspace.yaml
├── tsconfig.base.json            # Shared strict TypeScript compiler options
├── docs/
│   ├── IMPLEMENTATION_PLAN.md    # Architectural & phased plan
│   └── PROGRESS.md               # Phase-by-phase progress checklist
├── packages/
│   └── shared/                   # Shared domain types, constants, zone definitions
├── apps/
│   ├── web/                      # Next.js (App Router) + R3F + Three.js + Rapier + Tailwind + Zustand
│   │   └── src/
│   │       ├── app/              # Next.js routes
│   │       ├── components/       # UI, HUD, overlays, WebGL fallback
│   │       ├── game/             # 3D scene, character controller, camera rig, physics
│   │       │   ├── config/       # Supermarket layout, zones, graphics presets, controls
│   │       │   ├── environment/  # Floor, walls, ceiling, lighting, entrance, aisles, shelves, cashier
│   │       │   ├── player/       # Character controller, physics capsule, camera rig (1P/3P), placeholder avatar
│   │       │   └── interaction/  # Raycasting, proximity triggers (Phase 4)
│   │       ├── stores/           # Zustand stores (game state, camera, settings)
│   │       └── lib/              # Utilities, WebGL capability detection
│   └── api/                      # NestJS modular monolith + Prisma + PostgreSQL + Redis (Phase 5+)
└── assets-src/                   # Blender (.blend) source files & export pipeline (Phase 2+)
```

## 3. Component Boundaries

1. **3D Engine Layer (`apps/web/src/game/`)**: Owns Three.js scene graph, Rapier physics world, character kinematics, camera rig, and 3D asset rendering. Never owns authoritative business logic (prices, stock, payment state).
2. **UI & HUD Layer (`apps/web/src/components/`)**: Owns landing screen, HUD overlays, camera/zone indicators, control instructions, WebGL fallback, and future cart/checkout/admin UIs.
3. **State Layer (`apps/web/src/stores/`)**: Zustand manages ephemeral client/game state (camera mode, graphics quality, pointer lock, player zone).
4. **Shared Contracts (`packages/shared/`)**: Domain types, supermarket zone definitions, camera modes, graphics quality presets, and API DTO types shared across `web` and `api`.

## 4. Technical Risks & Mitigations

- **Physics / Camera jitter in R3F**: Use Rapier fixed timestep capsule collider + camera boom raycast collision prevention in 3P.
- **Pointer Lock UX**: Support click-to-lock pointer look, clean `Esc` pause overlay, and mouse-drag look fallback so controls work even if Pointer Lock is blocked.
- **Next.js SSR vs WebGL**: Isolate R3F `<Canvas>` inside `"use client"` + `next/dynamic(..., { ssr: false })` and guard with explicit WebGL2 detection.
- **Mobile & Asset Performance**: Use instanced meshes for repetitive shelves/lights/props, shared materials, adaptive DPR/shadow presets, and progressive loading in later phases.
- **Inventory & Payment Integrity (Phases 5–6)**: Server-side price validation, transactional stock reservation, idempotent payments, and verified payment webhooks.
