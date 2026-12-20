import * as THREE from 'three';
import type { KnowledgeGraph, KnowledgeEdge, KnowledgeNode } from '../../types/knowledge';
import { ForceDirectedLayout } from '../layouts/ForceDirectedLayout';
import { HoverRingRenderer } from './HoverRingRenderer';
import { knowledgeNodeVertexShader } from '../shaders/knowledgeNode/vertex';
import { knowledgeNodeFragmentShader } from '../shaders/knowledgeNode/fragment';
import { knowledgeEdgeVertexShader } from '../shaders/knowledgeEdge/vertex';
import { knowledgeEdgeFragmentShader } from '../shaders/knowledgeEdge/fragment';
import { VISUAL_CONFIG } from '../config/visual';

// Only indices whose membership changed need interpolation. Both endpoints share the same edge value.
class ConnectionTransition {
    private targets = new Map<number, number>();

    constructor(
        readonly attribute: THREE.BufferAttribute,
        private verticesPerItem: number,
    ) {
        attribute.setUsage(THREE.DynamicDrawUsage);
    }

    set(index: number, target: 0 | 1): void {
        this.targets.set(index, target);
    }

    update(step: number): void {
        if (!this.targets.size) return;

        const { attribute, verticesPerItem } = this;
        this.targets.forEach((target, index) => {
            const offset = index * verticesPerItem;
            const current = attribute.getX(offset);
            const next = THREE.MathUtils.lerp(current, target, step);
            const value = Math.abs(next - target) < 0.0001 ? target : next;
            if (value === target) this.targets.delete(index);
            if (current === value) return;

            attribute.array.fill(value, offset, offset + verticesPerItem);
            attribute.addUpdateRange(offset, verticesPerItem);
            attribute.needsUpdate = true;
        });
    }
}

export class KnowledgeGraphSystem {
    readonly group = new THREE.Group();

    private layout: ForceDirectedLayout;

    private dummy = new THREE.Object3D();
    private pickingMatrix = new THREE.Matrix4();

    private nodeGeometry: THREE.PlaneGeometry;
    private nodeMaterial: THREE.ShaderMaterial;
    private nodeMesh: THREE.InstancedMesh;

    private edgeGeometry: THREE.BufferGeometry;
    private edgeMaterial: THREE.ShaderMaterial;

    private validEdges: KnowledgeEdge[];

    private edgePositionAttribute: THREE.BufferAttribute;

    private elapsedTime = 0;

    private hoveredNodeId: string | null = null;
    private selectedNodeId: string | null = null;

    private adjacency = new Map<string, { neighbor: number; edge: number }[]>();
    private connectedNodes: ConnectionTransition;
    private connectedEdges: ConnectionTransition;
    private focus = { value: 0 };

    private selectedAttribute: THREE.InstancedBufferAttribute;
    private hoverValues: Float32Array;
    private hoverAttribute: THREE.InstancedBufferAttribute;

    private nodeIndexById = new Map<string, number>();

    private edgeHoverAttribute: THREE.BufferAttribute;

    private hoverRingRenderer: HoverRingRenderer;

    private hasActiveRing = false;

