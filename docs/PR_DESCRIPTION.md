# Connect the 3D shop to the API, add inspect/stock UX, and make the world and shoppers realistic

## Summary

This PR takes OlivoMart from a self-contained 3D prototype to a connected, much more realistic shop.

1. **Frontend ↔ backend:** checkout through the cashier, a 2D shop view, and real order placement against the NestJS API.
2. **Product inspect + stock UX:** a 3D inspect modal and "remaining stock" shown on shelves. Adding to cart no longer removes items from the shelf.
3. **Realistic environment:** Blender-authored GLB kit (shelves, products, cart, counter, chillers, plants, ceiling lights) with GPU instancing and ambient occlusion, plus richer floor and wall textures and floor inlays.
4. **Realistic shoppers:** new male and female character models and an articulated hand with grip animations.
5. **Build fix:** all GLBs previously contained a stray default Blender `Cube`. This PR fixes the build scripts and rebuilds every model.

> **Not verified in a live browser.** Typecheck, lint, unit tests and the production build pass. The 3D result has only been checked through Blender preview renders. Please run the app and review the visuals (see Test plan).

---

## 1. Frontend ↔ backend connection

- `lib/api.ts`: `PlaceOrderInput`, `shopApi.createOrder`, `shopApi.getMyOrders`. Guest session continues to use the `x-guest-session-id` header.
- `stores/useShopStore.ts`
  - New checkout and 2D shop state with actions `openCheckout`, `closeCheckout`, `open2DShop`, etc. `isShopOverlayOpen(shop)` is the single guard used by input and raycasting.
  - `placeOrder`: refuses when offline or when the cart is empty, and sends an idempotency key (`getOrderIdempotencyKey`) so a retry cannot double-order.
  - `releasePointerLock` helper so overlays can take the cursor.
- UI: `CheckoutModal`, `ShopView` (2D shop), `CartDrawer` ("Proceed to Checkout"), `GameHud` (2D Shop button), and `SupermarketExperience` mounts both new overlays.
- Cashier interaction: walking within `CASHIER_INTERACTION_RADIUS = 3.4` of the counter shows a prompt, and `E` opens checkout (`PlayerController`, `PromoAndCheckout`).
- While any overlay is open, player movement and the product raycaster are suspended.

## 2. Inspect view and stock behavior

- `ProductInspectModal` rewritten: left side shows a 3D preview of the product over a blurred background, right side shows details and **Add to Cart**.
- **Stock model:** remaining stock = `product.stockQuantity − quantity in cart` (`getRemainingStock`). Items stay on the shelf and are hidden only when sold out. Pick and put-back no longer touch `pickedSlotKeys`.
- `grabAndAddToCart(product, quantity)` pre-checks remaining stock.
- Hovering or inspecting an item shows a `StockBadge` with the remaining count.
- `ProductRaycaster` now resolves hits on instanced meshes (`userData.instanceSlots`), uses `hit.point` for distance, and respects `isShopOverlayOpen`.

## 3. Realistic environment (Blender kit)

**Asset pipeline:** `tools/blender/build_assets.py` runs inside Blender and exports textureless PBR GLBs to `apps/web/public/models/`. It writes `tools/blender/last_build.json`.

| Asset | Triangles |
|---|---|
| product box / bottle / jar / bag | 288 / 632 / 420 / 352 |
| shelf bay | 708 |
| shopping cart | 1,632 |
| checkout counter | 880 |
| ceiling light | 80 |
| chiller unit | 6,696 |
| potted plant | 2,060 |

**Runtime** (`game/assets/kit.tsx`): `MODEL_URLS`, `pickProductShape(name, zoneId)`, `useKitParts`, tinted-material cache for the runtime-tinted `body` and `accent` materials, `StaticGltf`, and `AssetBoundary` (Suspense + error boundary). If a GLB fails to load, the previous primitive geometry renders instead, so a missing file cannot take down the scene. All models are preloaded.

**Rendering/performance**
- Shelf bays, shelf products (grouped by packaging shape) and ceiling fixtures use GPU instancing. The hovered product is drawn separately.
- N8AO ambient occlusion (medium/high quality only, half-res unless high); `EffectComposer multisampling={0}`.
- No Draco/KTX2 needed yet because the files are tiny.

**New/changed scene pieces:** `StoreProps.tsx` (chiller wall with colliders, potted plants with colliders), `CeilingFixtures` in `StoreStructure.tsx`, cart and checkout counter meshes, `ProductPackageMesh` now `PrimitiveProductMesh` + `GltfProductMesh`.

