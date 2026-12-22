# AGENTS.md — SYNAPSE

## 1. Project overview

**SYNAPSE — Explore knowledge as a universe.**

SYNAPSE is an experimental, interactive 3D knowledge exploration platform built with Nuxt, Vue, TypeScript, and Three.js.

The application represents knowledge as a navigable universe of interconnected concepts.

- Nodes represent knowledge entities, subjects, and concepts.
- Edges represent meaningful relationships between entities.
- Clusters represent related knowledge domains.
- Spatial proximity communicates conceptual relationships.
- Camera movement enables exploration and navigation.
- Procedural visual effects create an immersive environment.

The long-term goal is to create a spatial alternative to traditional knowledge exploration interfaces such as Wikipedia, enhanced with graph navigation, cinematic transitions, contextual information, and real-world knowledge sources.

The project is also a personal engineering and portfolio project focused on advanced frontend development, computer graphics, graph visualization, and eventually Python-based data processing.

## 2. Product vision

The target experience should combine:

- Interactive 3D knowledge graphs.
- Procedural galaxies and neural structures.
- Cinematic camera navigation.
- Real-time GPU-generated visual effects.
- Holographic interface elements.
- Meaningful relationships between concepts.
- Contextual information panels.
- Search-driven spatial navigation.
- Exploration through connected topics.
- Real-world knowledge datasets.

Visual inspiration includes neural networks, cosmic structures, scientific visualization, and futuristic holographic interfaces.

The visual experience is a primary product requirement.

Knowledge exploration must remain understandable and usable as the visual complexity increases.

The project does not currently require a large ontology or a dedicated semantic database.

---

## 3. Technology stack

### Core technologies

| Technology   | Version / baseline      | Purpose                      |
| ------------ | ----------------------- | ---------------------------- |
| Nuxt         | 4.6.x                   | Application framework        |
| Vue          | 3.5.x                   | UI and component lifecycle   |
| TypeScript   | 7.x                     | Application and engine logic |
| Three.js     | r187                    | WebGL rendering              |
| @types/three | 0.187.x                 | Three.js type definitions    |
| Tailwind CSS | 4.x                     | Interface styling            |
| GSAP         | 3.15.x                  | Camera travel easing         |
| pnpm         | Current project version | Package management           |
| Prettier     | 3.x                     | Code formatting              |

The installed versions in `package.json` and `pnpm-lock.yaml` are the source of truth.

### Three.js features

- WebGLRenderer
- PerspectiveCamera
- OrbitControls
- THREE.Timer
- BufferGeometry
- BufferAttribute
- InstancedBufferAttribute
- InstancedMesh
- ShaderMaterial
- Points
- LineSegments
- CatmullRomCurve3
- Raycaster
- EffectComposer
- RenderPass
- UnrealBloomPass
- OutputPass
- Custom GLSL vertex and fragment shaders

### Future backend technologies

The backend has not been implemented yet.

Potential technologies include:

- Python
- FastAPI
- PostgreSQL
- Graph databases
- RDF and SPARQL
- Wikidata APIs
- Wikipedia APIs
- OpenAlex APIs

Backend architecture remains open for evaluation.

Do not introduce a backend, database, or external API integration without an explicit development task.

---

## 4. Development environment

The project is primarily developed on Windows using Git Bash.

Package manager:

```bash
pnpm
```

Install dependencies:

```bash
pnpm install
```

Start development server:

```bash
pnpm dev
```

Production build:

```bash
pnpm build
```

Preview production build:

```bash
pnpm preview
```

Generate static output:

```bash
pnpm generate
```

Format modified files using the existing Prettier configuration.

Do not introduce npm or yarn lockfiles.

### TypeScript compatibility

The project previously encountered compatibility issues between TypeScript 7 and vue-tsc.

The error involved:

```text
ERR_PACKAGE_PATH_NOT_EXPORTED
Package subpath './lib/tsc' is not defined by "exports"
```

The direct vue-tsc dependency was removed.

Do not automatically downgrade TypeScript or reinstall vue-tsc.

Check the current dependency tree and compatibility before modifying the type-checking setup.

Do not assume `pnpm exec nuxt typecheck` is currently operational.

A successful production build does not guarantee complete TypeScript type correctness.

---

## 5. Project architecture

The project separates Vue application logic from the Three.js rendering engine.

The rendering engine is implemented using framework-independent TypeScript classes.

### Main directory structure

```text
synapse/
├── app/
│   ├── assets/
│   │   └── icons/
│   │       └── synapse-logo.svg
│   ├── components/
│   │   └── universe/
│   │       ├── NavigationGuide.vue
│   │       ├── DiscoveryMenu.vue
│   │       ├── TopicSearch.vue
│   │       ├── TopicPanel.vue
│   │       └── UniverseCanvas.client.vue
│   ├── pages/
│   │   └── index.vue
│   └── app.vue
│
├── data/
│   ├── discoveryPaths.ts
│   └── knowledgeGraph.ts
│
├── docs/
│   ├── PRODUCT_DISCOVERY.md
│   └── PRODUCT_VISION.md
│
├── engine/
│   ├── config/
│   │   └── visual.ts
│   │
│   ├── core/
│   │   └── UniverseEngine.ts
│   │
│   ├── layouts/
│   │   └── ForceDirectedLayout.ts
│   │
│   ├── shaders/
│   │   ├── knowledgeNode/
│   │   │   ├── vertex.ts
│   │   │   └── fragment.ts
│   │   ├── knowledgeEdge/
│   │   │   ├── vertex.ts
│   │   │   └── fragment.ts
│   │   └── hoverRing/
│   │       ├── vertex.ts
│   │       └── fragment.ts
│   │
│   └── systems/
│       ├── ParticleSystem.ts
│       ├── NeuralStructureSystem.ts
│       ├── KnowledgeGraphSystem.ts
│       ├── HoverRingRenderer.ts
│       ├── NodeLabelRenderer.ts
│       ├── navigation/
│       │   └── CameraNavigation.ts
│       └── interaction/
│           ├── NodePicking.ts
│           ├── NodeSelectionSystem.ts
│           └── NodeInteraction.ts
│
├── types/
│   └── knowledge.ts
│
├── public/
│   └── preview/
│       └── synapse-preview.png
│
├── AGENTS.md
├── README.md
├── nuxt.config.ts
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

This structure describes the main relevant files.

Always inspect the actual repository before implementing changes.

---

## 6. Application layer

### UniverseCanvas.client.vue

Responsible for the integration between Vue and Three.js.

Responsibilities:

- Provide the canvas container.
- Initialize UniverseEngine after mounting.
- Start the rendering loop.
- Observe container dimensions.
- Forward resize events.
- Dispose of engine resources before unmounting.

Uses:

```typescript
useTemplateRef<HTMLElement | null>('containerRef');
```

Lifecycle:

```typescript
onMounted();
onBeforeUnmount();
```

Resize handling:

```typescript
ResizeObserver;
```

The component uses the `.client.vue` suffix because the rendering engine depends on browser APIs and WebGL.

Keep WebGL initialization client-side.

Previous SSR hydration mismatches were resolved by using the client-only component architecture.

Do not move Three.js initialization into server-side rendering.

### Vue conventions

- Use Composition API.
- Use `<script setup lang="ts">`.
- Prefer `useTemplateRef()` for template references.
- Use scoped styles where appropriate.
- Keep Vue components focused on interface responsibilities.
- Keep rendering calculations outside Vue components.
- Avoid wrapping Three.js objects in deep Vue reactivity.
- Do not synchronize per-frame rendering state through Vue reactive state.

Vue should eventually receive meaningful application events such as selection changes, navigation changes, and topic information.

---

## 7. Rendering engine

### UniverseEngine.ts

Central orchestration class for the Three.js environment.

Responsibilities:

- Scene initialization.
- Camera initialization.
- WebGL renderer initialization.
- OrbitControls configuration.
- Post-processing pipeline.
- Rendering system initialization.
- Animation loop.
- Interaction system coordination.
- Resize handling.
- Resource cleanup.

UniverseEngine owns and coordinates rendering systems.

Individual visual effects and complex interaction logic should remain in their respective systems.

Avoid turning UniverseEngine into a large monolithic class.

### Camera configuration

Current baseline:

```typescript
new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);
```

Initial position:

```typescript
camera.position.set(0, 45, 110);
```

Initial target:

```typescript
camera.lookAt(0, 0, 0);
```

### OrbitControls

Current baseline:

```typescript
controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.minDistance = 5;
controls.maxDistance = 250;
```

OrbitControls must continue supporting free exploration.

CameraNavigation updates the orbit target and camera position before OrbitControls.update().

### Animation loop

The project uses:

```typescript
private timer = new THREE.Timer();
```

Use:

```typescript
this.timer.update();

