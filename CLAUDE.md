# Arranged - Flower Bouquet Designer

A web app for arranging flower bouquets in a 3D scene with a Canva-style UI. Users browse flowers in a side panel, drag them into a central 3D canvas, and arrange them with layering, rotation, and scale controls.

## Commands

- `source ~/.nvm/nvm.sh && nvm use 22` — required before any node/npm commands (Node 22)
- `npm run dev` — start Vite dev server (port 5173)
- `npm run build` — TypeScript check + Vite production build
- `npm run preview` — preview production build
- `npm run generate:models` — regenerate 16 procedural GLB flower models

## Tech Stack

| Layer | Package | Version |
|-------|---------|---------|
| Framework | React + TypeScript | 19 |
| 3D Engine | @react-three/fiber (R3F) | 9 |
| 3D Helpers | @react-three/drei | 10 |
| Post-processing | @react-three/postprocessing | 3 |
| State | Zustand + Immer middleware | 5 |
| Styling | Tailwind CSS (via @tailwindcss/vite) | 4 |
| Build | Vite | 7 |
| Animation | @react-spring/three | 10 |
| Icons | lucide-react | latest |
| IDs | nanoid | 5 |
| GLB Generation | @gltf-transform/core (devDep) | 4 |

## Architecture

### Rendering Approach
Flowers are **3D vertex-colored GLB models** loaded with `useGLTF` and rendered via `<Clone>`. Perspective camera (`fov: 50`, position `[0, 0, 8]`). Three-point lighting (key + fill + rim) for proper 3D shading. Models are procedurally generated low-poly meshes with vertex colors (no textures needed at runtime). PNG thumbnails remain for the side panel.

### Layout: Three-Column
```
[56px Sidebar] [280px Asset Panel (collapsible)] [flex-1 3D Canvas]
```
Floating overlays on canvas: Toolbar (top-center), LayerControls (right), PropertiesPanel (bottom-center).

### State: Three Separate Zustand Stores
- **bouquetStore** — flower instances, selection, layers, undo/redo history
- **dragStore** — drag lifecycle (isDragging, draggedAssetId, isOverCanvas, cursorPosition)
- **uiStore** — sidebar tab, panel open/close, active category, search

All stores use `zustand/middleware/immer` for immutable nested updates. Access outside React via `store.getState()`.

### Canvas Bridge Pattern
R3F runs in its own React tree. The DOM-side `DragManager` needs the R3F camera for screen-to-world raycasting. A module-level bridge (`src/store/canvasBridge.ts`) exposes the camera and canvas element, populated by `CanvasBridgeConnector` inside the `<Canvas>`. **Do not use `canvas.__r3f` internals** — that's fragile across R3F versions.

### Drag-and-Drop Flow (DOM → 3D)
1. `FlowerCard.onPointerDown` → `dragStore.startDrag(assetId)` (must `e.preventDefault()` to block native drag)
2. `DragManager` (window pointermove) → updates cursor position, checks if over canvas via bounding rect
3. `DragGhost` (DOM overlay, pointer-events-none) follows cursor
4. `DragPreview` (inside Canvas, useFrame loop) shows semi-transparent 3D model clone at projected world position
5. `DragManager` (window pointerup) → `screenToWorld()` raycasts cursor to z-plane → `bouquetStore.addFlower()`

### Layer System
5 discrete z-layers (0=back, 4=front). `layerToZ(index) = index * 0.1`. Flowers snap to layer z-positions. `renderOrder = layerIndex * 10`.

### Rotation System
Rotation is stored as `[x, y, z]` Euler triple (radians). The "Tilt" slider controls z-axis rotation, "Spin" controls y-axis rotation. Old saved arrangements with single-number rotation are migrated in `loadArrangement` to `[0, 0, oldValue]`.

### Keyboard Shortcuts (useKeyboardShortcuts)
- `Delete`/`Backspace` — remove selected flower
- `[`/`]` — move layer backward/forward
- `Ctrl+Z` — undo
- `Ctrl+Shift+Z`/`Ctrl+Y` — redo
- `Escape` — deselect / cancel drag

### Camera Controls (SceneControls)
- Right-click drag = orbit (left-click reserved for selection/manipulation)
- Scroll = zoom
- Polar angle constrained (0.5–2.6 rad)
- Damping enabled
- Disabled during drag operations