**Floor and wall textures** (`materials/pbrTextures.ts`, all procedural canvases, no downloads)
- Floor: 4×4 polished porcelain tiles with per-tile tone, marble veins, speckle, grout and a scuff-varied roughness map (1024 albedo, 512 bump and roughness).
- Walls: one full-height design (slate skirting, subway-tile wainscot to 1.4 m, chair rail, plaster with panel seams, emerald brand band, oak slat band, cove shadow). Per-wall repeat via cloned textures that share one GPU image. Front storefront segments are textured too.
- `environment/FloorDecor.tsx`: zone-tinted floor inlays from `SUPERMARKET_ZONES` and an "OLIVOMART" entrance medallion (decals use polygon offset to avoid z-fighting).

## 4. Realistic shoppers and hands

- `tools/blender/build_characters.py` builds `character_male.glb` and `character_female.glb` (~4.7k triangles, ~130 KB each): shaped torso, limbs, face (eyes, brows, nose, lips, ears), hair, clothing, bags and sneakers. The female has an animated ponytail.
- `game/player/RealisticCharacter.tsx` places the parts on the **existing** animated rig, so walking, running, cart-push, basket-carry and product-grab animations keep working. The old `Stylized*Character` components remain as the `AssetBoundary` fallback.
- **Hands:** the old box hands are replaced by an articulated hand (palm, 4 fingers × 3 joints, 3-joint thumb, nails). `player/Hand.tsx` eases joints toward a target pose (`HAND_POSES`: relaxed, run, grabProduct, gripBar, gripBasket). Third person uses them on both arms. First person uses `player/FpHand.tsx` for the cart handle, basket and held product, with the box hand as fallback.
- `tools/blender/preview_characters.py` and `preview_hands.py` render check images.

## 5. Build fix: stray Cube in every GLB

The default Blender scene's `Cube` was selected during export and ended up inside **every** GLB (it was visible in the file's node list). It would render as an extra 2 m cube per instance. The build scripts now clear the scene before building, and all models were rebuilt. Node lists were verified to contain only the intended parts.

---

## Files

**New:** `tools/blender/{build_assets,build_characters,preview_characters,preview_hands}.py`, `apps/web/public/models/*.glb` (12 files), `game/assets/kit.tsx`, `game/environment/{StoreProps,FloorDecor}.tsx`, `game/player/{RealisticCharacter,Hand,FpHand}.tsx`, `components/{CheckoutModal,ShopView}.tsx`, `stores/useShopStore.test.ts`.

**Modified:** `lib/api.ts`, `stores/useShopStore.ts`, `components/{ProductInspectModal,GameHud,CartDrawer,SupermarketExperience}.tsx`, `game/SupermarketScene.tsx`, `game/environment/{ShelfUnit,ShoppingCartMesh,PromoAndCheckout,StoreStructure,ProductPackageMesh}.tsx`, `game/interaction/ProductRaycaster.tsx`, `game/player/{PlayerController,CharacterAvatar,StylizedMaleCharacter,StylizedFemaleCharacter}.tsx`, `game/materials/pbrTextures.ts`, `docs/PROGRESS.md`.

## Test plan

Automated (all passing at the time of writing):
- `pnpm typecheck`, `pnpm --filter @3dshop/web lint`, `pnpm test` (17 web + 3 API tests), `pnpm build`.

Manual (needs `pnpm dev:api` and `pnpm dev`):
- [ ] Walk to the cashier, press `E`, check out, and confirm the order appears via the API. Repeat offline and with an empty cart and confirm both are refused.
- [ ] Click an item and check the 3D preview (left, blurred background) and details with **Add to Cart** (right). Add to cart and confirm the item stays on the shelf. Add until stock hits zero and confirm it disappears. Confirm the hover badge shows the remaining count.
- [ ] Open the 2D shop view and confirm the player cannot move while it is open.
- [ ] Look at the floor, walls, chiller wall, plants and ceiling lights for z-fighting, texture stretching and wrong repeat on the side and front walls.
- [ ] Third-person male and female: idle, walk and run, push cart, carry basket, grab a product. Check the ponytail sway.
- [ ] First person: cart-handle grip, basket grip and held product. Check the fingers wrap the handle and the product sits in the palm.
- [ ] Mobile or low-end device: frame rate with AO on medium. Shelves total roughly 150k triangles and are untested on a phone.
- [ ] Rename or remove a GLB temporarily and confirm the primitive fallback renders instead of crashing.

## Known limitations and follow-ups

- No live visual verification yet. Expect tuning of hand angles (palm twist, finger curl), hair shape, shoulder width, texture repeats and floor decal positions.
- Basket (shop-side), promo islands, storefront and fridges beyond the chiller wall are still primitive geometry.
- Photo-real HDRI and PBR textures need Poly Haven files supplied manually. The sandbox network could not reach them.
- Draco/KTX2 compression is not needed at current sizes but should be revisited if the kit grows.
- Blender 5.2 prints a `Material.use_nodes` deprecation warning during builds. It is harmless today but will need a fix for Blender 6.
- Re-running the Blender scripts requires Blender 4.x/5.x and `OUT_DIR` set to `apps/web/public/models` (see the header of each script).
