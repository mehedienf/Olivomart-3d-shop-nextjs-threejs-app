# 3D Virtual Supermarket — Project Progress

## Phase Checklist

- [x] **Phase 1: Foundation & Playable 3D Prototype**
  - [x] Monorepo (`packages/shared`, `apps/web`) & Next.js + TypeScript + Tailwind CSS initialization
  - [x] Three.js, React Three Fiber, Drei, Rapier physics, Zustand setup
  - [x] Stylized 3D supermarket environment (entrance plaza, automatic sliding doors, 9 zoned aisles, instanced shelves & ceiling lights, promo islands, cart bay, 3 checkout lanes with cashier, exit sign)
  - [x] Controllable placeholder character (Male/Female presets) with Rapier capsule collision & ground detection
  - [x] First-person and third-person camera switching (`C` key + HUD button) with 3P camera collision prevention & scroll zoom
  - [x] Desktop keyboard + mouse controls (`WASD`/Arrows, `Shift`, `Space`, `C`, Mouse look with Pointer Lock + drag fallback)
  - [x] HUD, landing overlay, WebGL fallback, unit tests, lint, typecheck, and production build verified
  - *Note*: Live interactive WebGL rendering in Chrome awaits user browser verification (Chrome DevTools remote debugging was not active during automated check).
- [ ] **Phase 2: Environment & Modular GLB Asset Pipeline**
- [ ] **Phase 3: Male/Female Rigged Characters & Mobile Controls**
- [ ] **Phase 4: Product Raycasting, Inspection & Cashier Trigger**
- [x] **Backend Foundation (NestJS + MongoDB / Mongoose Modular Monolith)**
  - [x] Shared e-commerce API DTOs in `packages/shared`
  - [x] NestJS `/api/v1` API with global validation, CORS, and exception filter in `apps/api`
  - [x] Modules: Health, Auth (JWT + RBAC `CUSTOMER`/`ADMIN`), Categories, Products (CRUD + stock), Scene (shelf-to-product mapping), Cart (user + guest session, server-side pricing), Orders (atomic stock decrement + rollback, immutable item snapshots, idempotency key)
  - [x] Idempotent MongoDB seed script (`apps/api/src/seed.ts`) with 8 categories, 18 products, 11 shelf scenes, and admin account
  - [x] TypeScript build & unit tests passing (`@3dshop/shared`, `@3dshop/api`, `@3dshop/web`)
- [ ] **Next: Connect 3D Frontend (`apps/web`) to Backend API (Product Interaction, Cart Drawer, Cashier Checkout & 2D Shop View)**
- [ ] **Phase 6: Checkout, Order Snapshots & Payment Verification (COD, SSLCommerz, bKash)**
- [ ] **Phase 7: Admin Dashboard & 3D Scene Placement Editor**
- [ ] **Phase 8: Production Optimization, Security Hardening & E2E Verification**