    constructor(private graph: KnowledgeGraph) {
        this.layout = new ForceDirectedLayout(graph);

        this.hoverValues = new Float32Array(this.graph.nodes.length);

        this.graph.nodes.forEach((node, index) => {
            this.nodeIndexById.set(node.id, index);
            this.adjacency.set(node.id, []);
        });

        // Nodes
        this.nodeGeometry = new THREE.PlaneGeometry(
            VISUAL_CONFIG.knowledge.nodes.planeSize,
            VISUAL_CONFIG.knowledge.nodes.planeSize,
        );

        this.hoverAttribute = new THREE.InstancedBufferAttribute(this.hoverValues, 1);

        this.hoverAttribute.setUsage(THREE.DynamicDrawUsage);

        this.nodeGeometry.setAttribute('aHover', this.hoverAttribute);

        this.selectedAttribute = new THREE.InstancedBufferAttribute(new Float32Array(graph.nodes.length), 1);
        this.selectedAttribute.setUsage(THREE.DynamicDrawUsage);
        this.nodeGeometry.setAttribute('aSelected', this.selectedAttribute);

        this.connectedNodes = new ConnectionTransition(
            new THREE.InstancedBufferAttribute(new Float32Array(graph.nodes.length), 1),
            1,
        );
        this.nodeGeometry.setAttribute('aConnected', this.connectedNodes.attribute);

        const selection = VISUAL_CONFIG.interaction.selection;
        this.nodeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeNodeVertexShader,
            fragmentShader: knowledgeNodeFragmentShader,

            uniforms: {
                uTime: { value: 0 },
                uSelectionEmission: { value: selection.emissionIntensity },
                uSelectionGlow: { value: selection.glowIntensity },
                uPulseSpeed: { value: selection.pulseSpeed },
                uPulseIntensity: { value: selection.pulseIntensity },
                uFocus: this.focus,
                uDim: { value: VISUAL_CONFIG.interaction.focus.nodeDim },
                uConnectedBrightness: { value: VISUAL_CONFIG.interaction.focus.nodeBrightness },
                uCoreRadius: {
                    value: VISUAL_CONFIG.knowledge.nodes.coreRadius,
                },
                uGlowFalloff: {
                    value: VISUAL_CONFIG.knowledge.nodes.glowFalloff,
                },
                uGlowIntensity: {
                    value: VISUAL_CONFIG.knowledge.nodes.glowIntensity,
                },
                uEmissionIntensity: {
                    value: VISUAL_CONFIG.knowledge.nodes.emissionIntensity,
                },

                uHoverEmissionBoost: {
                    value: VISUAL_CONFIG.interaction.hover.emissionBoost,
                },

                uHoverGlowBoost: {
                    value: VISUAL_CONFIG.interaction.hover.glowBoost,
                },
            },

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        this.nodeMesh = new THREE.InstancedMesh(this.nodeGeometry, this.nodeMaterial, this.graph.nodes.length);

        this.nodeMesh.frustumCulled = false;

        this.nodeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        this.graph.nodes.forEach((node, index) => {
            this.nodeMesh.setColorAt(index, new THREE.Color(VISUAL_CONFIG.categories[node.category]));
        });

        if (this.nodeMesh.instanceColor) {
            this.nodeMesh.instanceColor.needsUpdate = true;
        }

        this.group.add(this.nodeMesh);

        // Hover rings
        this.hoverRingRenderer = new HoverRingRenderer(this.graph.nodes, this.hoverAttribute, this.selectedAttribute);

        this.group.add(this.hoverRingRenderer.mesh);

        // Edges
        this.validEdges = this.graph.edges.filter((edge) => {
            const source = this.layout.getPosition(edge.source);
            const target = this.layout.getPosition(edge.target);

            return source !== undefined && target !== undefined;
        });

        const edgeCount = this.validEdges.length;

        // Edge buffers
        const edgeColors = new Float32Array(edgeCount * 6);
        const edgeWeights = new Float32Array(edgeCount * 2);
        const edgeProgress = new Float32Array(edgeCount * 2);
        const edgePhases = new Float32Array(edgeCount * 2);

        // Node lookup
        const nodesById = new Map(this.graph.nodes.map((node) => [node.id, node]));

        // Fill static edge attributes
        this.validEdges.forEach((edge, index) => {
            const source = nodesById.get(edge.source);
            const target = nodesById.get(edge.target);

            if (!source || !target) {
                throw new Error(`Invalid knowledge edge: ${edge.source} -> ${edge.target}`);
            }

            this.adjacency.get(edge.source)!.push({ neighbor: this.nodeIndexById.get(edge.target)!, edge: index });
            if (edge.source !== edge.target) {
                this.adjacency.get(edge.target)!.push({ neighbor: this.nodeIndexById.get(edge.source)!, edge: index });
            }

            const sourceColor = new THREE.Color(VISUAL_CONFIG.categories[source.category]);

            const targetColor = new THREE.Color(VISUAL_CONFIG.categories[target.category]);

            const colorOffset = index * 6;
            const attributeOffset = index * 2;

            sourceColor.toArray(edgeColors, colorOffset);
            targetColor.toArray(edgeColors, colorOffset + 3);

            edgeWeights[attributeOffset] = edge.weight;
            edgeWeights[attributeOffset + 1] = edge.weight;

            edgeProgress[attributeOffset] = 0;
            edgeProgress[attributeOffset + 1] = 1;

            const phase = (index * 0.61803398875) % 1;

            edgePhases[attributeOffset] = phase;
            edgePhases[attributeOffset + 1] = phase;
        });

        // Edge geometry
        this.edgeGeometry = new THREE.BufferGeometry();

        this.edgePositionAttribute = new THREE.BufferAttribute(new Float32Array(edgeCount * 6), 3);

        this.edgePositionAttribute.setUsage(THREE.DynamicDrawUsage);

        this.edgeGeometry.setAttribute('position', this.edgePositionAttribute);

        this.edgeGeometry.setAttribute('color', new THREE.BufferAttribute(edgeColors, 3));

        this.edgeGeometry.setAttribute('aWeight', new THREE.BufferAttribute(edgeWeights, 1));

        this.edgeGeometry.setAttribute('aProgress', new THREE.BufferAttribute(edgeProgress, 1));

        this.edgeGeometry.setAttribute('aPhase', new THREE.BufferAttribute(edgePhases, 1));

        this.edgeHoverAttribute = new THREE.BufferAttribute(new Float32Array(edgeCount * 2), 1);

        this.edgeHoverAttribute.setUsage(THREE.DynamicDrawUsage);

        this.edgeGeometry.setAttribute('aHover', this.edgeHoverAttribute);

        this.connectedEdges = new ConnectionTransition(
            new THREE.BufferAttribute(new Float32Array(edgeCount * 2), 1),
            2,
        );
        this.edgeGeometry.setAttribute('aConnected', this.connectedEdges.attribute);

        // Edge material
        this.edgeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeEdgeVertexShader,
            fragmentShader: knowledgeEdgeFragmentShader,

            uniforms: {
                uFocus: this.focus,
                uDim: { value: VISUAL_CONFIG.interaction.focus.edgeDim },
                uConnectedBrightness: { value: VISUAL_CONFIG.interaction.focus.edgeBrightness },
                uMinOpacity: {
                    value: VISUAL_CONFIG.knowledge.edges.minOpacity,
                },
                uMaxOpacity: {
                    value: VISUAL_CONFIG.knowledge.edges.maxOpacity,
                },
                uIntensity: {
                    value: VISUAL_CONFIG.knowledge.edges.intensity,
                },

                uTime: { value: 0 },

                uFlowSpeed: {
                    value: VISUAL_CONFIG.knowledge.edges.flowSpeed,
                },
                uPulseWidth: {
                    value: VISUAL_CONFIG.knowledge.edges.pulseWidth,
                },
                uPulseIntensity: {
                    value: VISUAL_CONFIG.knowledge.edges.pulseIntensity,
                },

                uHoverIntensityBoost: {
                    value: VISUAL_CONFIG.interaction.hover.edgeIntensityBoost,
                },

                uHoverOpacityBoost: {
                    value: VISUAL_CONFIG.interaction.hover.edgeOpacityBoost,
                },

                uHoverPulseBoost: {
                    value: VISUAL_CONFIG.interaction.hover.edgePulseBoost,
                },
            },

            vertexColors: true,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        const edges = new THREE.LineSegments(this.edgeGeometry, this.edgeMaterial);

        this.group.add(edges);

        this.updateNodes();
        this.updateEdges();
    }