const delta = this.timer.getDelta();
```

Do not introduce THREE.Clock.

Animations and simulations should generally be frame-rate independent.

Use delta time for:

- Rotation.
- Interpolation.
- Simulation.
- Procedural animation.
- Interaction transitions.

Current rendering responsibilities include:

1. Update timer.
2. Update particle system.
3. Update neural structure system.
4. Update knowledge graph.
5. Advance camera travel and update camera controls.
6. Update node picking.
7. Forward hover and selection state.
8. Project contextual HTML labels using the current camera and node world matrices.
9. Render through EffectComposer.

The exact order should be preserved unless a change is justified.

The current implementation forwards interaction state after the graph update, which may introduce a single-frame visual delay.

Avoid introducing additional animation loops.

Use the existing rendering loop whenever possible.

---

## 8. Rendering and post-processing

### Renderer

Current rendering configuration includes:

```typescript
antialias: true;
alpha: false;
```

Color management:

```typescript
THREE.SRGBColorSpace;
THREE.ACESFilmicToneMapping;
```

Pixel ratio is capped using visual configuration.

Current maximum:

```typescript
maxPixelRatio: 2;
```

### Post-processing pipeline

The rendering pipeline uses:

```text
Scene
  ↓
RenderPass
  ↓
UnrealBloomPass
  ↓
OutputPass
  ↓
Canvas
```

Rendering is performed through:

```typescript
this.composer.render(delta);
```

Avoid rendering the scene a second time directly through WebGLRenderer.

### Bloom

Current baseline:

```typescript
bloom: {
    strength: 0.45,
    radius: 0.3,
    threshold: 1.0,
}
```

Bloom is part of the visual identity.

Preserve node readability and avoid excessive overexposure.

Maintain a consistent linear color workflow and verify shader output conversions when modifying post-processing.

Avoid applying unintended duplicate tone mapping or color-space conversions.

---

## 9. Visual configuration

### engine/config/visual.ts

Central source of visual parameters.

Main configuration object:

```typescript
export const VISUAL_CONFIG = {
    scene: {},
    bloom: {},
    particles: {},
    knowledge: {},
    interaction: {},
    neural: {},
    categories: {},
} as const;
```

Keep configurable visual values in this file.

Examples:

- Colors.
- Particle count.
- Geometry sizes.
- Rotation speeds.
- Animation speeds.
- Emission intensity.
- Glow intensity.
- Bloom parameters.
- Interaction thresholds.
- Ring parameters.
- Category colors.

Avoid scattering adjustable visual constants throughout rendering classes.

Mathematical constants and implementation-specific calculations may remain inside shaders and algorithms.

### Current category colors

| Category    | Color   |
| ----------- | ------- |
| mathematics | #38bdf8 |
| physics     | #a78bfa |
| biology     | #34d399 |
| technology  | #fbbf24 |
| philosophy  | #f472b6 |

Background:

```text
#020308
```

The visual palette is primarily dark, cyan, teal, blue, violet, green, amber, and pink.

Preserve the established visual language when adding new features.

---

## 10. ParticleSystem

File:

```text
engine/systems/ParticleSystem.ts
```

Responsible for the procedural galaxy background.

Implemented features:

- Approximately 15,000 particles.
- Spiral galaxy distribution.
- Procedural position generation.
- Distance-based color interpolation.
- Controlled randomness.
- Additive blending.
- Continuous rotation.
- Buffer-based rendering.

Rendering primitives:

```typescript
THREE.Points;
THREE.BufferGeometry;
THREE.BufferAttribute;
THREE.PointsMaterial;
```

The particle galaxy is a visual background layer.

Particles do not currently represent knowledge entities.

Preserve the separation between decorative particles and semantic knowledge nodes.

Future improvements may include:

- GPU-driven particle animation.
- Multiple depth layers.
- Improved particle shaders.
- Camera-dependent parallax.
- Subtle procedural motion.
- Background depth enhancement.
- Performance-based density adaptation.

---

## 11. NeuralStructureSystem

File:

```text
engine/systems/NeuralStructureSystem.ts
```

Responsible for procedurally generated organic neural structures.

Implemented features:

- Randomly distributed neural clusters.
- Branching structures.
- Secondary branches.
- Curved connections.
- Node endpoints.
- Shared geometry.
- Additive blending.
- Slow rotation.

Uses:

```typescript
THREE.CatmullRomCurve3;
THREE.LineSegments;
THREE.Points;
THREE.BufferGeometry;
```

Neural structures provide visual depth and organic complexity.

They currently represent a decorative environment.

They must remain visually distinguishable from actual knowledge graph relationships.

Future improvements may include:

- Procedural growth.
- Animated energy propagation.
- More advanced branching.
- Shader-based depth fading.
- Reduced visual competition with semantic nodes.
- Adaptive background visibility during selection.

---

## 12. Knowledge graph data model

### Types

File:

```text
types/knowledge.ts
```

Core types include:

```typescript
KnowledgeCategory;
KnowledgeNode;
KnowledgeEdge;
KnowledgeGraph;
```

Current knowledge categories include:

```typescript
'mathematics';
'physics';
'biology';
'technology';
'philosophy';
```

Knowledge nodes contain at least:

- A label and description. Wikipedia URLs are optional.
- Unique string identifier.
- Category.
- Importance.

Knowledge edges contain at least:

- Source node identifier.
- Target node identifier.
- Relationship weight.

Inspect the existing types before adding or changing properties.

### Current data source

```text
data/knowledgeGraph.ts
```

The application currently uses local knowledge graph data.

No external knowledge API is required for the existing rendering pipeline.

### Data architecture principles

- Use stable string identifiers.
- Keep entity data independent from Three.js objects.
- Keep relational data separate from rendering state.
- Keep graph layout positions inside the layout system.
- Validate source and target references.
- Avoid coupling domain models to GPU buffers.
- Preserve the ability to replace local data with external data providers.

Future knowledge entities may include:

- External resource identifiers.
- Wikidata identifiers.
- Aliases.
- Images.
- Source references.
- Relationship types.
- Metadata.
- Language information.

Do not assume these properties already exist.

---

## 13. ForceDirectedLayout

File:

```text
engine/layouts/ForceDirectedLayout.ts
```

Responsible for calculating spatial positions of knowledge nodes.

The layout is intended to produce a meaningful 3D distribution based on graph structure and categories.

Current public responsibilities include:

```typescript
getPosition(nodeId);
update(delta);
dispose();
```

The layout is independent from rendering materials and shader logic.

Its responsibilities include spatial simulation, node positioning, and category clustering.

Preserve existing layout behavior when implementing visual features.

Avoid modifying layout physics as a side effect of interaction or shader changes.

Future improvements may include:

- Collision avoidance.
- Simulation stabilization.
- Improved category separation.
- Deterministic initialization.
- Layout persistence.
- Spatial indexing.
- Web Worker simulation.
- Large graph optimization.
- Hierarchical clustering.
- Dynamic graph expansion.

Profile the current layout before replacing its algorithms.

---

## 14. KnowledgeGraphSystem

File:

```text
engine/systems/KnowledgeGraphSystem.ts
```

Responsible for rendering and visually updating the semantic knowledge graph.

### Main responsibilities

- Own ForceDirectedLayout.
- Render knowledge nodes.
- Render graph edges.
- Update instance matrices.
- Update dynamic edge positions.
- Handle hover visual state.
- Handle selection visual state.
- Coordinate holographic rings.
- Expose positions for picking.
- Manage shader uniforms.
- Dispose of rendering resources.

### Knowledge nodes

Nodes are rendered using:

```typescript
THREE.InstancedMesh;
THREE.PlaneGeometry;
THREE.ShaderMaterial;
```

Each node is represented by a camera-facing billboard.

Node appearance is generated procedurally in GLSL.

Avoid creating a separate mesh and material for every knowledge node.

### Node scaling

Base node scale depends on importance:

```typescript
const baseScale =
    VISUAL_CONFIG.knowledge.nodes.minScale + node.importance * VISUAL_CONFIG.knowledge.nodes.importanceScale;