## Project Structure

```
src/
  main.tsx, App.tsx, index.css
  types/
    flower.ts          — FlowerAsset, FlowerInstance, Category interfaces
    ui.ts              — DragState type
  store/
    bouquetStore.ts    — arrangement state, undo/redo, layer actions
    dragStore.ts       — drag lifecycle state
    uiStore.ts         — UI state (panel, category, search)
    canvasBridge.ts    — module-level R3F camera/canvas bridge
  data/
    flowerCatalog.ts   — 16 FlowerAsset entries, getFlowerAsset(), getFlowersByCategory(), preloadAllModels()
    categories.ts      — 5 categories (roses, tulips, lilies, greenery, fillers)
  utils/
    screenToWorld.ts   — NDC conversion + plane raycasting
    layerUtils.ts      — layerToZ(), zToLayer()
  hooks/
    useKeyboardShortcuts.ts — global keyboard shortcuts
    useExport.ts       — PNG export, JSON save/load (localStorage + file download)
  components/
    sidebar/
      Sidebar.tsx      — icon rail with category buttons
      SidebarIcon.tsx   — reusable icon button with tooltip
    panel/
      AssetPanel.tsx   — collapsible 280px panel
      PanelHeader.tsx  — search bar + category title
      CategoryGrid.tsx — flower thumbnail grid
      FlowerCard.tsx   — draggable flower thumbnail card
    canvas/
      CanvasArea.tsx   — R3F Canvas wrapper (perspective camera) + floating overlays
      CanvasBridgeConnector.tsx — wires R3F camera to canvasBridge
      SceneLighting.tsx — 3-point lighting (key + fill + rim)
      SceneControls.tsx — OrbitControls (right-click orbit)
      Background.tsx   — radial gradient backdrop plane
      DropPlane.tsx    — invisible raycast target, click-to-deselect
      DragPreview.tsx  — semi-transparent 3D model clone during drag-over
      FlowerBillboard.tsx — 3D GLB model with selection wireframe, in-canvas drag
      BouquetGroup.tsx — maps flower state to FlowerBillboard instances
    drag/
      DragManager.tsx  — global pointer event listeners for drag lifecycle
      DragGhost.tsx    — DOM overlay following cursor during drag
    toolbar/
      Toolbar.tsx      — undo/redo/save/load/export buttons
      LayerControls.tsx — layer up/down/front/back buttons
      PropertiesPanel.tsx — tilt/spin/scale sliders + delete button
scripts/
  generate-flower-models.mjs — procedural GLB generation using @gltf-transform/core
public/
  flowers/{roses,tulips,lilies,greenery,fillers}/
    {id}.glb           — low-poly vertex-colored 3D models
    {id}.png           — 512x512 flower textures (legacy, used as fallback)
    {id}-thumb.png     — 128x128 thumbnails (used in side panel)
```

## Key Types

```typescript
// FlowerAsset — catalog entry (static)
{ id, name, category, thumbnailUrl, textureUrl, modelUrl, naturalScale: [w, h] }

// FlowerInstance — placed flower (mutable state)
{ instanceId, assetId, position: [x, y, z], rotation: [x, y, z], scale, layerIndex }
```

## Flower Assets
16 procedurally generated low-poly vertex-colored GLB models across 5 categories. Generated via `scripts/generate-flower-models.mjs` using `@gltf-transform/core`. Each also has PNG texture and thumbnail variants for the side panel.

## Known Patterns & Gotchas
- Always `e.preventDefault()` on pointer events that start drags to prevent native browser drag
- Always `e.stopPropagation()` on flower click/pointerdown events to prevent deselect/orbit
- Use `useBouquetStore.getState()` (not hooks) inside event handlers and useFrame for non-reactive reads
- FlowerBillboard wraps its content in `<Suspense>` because `useGLTF` suspends during loading
- History is pushed manually — `updateFlower` (used during continuous drag) does NOT auto-push; call `pushHistory()` on pointer up
- The `sorted` memo in BouquetGroup sorts by layerIndex for correct render ordering
- Tailwind v4 uses `@import "tailwindcss"` in CSS (no tailwind.config.js)
- `preloadAllModels()` is called at module level in App.tsx to start loading all GLB models eagerly
- Old saved arrangements with single-number rotation are automatically migrated to `[0, 0, value]` triples