    private updateNodes() {
        this.graph.nodes.forEach((node, index) => {
            const position = this.layout.getPosition(node.id);

            if (!position) {
                return;
            }

            const baseScale =
                VISUAL_CONFIG.knowledge.nodes.minScale +
                node.importance * VISUAL_CONFIG.knowledge.nodes.importanceScale;

            const hover = this.hoverValues[index] ?? 0;

            const hoverScale = THREE.MathUtils.lerp(1, VISUAL_CONFIG.interaction.hover.scaleMultiplier, hover);

            const selected = this.selectedAttribute.getX(index);
            const selectionScale = THREE.MathUtils.lerp(1, VISUAL_CONFIG.interaction.selection.scale, selected);
            const size = baseScale * Math.max(hoverScale, selectionScale);

            this.dummy.position.copy(position);
            this.dummy.scale.setScalar(size);
            this.dummy.updateMatrix();

            this.nodeMesh.setMatrixAt(index, this.dummy.matrix);

            if (hover > 0 || selected > 0) {
                this.hoverRingRenderer.setMatrixAt(index, this.dummy.matrix);
            }
        });

        this.nodeMesh.instanceMatrix.needsUpdate = true;
    }

    private updateInteraction(delta: number): void {
        let needsUpdate = false;

        const step = THREE.MathUtils.damp(0, 1, VISUAL_CONFIG.interaction.selection.transitionSpeed, delta);
        const focusTarget = this.selectedNodeId === null ? 0 : 1;
        const focus = THREE.MathUtils.lerp(this.focus.value, focusTarget, step);
        this.focus.value = Math.abs(focus - focusTarget) < 0.0001 ? focusTarget : focus;
        this.connectedNodes.update(step);
        this.connectedEdges.update(step);

        let selectionChanged = false;
        this.hasActiveRing = false;

        this.graph.nodes.forEach((node, index) => {
            const target = node.id === this.hoveredNodeId ? 1 : 0;

            const current = this.hoverValues[index] ?? 0;

            let next = THREE.MathUtils.damp(current, target, VISUAL_CONFIG.interaction.hover.damping, delta);

            if (Math.abs(next - target) < 0.0001) {
                next = target;
            }

            this.hoverValues[index] = next;

            const selected = this.selectedAttribute.getX(index);
            const goal = node.id === this.selectedNodeId ? 1 : 0;
            if (selected !== goal) {
                const value = THREE.MathUtils.lerp(selected, goal, step);
                this.selectedAttribute.setX(index, Math.abs(value - goal) < 0.0001 ? goal : value);
                selectionChanged = true;
            }

            if (next > 0 || this.selectedAttribute.getX(index) > 0) {
                this.hasActiveRing = true;
            }

            if (this.hoverValues[index] !== current) {
                needsUpdate = true;
            }
        });

        if (needsUpdate) {
            this.hoverAttribute.needsUpdate = true;
            this.updateEdgeHover();
        }
        if (selectionChanged) {
            this.selectedAttribute.needsUpdate = true;
        }
    }

