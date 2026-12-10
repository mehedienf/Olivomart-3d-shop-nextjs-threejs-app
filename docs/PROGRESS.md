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
- [~] **Phase 2: Environment & Modular GLB Asset Pipeline** (in progress)
  - [x] Blender build script `tools/blender/build_assets.py` → 7 textureless PBR GLBs in `apps/web/public/models/` (shelf bay, shopping cart, checkout counter, product box/bottle/jar/bag; 15–85 KB each)
  - [x] Loaded via `game/assets/kit.tsx`: shelf bays and shelf products are GPU-instanced; cart and checkout counter are static GLBs; every model has a primitive fallback if it fails to load
  - [x] N8AO ambient occlusion on Medium/High quality
  - [x] Store dressing from Blender: ceiling light fixtures (instanced), refrigerated chiller wall (front-left), potted plants
  - [x] Inspect modal: blurred backdrop, rotatable 3D product preview on the left, details + Add to Cart on the right
  - [x] Shelves keep their stock on display; hover/inspect shows remaining units (stock minus cart), sold-out items disappear
  - [ ] Visual check in a live browser / on a phone, tuning of materials and triangle budget
  - [ ] Remaining assets: basket, chiller fridges, promo islands, storefront, PBR textures + HDRI (Poly Haven), Draco/KTX2 compression
- [ ] **Phase 3: Male/Female Rigged Characters & Mobile Controls**
- [ ] **Phase 4: Product Raycasting, Inspection & Cashier Trigger**
- [x] **Backend Foundation (NestJS + MongoDB / Mongoose Modular Monolith)**
  - [x] Shared e-commerce API DTOs in `packages/shared`
  - [x] NestJS `/api/v1` API with global validation, CORS, and exception filter in `apps/api`
  - [x] Modules: Health, Auth (JWT + RBAC `CUSTOMER`/`ADMIN`), Categories, Products (CRUD + stock), Scene (shelf-to-product mapping), Cart (user + guest session, server-side pricing), Orders (atomic stock decrement + rollback, immutable item snapshots, idempotency key)
  - [x] Idempotent MongoDB seed script (`apps/api/src/seed.ts`) with 8 categories, 18 products, 11 shelf scenes, and admin account
  - [x] TypeScript build & unit tests passing (`@3dshop/shared`, `@3dshop/api`, `@3dshop/web`)
- [x] **Connect 3D Frontend (`apps/web`) to Backend API**
  - [x] Catalog, shelf scene and server-priced cart loaded from the API (local fallback catalog when API is offline)
  - [x] Product pick-up / inspect / add-to-cart in 3D, cart drawer with quantity edit & remove
  - [x] Cashier checkout: walk to lane 1 and press `E` (or use "Proceed to Checkout" in the cart) → delivery form, COD order via `POST /orders` with idempotency key, order confirmation
  - [x] 2D Shop View (HUD "2D Shop" button): searchable, zone-filtered product grid with add-to-cart
  - [x] 3D input is suspended while any overlay (inspect, cart, checkout, 2D shop) is open
  - *Note*: SSLCommerz and bKash are shown as disabled options until Phase 6; checkout requires the API to be online. Verified by typecheck, lint, unit tests and production build; not yet clicked through in a live browser.
- [ ] **Phase 6: Checkout, Order Snapshots & Payment Verification (COD, SSLCommerz, bKash)**
- [ ] **Phase 7: Admin Dashboard & 3D Scene Placement Editor**
- [ ] **Phase 8: Production Optimization, Security Hardening & E2E Verification**

## Floor & wall texture pass
- Floor: procedural 4x4 porcelain tile set (per-tile tone, marble veins, grout, scuffed roughness map) in `pbrTextures.ts` (`getStoreFloorTextures`).
- Walls: full-height wall texture (tile wainscot, chair rail, plaster panel seams, emerald brand band, oak slat band, cove shadow) via `getStoreWallTextures`; front storefront segments now textured too.
- `environment/FloorDecor.tsx`: zone-tinted floor inlays and an OLIVOMART entrance medallion.
- Not yet checked in a live browser; tune repeats/colours after a visual pass.

## Realistic characters
- `tools/blender/build_characters.py` builds `character_male.glb` / `character_female.glb` (shaped torso, limbs, faces, hair, clothes, sneakers, ~4.6k tris each). `preview_characters.py` renders a check image.
- `game/player/RealisticCharacter.tsx` places the parts on the existing animated rig; old stylized characters stay as fallback via `AssetBoundary`.
- Also fixed: earlier GLBs contained a stray default "Cube"; build scripts now clean the scene first and all models were rebuilt.
- Not yet seen in the live game.

## Hands
- New articulated hand (palm, 4 fingers x 3 joints, 3-joint thumb) in the character GLBs; `player/Hand.tsx` eases joints toward a target pose (`HAND_POSES`: relaxed, run, grabProduct, gripBar, gripBasket).
- Third person: hands on both arms switch pose for walking, cart push, basket and product grab. First person: `player/FpHand.tsx` replaces the old box hands (box hands kept as fallback).
- Not yet checked live; pose angles (palm twist, finger curl) may need tuning against the cart handle and basket.