```

Current baseline:

```typescript
minScale: 0.6;
importanceScale: 1.4;
```

Hover scale multiplier:

```typescript
1.3;
```

Selection scale multiplier:

```typescript
1.45;
```

Use the strongest active scale multiplier.

```typescript
const size = baseScale * Math.max(hoverScale, selectionScale);
```

Avoid unintended multiplication of overlapping interaction effects.

### Instance matrices

Use a reusable temporary object:

```typescript
private dummy = new THREE.Object3D();
```

Update instance transforms through:

```typescript
this.dummy.position.copy(position);
this.dummy.scale.setScalar(size);
this.dummy.updateMatrix();

this.nodeMesh.setMatrixAt(index, this.dummy.matrix);
```

After modifications:

```typescript
this.nodeMesh.instanceMatrix.needsUpdate = true;
```

Dynamic instance matrices use:

```typescript
THREE.DynamicDrawUsage;
```

Frustum culling is currently disabled for dynamically updated node and ring meshes.

Do not enable it without implementing correct dynamic bounds.

### Node lookup

Use:

```typescript
Map<string, number>;
```

to map knowledge node identifiers to instance indexes.

Node ordering must remain consistent across:

- Graph data.
- Instance matrices.
- Instance colors.
- Hover attributes.
- Selection attributes.
- Ring attributes.
- Picking logic.

---

## 15. Knowledge edges

Graph edges are rendered using:

```typescript
THREE.LineSegments;
THREE.BufferGeometry;
THREE.ShaderMaterial;
```

All valid graph edges share a single geometry and material.

Each edge consists of two vertices.

Position buffer size:

```typescript
edgeCount * 6;
```

Each edge stores:

```text
source.x
source.y
source.z
target.x
target.y
target.z
```

### Implemented attributes

| Attribute  | Purpose                           |
| ---------- | --------------------------------- |
| position   | Dynamic endpoint positions        |
| color      | Source and target category colors |
| aWeight    | Relationship importance           |
| aProgress  | Position along the edge           |
| aPhase     | Individual animation phase        |
| aHover     | Pointer highlighting              |
| aConnected | Selected node incident edge       |

Edges support:

- Category color interpolation.
- Weight-based appearance.
- Animated energy flow.
- Individual animation phases.
- Hover-based highlighting.
- Dynamic endpoint positions.

Invalid edges are filtered before building GPU buffers.

Use the number of valid edges when allocating buffers.

### Edge hover behavior

Current edge interaction is derived from endpoint hover values:

```typescript
const hover = Math.max(sourceHover, targetHover);
```

Both endpoints receive the same aConnected value for edges incident to the selected node. The fragment shader scales the entire energy pulse and line together.

Keep hover and selection behavior independently controllable.

---

## 16. Shader architecture

Shaders are stored in dedicated TypeScript modules.

Example:

```typescript
export const knowledgeNodeVertexShader = /* glsl */ `
    // GLSL source
`;
```

Directory naming:

```text
engine/shaders/knowledgeNode/
engine/shaders/knowledgeEdge/
engine/shaders/hoverRing/
```

Every shader group contains:

```text
vertex.ts
fragment.ts
```

### GLSL naming conventions

| Prefix | Meaning          | Example |
| ------ | ---------------- | ------- |
| u      | Uniform          | uTime   |
| a      | Custom attribute | aHover  |
| v      | Varying          | vColor  |

Examples:

```glsl
uniform float uTime;

attribute float aSelected;