    private updateEdgeHover(): void {
        let needsUpdate = false;

        this.validEdges.forEach((edge, index) => {
            const sourceIndex = this.nodeIndexById.get(edge.source);

            const targetIndex = this.nodeIndexById.get(edge.target);

            if (sourceIndex === undefined || targetIndex === undefined) {
                return;
            }

            const sourceHover = this.hoverValues[sourceIndex] ?? 0;

            const targetHover = this.hoverValues[targetIndex] ?? 0;

            const hover = Math.max(sourceHover, targetHover);

            const vertexIndex = index * 2;

            const current = this.edgeHoverAttribute.getX(vertexIndex);

            if (current === hover) {
                return;
            }

            this.edgeHoverAttribute.setX(vertexIndex, hover);

            this.edgeHoverAttribute.setX(vertexIndex + 1, hover);

            needsUpdate = true;
        });

        if (needsUpdate) {
            this.edgeHoverAttribute.needsUpdate = true;
        }
    }

    private updateEdges() {
        this.validEdges.forEach((edge, index) => {
            const source = this.layout.getPosition(edge.source);
            const target = this.layout.getPosition(edge.target);

            if (!source || !target) {
                return;
            }

            const vertexIndex = index * 2;

            this.edgePositionAttribute.setXYZ(vertexIndex, source.x, source.y, source.z);

            this.edgePositionAttribute.setXYZ(vertexIndex + 1, target.x, target.y, target.z);
        });

        this.edgePositionAttribute.needsUpdate = true;

        this.edgeGeometry.computeBoundingSphere();
    }

