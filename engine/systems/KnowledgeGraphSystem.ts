import * as THREE from 'three';
import type { KnowledgeCategory, KnowledgeGraph, KnowledgeEdge } from '../../types/knowledge';
import { ForceDirectedLayout } from '../layouts/ForceDirectedLayout';
import { knowledgeNodeVertexShader } from '../shaders/knowledgeNode/vertex';
import { knowledgeNodeFragmentShader } from '../shaders/knowledgeNode/fragment';
import { knowledgeEdgeVertexShader } from '../shaders/knowledgeEdge/vertex';
import { knowledgeEdgeFragmentShader } from '../shaders/knowledgeEdge/fragment';

const CATEGORY_COLORS: Record<KnowledgeCategory, string> = {
    mathematics: '#38bdf8',
    physics: '#a78bfa',
    biology: '#34d399',
    technology: '#fbbf24',
    philosophy: '#f472b6',
};

export class KnowledgeGraphSystem {
    readonly group = new THREE.Group();

    private layout: ForceDirectedLayout;

    private dummy = new THREE.Object3D();

    private nodeGeometry: THREE.PlaneGeometry;
    private nodeMaterial: THREE.ShaderMaterial;
    private nodeMesh: THREE.InstancedMesh;

    private edgeGeometry: THREE.BufferGeometry;
    private edgeMaterial: THREE.ShaderMaterial;

    private validEdges: KnowledgeEdge[];

    private edgePositionAttribute: THREE.BufferAttribute;

    private elapsedTime = 0;

    constructor(private graph: KnowledgeGraph) {
        this.layout = new ForceDirectedLayout(graph);

        // Nodes
        this.nodeGeometry = new THREE.PlaneGeometry(6, 6);
        this.nodeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeNodeVertexShader,
            fragmentShader: knowledgeNodeFragmentShader,

            uniforms: {
                uCoreRadius: { value: 0.18 },
                uGlowFalloff: { value: 3.0 },
                uGlowIntensity: { value: 0.85 },
                uEmissionIntensity: { value: 1.5 },
            },

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        this.nodeMesh = new THREE.InstancedMesh(this.nodeGeometry, this.nodeMaterial, this.graph.nodes.length);

        this.nodeMesh.frustumCulled = false;

        this.nodeMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        this.graph.nodes.forEach((node, index) => {
            this.nodeMesh.setColorAt(index, new THREE.Color(CATEGORY_COLORS[node.category]));
        });

        if (this.nodeMesh.instanceColor) {
            this.nodeMesh.instanceColor.needsUpdate = true;
        }

        this.group.add(this.nodeMesh);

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

            const sourceColor = new THREE.Color(CATEGORY_COLORS[source.category]);

            const targetColor = new THREE.Color(CATEGORY_COLORS[target.category]);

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

        // Edge material
        this.edgeMaterial = new THREE.ShaderMaterial({
            vertexShader: knowledgeEdgeVertexShader,
            fragmentShader: knowledgeEdgeFragmentShader,

            uniforms: {
                uMinOpacity: { value: 0.15 },
                uMaxOpacity: { value: 0.85 },
                uIntensity: { value: 1.2 },

                uTime: { value: 0 },
                uFlowSpeed: { value: 0.25 },
                uPulseWidth: { value: 0.07 },
                uPulseIntensity: { value: 3.0 },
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

            const size = 0.6 + node.importance * 1.4;

            this.dummy.position.copy(position);
            this.dummy.scale.setScalar(size);
            this.dummy.updateMatrix();

            this.nodeMesh.setMatrixAt(index, this.dummy.matrix);
        });

        this.nodeMesh.instanceMatrix.needsUpdate = true;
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

    update(delta: number) {
        this.elapsedTime += delta;

        this.edgeMaterial.uniforms.uTime!.value = this.elapsedTime;

        this.layout.update(delta);

        this.updateNodes();
        this.updateEdges();

        this.group.rotation.y += delta * 0.012;
    }

    dispose() {
        this.layout.dispose();

        this.nodeMesh.dispose();

        this.nodeGeometry.dispose();
        this.nodeMaterial.dispose();

        this.edgeGeometry.dispose();
        this.edgeMaterial.dispose();

        this.group.clear();
    }
}
