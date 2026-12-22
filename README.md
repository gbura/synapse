<div align="center">

# SYNAPSE

### Explore knowledge as a universe.

**An experimental, interactive 3D knowledge universe built with Nuxt, Vue, TypeScript, and Three.js.**

_From a procedural neural landscape to a navigable graph of connected ideas._

![Status](https://img.shields.io/badge/status-active%20development-42e8d5?style=flat-square)
![Version](https://img.shields.io/badge/version-v0.8.1-1d2939?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)

</div>

---

## The idea

What if exploring knowledge felt less like navigating a list of search results and more like traveling through a universe?

**SYNAPSE** is a personal exploration of that question. Its long-term vision is to represent topics as spatial nodes, relationships as connections, and related fields as constellations of ideas. Instead of treating knowledge as isolated pages, SYNAPSE aims to make its structure visible, interactive, and discoverable.

The project has evolved from a procedural 3D environment into a working **spatial knowledge graph**, combining a force-directed layout, category-based clusters, custom GPU shaders, and animated connections within a neural-inspired universe.

The current graph uses predefined knowledge data. Search runs locally. External knowledge integration is planned.

[Product vision](./docs/PRODUCT_VISION.md) explains who SYNAPSE could help, why visitors might return and what we plan to build.

## Current preview

<img src="./public/preview/synapse-preview.png" alt="SYNAPSE v0.6 — Interactive Knowledge Graph" width="100%">

## What works today — v0.8.1

Choose **Discover** to follow a short path through connected topics. **Next** opens the next stop. **Exit path** and **Finish** leave the current topic open. Selecting a topic outside the path ends guidance.

Each topic includes a plain-language definition with an underlined key phrase, a concrete example and a **Quick check** question. Try answering before expanding it. Each related topic includes a short explanation of the connection.

Choose **Save topic** in the panel. Use **Saved** beside **Search** to return after reopening the site in the same browser. Use **Back to** in the panel to retrace a step or **Overview** to return to the whole graph. Press **Saved** in the panel to remove a bookmark. Clearing site data removes your bookmarks.

Choose **Search** or press **/** to browse topics. Type part of a name and optionally filter by category. Use ↑ and ↓ to highlight a result and Enter to travel to it, or tap a result. Escape dismisses search while preserving the current topic. Backspace outside search returns to the previous topic.

### Interaction

Open **Navigation** in the lower-left corner for mouse and keyboard shortcuts or touch gestures.

Hover to reveal a topic name and highlight its edges. Click a node to keep its rotating ring and pulsing glow visible. Its direct neighbors and connecting edges brighten while the rest of the graph fades. Hover remains available throughout. Click empty space to return to the view saved before the first selection. Press Escape to clear selection and glide back to the initial camera view, even after manual zoom or pan. Repeated presses leave the return uninterrupted.

The selected name stays visible while its node is on screen. Up to five neighboring topics appear when space permits. Zoom out to fade neighboring names while keeping the selection readable.

Selecting a topic opens a panel with its category, description, related topics and a Wikipedia link when available. Choose a related topic to fly to it. Each relationship reads from the current topic to the linked one. Use the panel back button or Backspace to retrace your path. Close the panel to return to the saved overview.

### Universe foundation

- **Camera focus** keeps a moving topic centered after arrival. Orbit or zoom to adjust the view. Pan to detach, then click the topic again to refocus. Drag or zoom during a flight to interrupt it.
- **Topic history** lets you press Backspace to revisit the previous topic at its current position with the saved viewing angle and distance. From the first topic, Backspace returns to the overview.
- **Real-time 3D scene** with a perspective camera, WebGL renderer, and orbit-based navigation.
- **Procedural spiral galaxy** containing approximately 15,000 particles, rendered using `THREE.Points` and `BufferGeometry`, with radial brightness attenuation.
- **Organic neural structures** with curved branches generated using `THREE.CatmullRomCurve3` and rendered as line segments.
- **Animation loop** using the modern `THREE.Timer` API.
- **Responsive canvas** with resize handling and lifecycle-aware resource cleanup.

### Knowledge graph

- **Typed knowledge data model** representing topics, categories, importance, relationships, and connection weights.
- **Force-directed layout** combining repulsion, attraction, centering, and category-based forces.
- **Category clustering** with distinct intra-category and inter-category spring lengths.
- **Importance-based node scaling** and category-specific colors.
- **Dynamic graph geometry** that follows the evolving layout simulation.

### Rendering and visual effects

- **Instanced node rendering** using `THREE.InstancedMesh` and custom GLSL shaders.
- **GPU billboarding** with camera-facing nodes, luminous cores, and procedural glow.
- **Weighted gradient edges** interpolating colors between connected topics and varying opacity according to relationship strength.
- **GPU-driven energy flow** with animated light pulses, per-edge phase offsets, and time-based shader uniforms.
- **HDR emission and post-processing** using `EffectComposer`, `RenderPass`, `UnrealBloomPass`, and `OutputPass`.
- **Centralized visual configuration** for scene appearance, colors, particles, glow, bloom, and animation parameters.

The current version is a **working visual knowledge graph prototype** with local topic search. Energy pulses are a visual representation of connections, not a simulation of actual information transfer.

## Technology stack

| Layer              | Technology          | Role                                                   |
| ------------------ | ------------------- | ------------------------------------------------------ |
| Application        | **Nuxt 4**          | Application structure and development environment      |
| UI                 | **Vue 3.5+**        | Component lifecycle and interface integration          |
| Language           | **TypeScript**      | Typed application, graph, and rendering code           |
| 3D rendering       | **Three.js**        | Scene, geometry, materials, camera, and animation      |
| Shaders            | **GLSL**            | Custom node rendering, edge gradients, and energy flow |
| Post-processing    | **Three.js addons** | HDR bloom and final output processing                  |
| Styling            | **Tailwind CSS 4**  | UI styling                                             |
| Animation          | **GSAP**            | Camera travel easing                                   |
| Package management | **pnpm**            | Dependency management                                  |

## Architecture

SYNAPSE separates the application interface from the 3D engine, graph layout, rendering systems, shaders, and visual configuration.

```text
synapse/
├── app/
│   ├── components/
│   │   └── universe/
│   │       ├── NavigationGuide.vue
│   │       ├── DiscoveryMenu.vue
│   │       ├── TopicSearch.vue
│   │       ├── TopicPanel.vue
│   │       └── UniverseCanvas.client.vue
│   ├── pages/
│   │   └── index.vue
│   └── assets/
├── docs/
│   ├── PRODUCT_DISCOVERY.md
│   └── PRODUCT_VISION.md
│
├── engine/
│   ├── config/
│   │   └── visual.ts
│   ├── core/
│   │   └── UniverseEngine.ts
│   ├── layouts/
│   │   └── ForceDirectedLayout.ts
│   ├── shaders/
│   │   ├── hoverRing/
│   │   ├── knowledgeNode/
│   │   │   ├── vertex.ts
│   │   │   └── fragment.ts
│   │   └── knowledgeEdge/
│   │       ├── vertex.ts
│   │       └── fragment.ts
│   └── systems/
│       ├── navigation/CameraNavigation.ts
│       ├── interaction/
│       ├── HoverRingRenderer.ts
│       ├── NodeLabelRenderer.ts
│       ├── ParticleSystem.ts
│       ├── NeuralStructureSystem.ts
│       └── KnowledgeGraphSystem.ts
├── types/
│   └── knowledge.ts
├── public/
│   └── preview/
│       └── synapse-preview.png
├── nuxt.config.ts
└── package.json
```

### Core responsibilities

| Module                      | Responsibility                                                               |
| --------------------------- | ---------------------------------------------------------------------------- |
| `UniverseCanvas.client.vue` | Browser-side integration, canvas lifecycle, and resize observation           |
| `UniverseEngine`            | Scene orchestration, camera, controls, timing, post-processing, and teardown |
| `ParticleSystem`            | Procedural galaxy generation and animation                                   |
| `NeuralStructureSystem`     | Organic branching structures and decorative neural environment               |
| `interaction/`              | Pointer picking, drag detection and persistent selection                     |
| `NodeLabelRenderer`         | Projected HTML names, distance fading and collision handling                 |
| `HoverRingRenderer`         | Instanced hover and selection rings                                          |
| `KnowledgeGraphSystem`      | Instanced nodes, dynamic edges, shader uniforms, and graph rendering         |
| `ForceDirectedLayout`       | Spatial layout simulation and category clustering                            |
| `knowledgeNode` shaders     | GPU billboarding, node cores, glow, and emission                             |
| `knowledgeEdge` shaders     | Color gradients, weighted opacity, and animated energy pulses                |
| `VISUAL_CONFIG`             | Centralized default visual parameters                                        |

### Rendering pipeline

```mermaid
flowchart TD
    A[UniverseCanvas.client.vue] --> B[UniverseEngine]
    B --> C[ParticleSystem]
    B --> D[NeuralStructureSystem]
    B --> E[KnowledgeGraphSystem]
    E --> F[ForceDirectedLayout]
    E --> G[Node and edge shaders]
    C --> H[Three.js Scene]
    D --> H
    E --> H
    H --> I[RenderPass]
    I --> J[UnrealBloomPass]
    J --> K[OutputPass]
    K --> L[Canvas]
```

### Rendering decisions

**Buffer-based rendering.** Particle positions, neural line segments, and graph edges are stored in buffer geometry rather than represented by thousands of independent scene objects.

**Instanced rendering.** Knowledge nodes share geometry and material while maintaining individual positions, scales, and colors.

**GPU-driven visual effects.** Custom shaders calculate billboard orientation, glow, gradients, and energy pulses without creating separate scene objects for each effect.

**Static and dynamic attributes.** Edge positions are updated as the layout evolves, while colors, weights, progress values, and phase offsets are initialized once for the current graph.

**Separation of layout and rendering.** The force-directed simulation determines spatial positions independently of the visual representation of nodes and edges.

**Centralized visual configuration.** Visual defaults are kept separate from rendering logic, making experimentation and future customization easier.

**Explicit cleanup.** Rendering systems dispose of their GPU-related resources, and the engine releases controls, post-processing resources, and renderer resources during teardown.

**Client-only canvas.** The WebGL environment is initialized in a Nuxt client component, respecting the boundary between server rendering and browser APIs.

These choices establish a foundation for scaling the scene. Large-graph benchmarks and detailed performance profiling remain future work.

## Roadmap

| Milestone  | Focus                                                                       | Status      |
| ---------- | --------------------------------------------------------------------------- | ----------- |
| **v0.1**   | Three.js engine, camera, controls, lifecycle                                | Complete    |
| **v0.2**   | Procedural particle universe                                                | Complete    |
| **v0.3**   | Organic neural structures                                                   | Complete    |
| **v0.4**   | Knowledge graph, spatial layout, clustering, shaders, and visual polish     | Complete    |
| **v0.5**   | Interaction system and knowledge exploration                                | Complete    |
| **v0.6**   | Cinematic camera travel, focus and return                                   | Complete    |
| **Future** | Larger graphs, richer exploration, accessibility, and performance profiling | Exploration |

### v0.4 — Knowledge Graph

- [x] v0.4.1 — Knowledge Data Model
- [x] v0.4.2 — Graph Renderer
- [x] v0.4.3 — Engine Integration
- [x] v0.4.4 — Force Directed Layout
- [x] v0.4.5 — Category Clusters
- [x] v0.4.6 — Visual Polish
    - [x] Node Shader & Glow
    - [x] Bloom & Post-processing
    - [x] Edge Styling
    - [x] Energy Flow
    - [x] Visual Tuning

### v0.5 — Interaction System

- [x] v0.5.1 — Node Picking
- [x] v0.5.2 — Hover Effects
- [x] v0.5.3 — Persistent Selection & Shader Animation
- [x] v0.5.4 — Connected Nodes Highlighting
- [x] v0.5.5 — Floating Node Labels

### v0.6 — Camera Navigation

- [x] v0.6.0 — Cinematic Camera Travel
- [x] v0.6.1 — Camera Focus & Return

### v0.7 — Topic Information & Navigation

- [x] v0.7.0 — Knowledge Information Panel
- [x] v0.7.1 — Related Topics Navigation

### v0.8 — Search & Global Navigation

- [x] v0.8.0 — Search local topics by name and category, then navigate to a result.

- [x] v0.8.1 — Saved Topics

See [product priorities](./docs/PRODUCT_DISCOVERY.md) for the next steps. External knowledge integration remains planned for v0.9.

### Long-term direction

The goal is to evolve into an exploratory interface where users can:

1. Discover subjects through spatial navigation.
2. Follow meaningful connections between ideas.
3. Understand how disciplines overlap through clusters and relationships.
4. Open contextual information about selected topics.
5. Explore knowledge drawn from real-world sources, potentially including Wikidata, Wikipedia, and OpenAlex.

These are product goals, not claims about the current implementation.

## Getting started

### Prerequisites

- A recent Node.js version compatible with the project's Nuxt release
- **pnpm**
- A browser with WebGL support

### Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Nuxt in your terminal (typically `http://localhost:3000`).

For a production build:

```bash
pnpm build
pnpm preview
```

## Project philosophy

**Build the foundation, understand the trade-offs, then scale.**

The project is developed incrementally: each milestone introduces a small set of concepts, validates them in a working scene, and prepares the architecture for the next layer. Visual experimentation is part of the process, but the longer-term objective is a meaningful, usable knowledge exploration experience.

## Status

SYNAPSE is an **independent project in active development**.

**Current milestone:** v0.8.1 — Saved Topics.

**Next priority:** Define shared interface styles for navigation, search and topic panels.

APIs, visual language, and architecture may evolve as new milestones are implemented.

---

<div align="center">

**SYNAPSE — connecting ideas in three dimensions.**

</div>