varying float vSelected;
```

### Vertex shader responsibilities

- Transform vertex positions.
- Calculate camera-facing billboard geometry.
- Apply instance transformations.
- Pass per-instance data to fragment shaders.

### Fragment shader responsibilities

- Generate procedural shapes.
- Calculate glow.
- Calculate emission.
- Calculate transparency.
- Generate rings and animated segments.
- Animate visual effects.
- Apply interaction-dependent appearance.

### Shader development rules

- Keep shader source outside rendering classes.
- Prefer configurable uniforms for visual parameters.
- Avoid rebuilding materials every frame.
- Update existing uniform values.
- Reuse GPU attributes where appropriate.
- Keep vertex and fragment varying declarations compatible.
- Verify every required uniform is provided by its material.
- Verify every custom attribute is attached to geometry.
- Avoid GLSL identifiers that conflict with Three.js built-in shader declarations.
- Preserve camera-facing billboard behavior.
- Consider anti-aliasing for procedural edges using derivatives such as `fwidth()`.

The project currently uses:

```typescript
transparent: true;
depthWrite: false;
blending: THREE.AdditiveBlending;
```

for relevant glowing elements.

Preserve intended transparency and additive blending behavior.

---

## 17. Interaction architecture

Interaction handling is separated into independent classes.

### NodePicking.ts

```text
engine/systems/interaction/NodePicking.ts
```

Responsible for detecting knowledge nodes under screen-space coordinates.

Uses:

```typescript
THREE.Raycaster;
THREE.Plane;
THREE.Vector2;
THREE.Vector3;
```

The project uses custom billboard-aware picking.

Standard mesh raycasting does not necessarily match the shader-generated camera-facing geometry.

Current picking algorithm:

1. Convert pointer coordinates to normalized device coordinates.
2. Update camera and graph world matrices.
3. Create a ray from the current camera.
4. Resolve the world position of each node.
5. Reject nodes outside the camera depth range.
6. Construct a camera-facing plane.
7. Intersect the ray with the plane.
8. Compare the intersection distance with the picking radius.
9. Return the nearest valid node.

Public methods include:

```typescript
getHoveredNode();
pickAt(clientX, clientY);
update();
dispose();
```

The current implementation checks nodes individually.

Its computational cost grows linearly with node count.

Future large datasets may require spatial indexing or GPU picking.

Do not replace the existing picking mechanism without preserving billboard accuracy.

### NodeSelectionSystem.ts

```text
engine/systems/interaction/NodeSelectionSystem.ts
```

Responsible for persistent logical selection.

Current state:

```typescript
private selectedNodeId: string | null = null;
```

Public API:

```typescript
getSelectedNodeId();
select(nodeId);
clear();
isSelected(nodeId);
hasSelection();
```

This class is independent of Three.js.

Selection must remain accessible to future systems such as:

- Camera navigation.
- Search.
- Information panels.
- Related topic navigation.
- Navigation history.

### NodeInteraction.ts

```text
engine/systems/interaction/NodeInteraction.ts
```

Responsible for user input interpretation.

Implemented behavior:

- Pointer down.
- Pointer movement.
- Pointer up.
- Pointer cancellation.
- Window blur.
- Escape key.
- Empty-space deselection.
- Click versus drag detection.
- Multi-pointer gesture cancellation.

Current drag threshold:

```typescript
const DRAG_THRESHOLD = 5;
```

The threshold is expressed in CSS pixels.

A valid click requires compatible press and release targets.

OrbitControls must continue working without accidental node selection.

All event listeners must be removed during disposal.

---

## 18. Hover and selection state

Hover and selection are independent interaction states.

```typescript
hoveredNodeId: string | null;
selectedNodeId: string | null;
```

Expected behavior:

| Action            | Hover             | Selection |
| ----------------- | ----------------- | --------- |
| Hover A           | A                 | null      |
| Click A           | A                 | A         |
| Leave A           | null              | A         |
| Hover B           | B                 | A         |
| Click B           | B                 | B         |
| Click empty space | null              | null      |
| Escape            | Unchanged         | null      |
| Camera drag       | Pointer dependent | Unchanged |

Selection must persist after pointer movement.

A selected node and a different hovered node must be able to display their respective visual effects simultaneously.

### GPU interaction state

Node interaction uses per-instance floating-point attributes:

```glsl
attribute float aHover;
attribute float aSelected;
```

Values range from:

```text
0.0 — inactive
1.0 — fully active
```

Intermediate values represent animated transitions.

Use:

```typescript
THREE.MathUtils.damp(current, target, speed, delta);
```

Avoid frame-rate-dependent transitions.

Snap sufficiently small differences to the target:

```typescript
if (Math.abs(next - target) < 0.0001) {
    next = target;
}
```

Only mark interaction buffers as requiring updates when their values change.

### Connected nodes and edges

KnowledgeGraphSystem builds a bidirectional adjacency index from valid edges in O(V + E) time and space. Selection changes visit only the previous and next adjacency lists. Rebuild the index if graph topology changes.

ConnectionTransition tracks changing indices and marks their buffer ranges for upload. Nodes use one aConnected value per instance and edges use two matching vertex values. The shared uFocus uniform fades unrelated elements without updating their attributes. All three channels use the same selection damping so a node can switch roles smoothly. Hover temporarily restores background visibility under the pointer. Tune linear brightness in VISUAL_CONFIG.interaction.focus.

---

## 19. HoverRingRenderer

File:

```text
engine/systems/HoverRingRenderer.ts
```

Responsible for holographic interaction rings.

Uses:

```typescript
THREE.InstancedMesh;
THREE.PlaneGeometry;
THREE.ShaderMaterial;
```

The ring renderer shares interaction attributes with the node renderer.

It has its own geometry and shader material.

Implemented visual elements include:

- Inner holographic ring.
- Outer holographic ring.
- Counter-rotating segments.
- HUD-style radial ticks.
- Expanding energy wave.
- Category-based colors.
- Smooth appearance transitions.

Ring geometry remains camera-facing.

Current baseline configuration:

```typescript
ring: {
    planeSize: 8.0,
    innerRadius: 0.55,
    outerRadius: 0.72,
    thickness: 0.012,
    rotationSpeed: 0.55,
    intensity: 1.2,
    tickCount: 48,
    pulseSpeed: 0.5,
    pulseIntensity: 0.25,
}
```

When no interaction is active, the ring mesh should remain hidden.

With persistent selection implemented, ring visibility must account for both hover and selection, including their transition periods.

```typescript
hasActiveRing;
```

Avoid creating additional meshes for each selected or hovered node.

---

## 20. Persistent selection effects

Implemented milestone:

```text
v0.5.3 — Persistent Selection & Shader Animation
```

The selection configuration is defined in `VISUAL_CONFIG.interaction.selection`.

```typescript
selection: {
    scale: 1.45,
    transitionSpeed: 6.0,

    emissionIntensity: 1.8,
    glowIntensity: 1.4,

    pulseSpeed: 2.0,
    pulseIntensity: 0.12,

    ring: {
        radius: 0.92,
        thickness: 0.008,
        rotationSpeed: 0.35,
        intensity: 1.2,
    },
}
```

Implemented effects:

- Independent `aSelected` attribute.
- Smooth selection interpolation.
- Persistent holographic ring.
- Additional rotating selection arcs.
- Increased node scale.
- Pulsating emission.
- Pulsating glow.
- Simultaneous hover and selection.

Example pulse calculation:

```glsl
float pulse =
    1.0 +
    sin(uTime * uPulseSpeed) *
    uPulseIntensity;