    getNodeIndex(id: string): number | undefined {
        return this.nodeIndexById.get(id);
    }

    forEachNeighbor(id: string, visit: (index: number, edge: KnowledgeEdge) => void): void {
        const selected = this.nodeIndexById.get(id);

        this.adjacency.get(id)?.forEach(({ neighbor, edge }) => {
            if (neighbor !== selected) {
                visit(neighbor, this.validEdges[edge]!);
            }
        });
    }

    getNodes(): readonly KnowledgeNode[] {
        return this.graph.nodes;
    }

    setHoveredNode(nodeId: string | null): void {
        this.hoveredNodeId = nodeId;
    }

    setSelectedNode(nodeId: string | null): void {
        if (this.selectedNodeId === nodeId) {
            return;
        }

        this.setNeighborhood(this.selectedNodeId, 0);
        this.selectedNodeId = nodeId !== null && this.adjacency.has(nodeId) ? nodeId : null;
        this.setNeighborhood(this.selectedNodeId, 1);
    }

    private setNeighborhood(id: string | null, target: 0 | 1): void {
        if (id === null) return;
        const selected = this.nodeIndexById.get(id);
        this.adjacency.get(id)?.forEach(({ neighbor, edge }) => {
            if (neighbor !== selected) this.connectedNodes.set(neighbor, target);
            this.connectedEdges.set(edge, target);
        });
    }

    updateWorldMatrices(): void {
        this.nodeMesh.updateWorldMatrix(true, false);
    }

    getNodeWorldPosition(index: number, target: THREE.Vector3): boolean {
        const node = this.graph.nodes[index];

        if (!node || !this.layout.getPosition(node.id)) {
            return false;
        }

        this.nodeMesh.getMatrixAt(index, this.pickingMatrix);

        target.setFromMatrixPosition(this.pickingMatrix);

        target.applyMatrix4(this.nodeMesh.matrixWorld);

        return true;
    }

    getNodePickingRadius(index: number): number {
        this.nodeMesh.getMatrixAt(index, this.pickingMatrix);

        const scale = this.pickingMatrix.getMaxScaleOnAxis();

        return VISUAL_CONFIG.knowledge.nodes.planeSize * 0.5 * scale * VISUAL_CONFIG.interaction.pickingRadiusFactor;
    }

    update(delta: number) {
        this.elapsedTime += delta;

        this.edgeMaterial.uniforms.uTime!.value = this.elapsedTime;

        this.layout.update(delta);

        this.updateInteraction(delta);
        this.nodeMaterial.uniforms.uTime!.value = this.elapsedTime;

        this.updateNodes();
        this.updateEdges();

        this.hoverRingRenderer.update(this.elapsedTime, this.hasActiveRing);

        this.group.rotation.y += delta * VISUAL_CONFIG.knowledge.rotationSpeed;
    }

    dispose() {
        this.layout.dispose();

        this.hoverRingRenderer.dispose();

        this.nodeMesh.dispose();

        this.nodeGeometry.dispose();
        this.nodeMaterial.dispose();

        this.edgeGeometry.dispose();
        this.edgeMaterial.dispose();

        this.adjacency.clear();
        this.nodeIndexById.clear();

        this.group.clear();
    }
}
