import * as THREE from 'three';
import type { KnowledgeGraph, KnowledgeEdge, KnowledgeNode } from '../../types/knowledge';
import { ForceDirectedLayout } from '../layouts/ForceDirectedLayout';
import { HoverRingRenderer } from './HoverRingRenderer';
import { knowledgeNodeVertexShader } from '../shaders/knowledgeNode/vertex';
import { knowledgeNodeFragmentShader } from '../shaders/knowledgeNode/fragment';
import { knowledgeEdgeVertexShader } from '../shaders/knowledgeEdge/vertex';
import { knowledgeEdgeFragmentShader } from '../shaders/knowledgeEdge/fragment';
import { VISUAL_CONFIG } from '../config/visual';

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

    private hoverValues: Float32Array;
    private hoverAttribute: THREE.InstancedBufferAttribute;

    private nodeIndexById = new Map<string, number>();

    private edgeHoverAttribute: THREE.BufferAttribute;

    private hoverRingRenderer: HoverRingRenderer;

    private hasActiveHover = false;

    constructor(private graph: KnowledgeGraph) {
        this.layout = new ForceDirectedLayout(graph);

        this.hoverValues = new Float32Array(this.graph.nodes.length);

        this.graph.nodes.forEach((node, index) => {
            this.nodeIndexById.set(node.id, index);
        });

        // Nodes
        this.nodeGeometry = new THREE.PlaneGeometry(
            VISUAL_CONFIG.knowledge.nodes.planeSize,
            VISUAL_CONFIG.knowledge.nodes.planeSize,
        );

        this.hoverAttribute = new THREE.InstancedBufferAttribute(this.hoverValues, 1);

        this.hoverAttribute.setUsage(THREE.DynamicDrawUsage);

        this.nodeGeometry.setAttribute('aHover', this.hoverAttribute);

        this.nodeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeNodeVertexShader,
            fragmentShader: knowledgeNodeFragmentShader,

            uniforms: {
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
        this.hoverRingRenderer = new HoverRingRenderer(this.graph.nodes, this.hoverAttribute);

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

        // Edge material
        this.edgeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeEdgeVertexShader,
            fragmentShader: knowledgeEdgeFragmentShader,

            uniforms: {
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

            const size = baseScale * hoverScale;

            this.dummy.position.copy(position);
            this.dummy.scale.setScalar(size);
            this.dummy.updateMatrix();

            this.nodeMesh.setMatrixAt(index, this.dummy.matrix);

            if (this.hasActiveHover) {
                this.hoverRingRenderer.setMatrixAt(index, this.dummy.matrix);
            }
        });

        this.nodeMesh.instanceMatrix.needsUpdate = true;
    }

    private updateHover(delta: number): void {
        let needsUpdate = false;

        this.hasActiveHover = false;

        this.graph.nodes.forEach((node, index) => {
            const target = node.id === this.hoveredNodeId ? 1 : 0;

            const current = this.hoverValues[index] ?? 0;

            let next = THREE.MathUtils.damp(current, target, VISUAL_CONFIG.interaction.hover.damping, delta);

            if (Math.abs(next - target) < 0.0001) {
                next = target;
            }

            this.hoverValues[index] = next;

            if (next > 0) {
                this.hasActiveHover = true;
            }

            if (this.hoverValues[index] !== current) {
                needsUpdate = true;
            }
        });

        if (needsUpdate) {
            this.hoverAttribute.needsUpdate = true;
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

        this.selectedNodeId = nodeId;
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

        this.updateHover(delta);
        this.updateEdgeHover();

        this.updateNodes();
        this.updateEdges();

        this.hoverRingRenderer.update(this.elapsedTime, this.hasActiveHover);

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

        this.nodeIndexById.clear();

        this.group.clear();
    }
}