```

The additional selection ring should be generated inside the existing hover ring shader.

Avoid introducing an extra selection mesh or additional draw call for this effect.

The ring mesh shares both interaction attributes with the node mesh. Inactive instances are clipped in the vertex shader.

---

## 21. Performance principles

Performance is an important architectural consideration.

The project should eventually support substantially larger knowledge graphs.

### Existing decisions

- Instanced rendering for knowledge nodes.
- Instanced rendering for holographic rings.
- Shared geometry for graph edges.
- Buffer-based particle rendering.
- Shared materials.
- Reusable temporary Three.js objects.
- Typed arrays.
- GPU-based procedural visual effects.
- DynamicDrawUsage for frequently updated buffers.
- Pixel ratio limitation.
- Conditional interaction buffer updates.
- Hidden ring renderer when inactive.

### Development guidelines

- Avoid unnecessary allocations in animation loops.
- Avoid creating vectors and matrices repeatedly inside per-node updates.
- Avoid creating individual meshes for every graph entity.
- Avoid regenerating static geometry every frame.
- Avoid unnecessary material recompilation.
- Avoid Vue reactivity for individual GPU attributes.
- Avoid repeatedly constructing lookup maps inside animation loops.
- Reuse existing buffers where practical.
- Profile before introducing complex optimizations.
- Keep CPU and GPU responsibilities clearly separated.
- Consider the cost of transparent overdraw and bloom.
- Preserve batching where possible.

### Known potential bottlenecks

- Force-directed layout calculations.
- Linear node picking.
- Per-frame instance matrix updates.
- Per-frame edge position updates.
- Per-frame edge bounding sphere calculations.
- Updating all ring instance matrices while interaction is active.
- Transparent particle overdraw.
- Full-screen bloom.
- Future HTML label rendering.
- Large graph datasets.

Performance has not yet been comprehensively benchmarked.

Do not claim support for specific graph sizes or frame rates without measurements.

---

## 22. Resource management

Every rendering system that owns resources must provide cleanup through:

```typescript
dispose(): void
```

Resources requiring explicit cleanup may include:

- BufferGeometry.
- Materials.
- ShaderMaterial.
- Textures.
- InstancedMesh.
- OrbitControls.
- EffectComposer.
- Render passes.
- THREE.Timer.
- Event listeners.
- ResizeObserver.
- Animation frames.
- Future GSAP animations.

The engine must cancel its active requestAnimationFrame before disposing of rendering systems.

Remove owned scene objects when appropriate.

Remove the renderer DOM element during teardown.

Avoid memory leaks during:

- Route changes.
- Component unmounting.
- Development hot reload.
- Engine recreation.
- Dataset replacement.

Keep resource ownership explicit when attributes or materials are shared between systems.

---

## 23. Coding conventions

### Language

- TypeScript for application and engine code.
- GLSL for custom shaders.
- English identifiers.
- English code comments.
- English documentation inside the repository.
- Polish explanations when communicating with the project author.

### Naming

| Element            | Convention        | Example                   |
| ------------------ | ----------------- | ------------------------- |
| Classes            | PascalCase        | KnowledgeGraphSystem      |
| Class files        | PascalCase.ts     | NodeSelectionSystem.ts    |
| Vue components     | PascalCase.vue    | UniverseCanvas.client.vue |
| Variables          | camelCase         | selectedNodeId            |
| Methods            | camelCase         | updateNodes               |
| Boolean values     | is / has / should | hasActiveRing             |
| Constants          | UPPER_SNAKE_CASE  | DRAG_THRESHOLD            |
| Type names         | PascalCase        | KnowledgeNode             |
| Shader exports     | camelCase         | knowledgeNodeVertexShader |
| Shader directories | camelCase         | knowledgeNode             |
| Shader files       | lowercase         | vertex.ts                 |
| Config objects     | UPPER_SNAKE_CASE  | VISUAL_CONFIG             |

### Formatting

Follow the existing Prettier configuration.

Current conventions include:

- Four-space indentation.
- Single quotes.
- Semicolons.
- Trailing commas.
- Consistent multiline formatting.
- Explicit type-only imports.
- Early returns.
- Descriptive variable names.

Example:

```typescript
import * as THREE from 'three';
import type { KnowledgeNode } from '../../types/knowledge';

export class ExampleSystem {
    readonly group = new THREE.Group();

    private selectedNodeId: string | null = null;

    constructor(private nodes: readonly KnowledgeNode[]) {}

    update(delta: number): void {
        if (this.nodes.length === 0) {
            return;
        }

        this.group.rotation.y += delta * 0.01;
    }

    dispose(): void {
        this.group.clear();
    }
}
```

### Braces and logical spacing

- Always use braces for every `if`, `else if`, `else` and loop body, even for a single `return`, `continue` or `break`. Put the body on its own indented line.
- Keep related declarations together. In Vue, group `useTemplateRef()` calls together, then leave exactly one blank line before the group of related `ref()` and `shallowRef()` calls. Separate computed values, watchers and lifecycle hooks into their own logical groups.
- Within functions, separate distinct steps with exactly one blank line. Keep consecutive statements that perform the same step together.
- Leave exactly one blank line after a complete conditional or loop when another statement follows in the same scope. Keep attached branches together (`} else if (...) {`, `} else {` and `} while (...);`). Do not add a blank line before a closing brace.
- Check these rules manually after formatting with Prettier.

### TypeScript rules

- Prefer explicit and meaningful types.
- Avoid `any`.
- Prefer `import type` for type-only dependencies.
- Handle nullable values explicitly.
- Use non-null assertions only where invariants are established.
- Use `readonly` for references that should not be reassigned.
- Prefer private implementation details.
- Keep public APIs small.
- Do not disable TypeScript checks to hide errors.

### Imports

Engine code primarily uses relative imports.

Vue application code may use Nuxt aliases.

Example:

```typescript
import { UniverseEngine } from '~~/engine/core/UniverseEngine';
```

Preserve the current import conventions.

---

## 24. Architectural decisions

The following decisions should be preserved unless there is a clear technical reason to change them.

### Framework-independent rendering engine

Three.js logic belongs in TypeScript classes outside Vue components.

### Modular systems

Each system should have a focused responsibility.

Avoid combining rendering, picking, selection, layout, and navigation into one class.

### Custom graph rendering

The project uses a custom knowledge graph rendering implementation.

Do not replace the current engine with generic graph visualization libraries without an explicit architectural decision.

Examples include:

- 3d-force-graph
- react-force-graph
- Cytoscape
- D3-based graph rendering frameworks

External libraries may be evaluated for specific isolated functionality when justified.

### Custom GLSL shaders

Procedural visual effects are a core part of the project.

Preserve shader-based nodes, edges, and holographic interaction effects.

### Separation of visual and semantic data

The following are distinct layers:

1. Decorative particle universe.
2. Decorative neural structures.
3. Semantic knowledge graph.
4. Interaction feedback.
5. Future application interface.

Avoid introducing accidental semantic meaning into decorative background elements.

### Stable graph identifiers

Use node IDs for interaction state, navigation, and external data references.

Avoid treating instance indexes as permanent domain identifiers.

### Progressive development

Develop features incrementally.

Each milestone should introduce a coherent set of changes that can be independently tested.

Avoid premature architectural complexity.

---

## 25. Current development status

### Completed milestones

#### v0.1 — Universe Engine

- [x] Nuxt application setup.
- [x] Three.js integration.
- [x] Client-only canvas.
- [x] Perspective camera.
- [x] WebGL renderer.
- [x] OrbitControls.
- [x] Animation loop.
- [x] Responsive resizing.
- [x] Resource cleanup.

#### v0.2 — Particle Universe

- [x] Procedural particle generation.
- [x] Spiral galaxy distribution.
- [x] Particle color gradients.
- [x] BufferGeometry rendering.
- [x] Continuous rotation.

#### v0.3 — Organic Neural Structures

- [x] Procedural neural clusters.
- [x] Curved branches.
- [x] Secondary branches.
- [x] Shared geometry.
- [x] Neural endpoints.
- [x] Animated background structures.

#### v0.4 — Knowledge Graph

- [x] Typed knowledge graph data model.
- [x] Local graph dataset.
- [x] KnowledgeGraphSystem.
- [x] Force-directed spatial layout.
- [x] Category clustering.
- [x] Instanced node rendering.
- [x] Importance-based node scaling.
- [x] Custom node shaders.
- [x] Custom edge shaders.
- [x] Weighted relationships.
- [x] Animated energy flow.
- [x] Category colors.
- [x] Bloom post-processing.
- [x] Central visual configuration.

#### v0.5.1 — Node Picking

- [x] Custom billboard-aware picking.
- [x] Pointer coordinate conversion.
- [x] World-space node positions.
- [x] Dynamic picking radius.
- [x] Camera depth validation.
- [x] Nearest node detection.
- [x] Cursor feedback.

#### v0.5.2 — Hover Effects

- [x] Per-instance hover attributes.
- [x] Smooth hover interpolation.
- [x] Hover scale animation.
- [x] Hover emission enhancement.
- [x] Hover glow enhancement.
- [x] Connected edge hover highlighting.
- [x] Holographic hover ring.
- [x] Rotating ring segments.
- [x] HUD ticks.
- [x] Expanding energy wave.
- [x] Shared interaction buffers.

#### v0.5.3 — Persistent Selection & Shader Animation

Completed and user-tested:

- [x] NodeSelectionSystem.
- [x] NodeInteraction.
- [x] Direct coordinate-based picking.
- [x] Pointer down and pointer up handling.
- [x] Drag detection.
- [x] Persistent logical selection.
- [x] Empty-space deselection.
- [x] Escape deselection.
- [x] Interaction event cleanup.
- [x] Selection configuration.
- [x] KnowledgeGraphSystem selection setter.
- [x] Selection forwarding, damped aSelected, scale and breathing glow.
- [x] Persistent ring and rotating arcs with independent hover.
- [x] Chrome WebGL interaction check and production build.

#### v0.5.4 — Connected Nodes Highlighting

- [x] Highlight direct neighbors and incident edges while preserving independent hover.
- [x] Fade unrelated nodes and edges and restore them on deselection.
- [x] Verify all nine neighborhoods, both edge endpoints and clearing in headless Chrome.
- [x] Production build and standalone TypeScript check.

#### v0.5.5 — Floating Node Labels

- [x] Project selected, hovered and direct neighbor names onto the viewport.
- [x] Resolve label collisions by priority and fade distant neighbors.
- [x] Verify selection, hover, camera distance, narrow viewport and clearing in Chrome. Production build and standalone TypeScript check passed.

NodeLabelRenderer owns a fixed pool of HTML spans styled by UniverseCanvas.client.vue. The engine updates them after controls and picking. On selection changes, rank direct neighbors by importance using the existing adjacency index. Reserve priority for selection and hover, then place up to five neighbors. Reuse the last valid direction and suppress labels without a free slot. Labels ignore pointer input and are removed on disposal. Configure placement and fading in VISUAL_CONFIG.interaction.labels.

Large-graph GPU performance remains unmeasured. Nuxt typecheck requires a Vue checker missing from the current dependencies. Use standalone TypeScript checks for engine code until resolved.

#### v0.6.0 — Cinematic Camera Travel

- [x] Ease the orbit target toward the live node position and interpolate the orbit radius.
- [x] Support retargeting, manual interruption and deselection.
- [x] Verify click travel, retargeting, wheel interruption and Escape in headless Chrome. Production build and standalone engine TypeScript check passed.

NodeSelectionSystem emits each selection, including repeat clicks, and emits null on clear. CameraNavigation consumes residual damping before departure and uses GSAP parseEase with the engine delta to avoid another animation loop. VISUAL_CONFIG.navigation controls duration bounds, speed, arrival distance and easing. The viewing direction stays fixed. OrbitControls start events cancel travel without clearing selection. The follow mode added in v0.6.1 takes over on arrival.

#### v0.6.1 — Camera Focus & Return

- [x] Follow moving topics while preserving user orbit and zoom. Pan to detach.
- [x] Save the initial overview and restore previous topic views with Backspace.
- [x] Escape clears selection and smoothly restores the initial OrbitControls view. Ignore repeated Escape during that flight. Empty clicks return to the saved overview.
- [x] Verify tracking, zoom, history, overview restoration and cancellation in headless Chrome. Production build and standalone engine TypeScript check passed.

CameraNavigation stores the overview target and spherical orbit separately from topic history. Each history entry pairs a stable topic ID with its orbit so returning resolves the live node position. Interpolate azimuth along the shorter arc to avoid full rotations. NodeInteraction handles Backspace and Escape outside editable fields. NodeSelectionSystem forwards the navigation action to avoid recording a back step as a new visit. Repeated selections refocus without adding history.

---

#### v0.7.0 — Knowledge Information Panel

- [x] Display the selected topic, category, description, direct neighbors and optional Wikipedia link.
- [x] Animate panel changes with reduced-motion support and adapt placement to the viewport.
- [x] Clear selection and return to the overview from the close button.

UniverseEngine emits TopicDetails or null on selection changes. UniverseCanvas.client.vue stores the snapshot in a shallowRef and renders TopicPanel.

Production build and Chrome smoke test passed. The test selected topics through NodeSelectionSystem, checked Mathematics content and panel bounds at 390 × 844, and confirmed close and Escape clear selection. Manual checks remain for touch gestures, landscape layout and camera motion.

#### v0.7.1 — Related Topics Navigation

- [x] Navigate from related topic buttons using the existing selection and camera travel system.
- [x] Show relationship types from the selected topic’s perspective using edge direction.
- [x] Share the same history and goBack handler between the panel and Backspace.

KnowledgeGraphSystem passes the valid edge to each neighbor callback. UniverseEngine builds TopicDetails on selection changes, including the previous topic and direction of each relationship. TopicPanel emits select, back and close events.

Production build and Chrome smoke test passed for Mathematics to Linear Algebra to Neural Networks, camera follow, panel back, Backspace, close and Escape. Panel bounds checked at 390 x 844. Physical touch and landscape checks remain pending.

#### v0.8.0 — Search & Global Navigation

- [x] Search local topic labels with case-insensitive substring matching and prefix priority.
- [x] Filter suggestions by category and support pointer selection, /, arrows, Enter and Escape.
- [x] Route results through UniverseEngine.selectTopic for camera travel, history and panel updates.

TopicSearch.vue reads the local graph and emits a node ID to UniverseCanvas.client.vue. The native modal isolates keyboard events from graph shortcuts. Results are computed on query or category changes, outside the render loop.

Production build and isolated search checks passed. Chrome at 390 × 844 with throttled animation frames verified suggestions, category filtering, keyboard selection, Escape and Backspace. A second Chrome run with normal animation scheduling confirmed that the visible selected label settled near the viewport center and matched the panel after Neuroscience → Linear Algebra → Backspace. Ignore pooled labels with zero opacity when checking selection. Physical touch and landscape checks remain pending.

#### v0.8.1 — Saved Topics

UniverseCanvas.client.vue owns the saved ID set and persists it under synapse.savedTopics.v1 in localStorage. TopicPanel toggles bookmarks and warns on storage failure. TopicSearch combines Saved with text and category filters. Selection still uses UniverseEngine.selectTopic.

TopicPanel also displays a short definition with an underlined keyword, an example and a collapsible recall question. Keep the optional KnowledgeNode.lesson keyword verbatim in the description. Nodes without a lesson show the description alone. Chrome verified the Neural Networks panel at 390 × 844, 844 × 390 and 1440 × 900 and a collapsed answer after navigating to Artificial Intelligence.

Each KnowledgeEdge carries a required explanation. UniverseEngine passes it through TopicDetails. TopicPanel keeps the explanation independent of the direction label. Chrome at 390 × 844 verified Neural Networks → Linear Algebra and Backspace with both labels and no horizontal overflow.

The global Saved button opens TopicSearch with the saved filter enabled. TopicPanel keeps Back to and Overview sticky while scrolling. Chrome verified the header position at 390 × 844, 844 × 390 and 1440 × 900, plus back, overview and opening a bookmark from the global button.

DiscoveryMenu opens three curated paths from data/discoveryPaths.ts. Paths resolve local nodes and check each edge in either direction at module initialization. UniverseCanvas tracks the active path and clears it on overview or selection outside that path. TopicPanel derives the step from the current node ID. Keep node IDs unique within each path. Finish and Exit path retain the selected topic. Chrome verified all three routes at 390 × 844, 844 × 390 and 1440 × 900 respectively, plus Backspace and off-path navigation.

Production build passed. Chrome verified save, reload, opening Neuroscience from Saved, removal, reload, empty state and clearing filters. Physical touch and storage failure checks remain pending.

---

## 26. Development roadmap

Follow the [product priorities](./docs/PRODUCT_DISCOVERY.md) and preserve the 3D node design. Preserve free exploration alongside guided paths.

### v0.9.0 — External Knowledge Integration

Goals:

- Introduce a knowledge data provider layer.
- Evaluate real-world knowledge sources.
- Implement normalized entity models.
- Fetch related entities dynamically.
- Support incremental graph expansion.
- Introduce caching.
- Handle loading and error states.
- Preserve source attribution.
- Evaluate Python-based data processing.

Potential sources:

- Wikidata for structured entities and relationships.
- Wikipedia for summaries and references.
- OpenAlex for scientific knowledge relationships.

Avoid loading entire external datasets into the browser.

Prefer incremental and contextual graph expansion.

### v1.0.0 — Interactive Knowledge Universe

Target experience:

- Searchable real-world knowledge graph.
- Meaningful spatial exploration.
- Cinematic navigation.
- Interactive entity selection.
- Contextual information.
- Connected topic discovery.
- Polished visual identity.
- Responsive interface.
- Measured rendering performance.
- Reliable resource management.
- Production-ready deployment.

---

## 27. Future visual exploration

Potential improvements beyond the current milestones:

- GPU-driven particle simulation.
- Procedural cosmic dust.
- Volumetric-looking nebula effects.
- Subtle starfield parallax.
- Animated neural impulses.
- Curved semantic connections.
- Energy flowing between selected entities.
- Dynamic cluster boundaries.
- Category constellations.
- Adaptive level of detail.
- Semantic zoom.
- Smooth graph expansion animations.
- Cluster overview and detail modes.
- Camera travel trails.
- Spatial breadcrumbs.
- Depth-aware labels.
- Interaction-dependent background dimming.

These are exploratory ideas.

Do not implement them automatically as part of unrelated tasks.

---

## 28. Visual design principles

The visual identity should remain:

- Futuristic.
- Cinematic.
- Minimal.
- Scientific.
- Spatial.
- Atmospheric.
- Holographic.
- Immersive.

Maintain a dark cosmic environment with luminous knowledge entities.

The visual hierarchy should communicate:

1. Selected knowledge entity.
2. Hovered knowledge entity.
3. Directly connected entities.
4. Remaining knowledge graph.
5. Decorative neural structures.
6. Background particles.

Avoid:

- Excessive bloom.
- Unreadable labels.
- Excessive interface panels.
- Unnecessary visual noise.
- Abrupt camera transitions.
- Distracting animation.
- Overly dense connections.
- Decorative effects that obscure information.
- Large amounts of unrelated interface elements.

Animations should feel smooth and intentional.

Navigation and information readability remain essential.

Future UI work should consider keyboard accessibility, touch interaction, and reduced-motion preferences.

---

## 29. Testing and verification

After relevant changes, verify the following where possible.

### Application

- Development server starts correctly.
- Production build succeeds.
- No unexpected browser console errors.
- No Vue hydration warnings.
- No WebGL shader compilation errors.
- No missing shader attributes.
- No missing uniforms.

### Rendering

- Graph nodes remain visible.
- Category colors are preserved.
- Edges follow moving nodes.
- Particle and neural systems continue rendering.
- Bloom remains controlled.
- Camera resizing works correctly.
- No unexpected geometry disappearance.

### Interaction

- Hover activates and clears correctly.
- Selection persists after pointer movement.
- Hover and selection coexist.
- Selecting another node updates the selection.
- Clicking empty space clears selection.
- Escape clears selection.
- Camera dragging does not accidentally select nodes.
- Zoom remains functional.
- Touch gestures do not cause accidental selection.

### Lifecycle

- Engine initialization occurs once per mount.
- Animation frames are cancelled during disposal.
- Event listeners are removed.
- Rendering resources are released.
- Remounting does not duplicate rendering loops.
- Canvas elements are removed correctly.

### Performance

- Avoid significant frame-time regressions.
- Monitor draw calls when modifying rendering architecture.
- Monitor geometry and texture counts where relevant.
- Check for unnecessary allocations in hot paths.
- Verify behavior at multiple camera distances.

Report which checks were performed.

Clearly distinguish verified results from assumptions.

---

## 30. Git workflow

Use descriptive Conventional Commit messages.

Examples:

```text
feat(engine): initialize Three.js universe engine

feat(particles): implement procedural spiral galaxy

feat(graph): add force-directed knowledge graph layout

feat(shaders): implement procedural knowledge node glow

feat(interaction): add billboard-aware node picking

feat(interaction): implement holographic hover rings

feat(interaction): implement persistent node selection

feat(graph): highlight connected knowledge entities

refactor(engine): extract camera navigation system

perf(graph): optimize dynamic edge buffer updates

fix(interaction): prevent node selection during camera drag

docs: update project architecture and roadmap
```

Preferred commit types:

- feat
- fix
- refactor
- perf
- docs
- chore
- test
- style

Preferred scopes:

- engine
- graph
- particles
- neural
- interaction
- shaders
- camera
- navigation
- ui
- data
- config

Keep commits focused on coherent changes.

Do not commit unrelated modifications.

Do not automatically create commits, push changes, or create release tags unless explicitly requested.

---

## 31. Instructions for coding agents

Before implementing changes:

1. Inspect the relevant existing files.
2. Check the current repository state.
3. Understand the current milestone.
4. Identify existing reusable systems.
5. Preserve unrelated user changes.
6. Determine the smallest coherent implementation.

During implementation:

- Follow the existing architecture.
- Preserve established naming conventions.
- Reuse existing systems where practical.
- Keep changes focused.
- Avoid unnecessary dependencies.
- Avoid speculative abstractions.
- Avoid large unrelated refactors.
- Keep rendering logic modular.
- Preserve TypeScript safety.
- Keep visual parameters configurable.
- Consider CPU and GPU costs.
- Implement resource cleanup.
- Preserve existing functionality.
- Do not silently change the visual identity.
- Do not skip ahead to unrelated roadmap milestones.

After implementation:

- Review the diff.
- Run relevant available checks.
- Verify browser behavior when possible.
- Report modified files.
- Explain important technical decisions.
- Identify unverified behavior.
- Mention remaining limitations.
- Suggest the next logical development step.

The project author is an experienced frontend developer learning advanced Three.js, GLSL, computer graphics, graph algorithms, and Python.

When explaining complex changes:

- Explain the purpose of the implementation.
- Explain relevant mathematics.
- Explain CPU and GPU responsibilities.
- Explain important shader calculations.
- Explain performance implications.
- Explain architectural trade-offs.
- Use practical examples.
- Avoid unexplained abstractions.

Provide explanations in Polish unless requested otherwise.

Keep generated source code, identifiers, and repository documentation in English.

The author prefers incremental development and understanding each implemented feature.

When asked to implement a feature, make the actual code changes rather than providing only a conceptual plan.

When asked to teach or explain, provide clear step-by-step reasoning and precise file locations.

The repository is the source of truth whenever this document differs from the current implementation.

---

## 32. Current priority

The immediate development priority is:

**Define shared interface styles for navigation, search and topic panels.**

Preserve the current 3D node appearance and selection history. Continue with implementation and engineering checks. Participant studies are outside the current plan.

Wait for an explicit integration task before adding any external service.

Preserve the existing rendering architecture throughout these milestones.

The long-term objective is to transform SYNAPSE from a visually impressive procedural 3D environment into a genuinely useful and immersive knowledge exploration platform.

---

## 33. Automatic documentation maintenance

Maintaining project documentation is a mandatory part of the development workflow.

The coding agent is responsible for keeping `AGENTS.md` synchronized with the actual implementation.

The project author should not need to explicitly request documentation updates after completing a milestone.

### After completing a milestone

Automatically perform the following actions:

1. Update Section 25 — Current development status.
2. Mark completed tasks using `[x]`.
3. Move completed milestones into the completed milestones section.
4. Update Section 26 — Development roadmap.
5. Update Section 32 — Current priority.
6. Update the project directory structure if relevant files or directories were added, removed, or renamed.
7. Update architectural documentation if responsibilities or implementation details changed.
8. Document significant technical decisions and their rationale.
9. Update the technology stack if dependencies or versions changed.
10. Update `README.md` when public-facing features or project status change.

Perform these updates as part of the same development task.

Do not wait for the user to request documentation maintenance.

### Milestone completion criteria

A milestone may be marked as completed when:

- The intended functionality has been implemented.
- Relevant acceptance criteria have been satisfied.
- Available automated checks have passed.
- Relevant interactions have been verified where possible.
- No known blocking regressions remain.
- Documentation reflects the implementation.

If implementation is complete but verification is pending, explicitly mark the milestone as awaiting verification.

Never report unverified functionality as fully completed.

### During ongoing development

When implementing individual features:

- Update relevant checklist items when completed.
- Record significant architectural changes.
- Keep unfinished tasks visible.
- Preserve existing roadmap items unless intentionally superseded.
- Document newly discovered technical limitations.
- Keep the current priority accurate.

Avoid unnecessary documentation changes for minor formatting adjustments and trivial refactors.

### README.md maintenance

The README is public-facing documentation intended for developers, recruiters, and potential contributors.

Automatically update it when appropriate, including:

- Current project version.
- Version badge.
- Implemented features.
- Technology stack.
- Architecture overview.
- Project structure.
- Roadmap progress.
- Development commands.
- Project preview references.

Keep the README professional, concise, and accurate.

Do not claim that planned functionality has already been implemented.

Do not update preview images unless suitable new screenshots are available.

### AGENTS.md maintenance rules

- Preserve the document's existing structure and formatting.
- Update existing sections instead of appending duplicate information.
- Remove obsolete implementation details.
- Keep technical information consistent with the repository.
- Preserve established architectural decisions unless intentionally changed.
- Preserve agent instructions and development conventions.
- Avoid unnecessary documentation growth.
- Keep completed milestone descriptions concise.
- Maintain a clear distinction between implemented, pending, and planned features.
- Never remove this automatic documentation maintenance section unless explicitly requested.

### Version management

When completing a milestone:

- Update the documented milestone version.
- Keep version references consistent across documentation.
- Follow the existing versioning strategy.
- Do not automatically modify the package version unless requested.
- Do not automatically create Git commits, tags, or push changes unless requested.

### Completion report

After completing a milestone, include a short summary containing:

- Completed milestone.
- Implemented features.
- Modified files.
- Verification results.
- Documentation updates.
- Remaining limitations.
- Next recommended milestone.
- Suggested Conventional Commit message.

Documentation maintenance is part of the definition of done.

---

## 34. Session continuity

At the beginning of each new development session:

1. Read `AGENTS.md`.
2. Read [the product vision](./docs/PRODUCT_VISION.md) and review the current development status.
3. Review the current priority.
4. Inspect the relevant implementation files.
5. Check the Git working tree.
6. Review recent Git commits when useful.
7. Identify unfinished work and pending verification.

Use the repository and its documentation to recover project context.

Do not require the project author to repeatedly explain previously documented architectural decisions.

When the user requests continuation of development without specifying a particular task, continue from the current documented priority.

Before starting a new milestone, verify whether the previous milestone has been completed.

### End-of-task synchronization

At the end of every meaningful development task:

- Ensure the documented project state matches the implementation.
- Record unfinished work and pending verification.
- Update the current priority when necessary.
- Preserve enough technical context for another agent to continue development.
- Include important unresolved problems in the documentation.

Avoid storing temporary debugging information, conversation transcripts, or irrelevant implementation history.

The repository documentation should provide sufficient context for a new coding agent to resume development independently.

### Roadmap progression

Completing a milestone does not automatically authorize implementing the next milestone.

After completing and documenting the current milestone, report the result and recommend the next development step.

Continue implementing the next milestone when requested by the project author.
