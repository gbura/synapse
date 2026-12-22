import type { TopicDetails } from '../../types/knowledge';
import { CameraNavigation } from '../systems/navigation/CameraNavigation';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ParticleSystem } from '../systems/ParticleSystem';
import { NeuralStructureSystem } from '../systems/NeuralStructureSystem';
import { KnowledgeGraphSystem } from '../systems/KnowledgeGraphSystem';
import { knowledgeGraph } from '../../data/knowledgeGraph';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VISUAL_CONFIG } from '../config/visual';
import { NodeLabelRenderer } from '../systems/NodeLabelRenderer';
import { NodePicking } from '../systems/interaction/NodePicking';
import { NodeSelectionSystem } from '../systems/interaction/NodeSelectionSystem';
import { NodeInteraction } from '../systems/interaction/NodeInteraction';

export class UniverseEngine {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private navigation: CameraNavigation;
    private controls: OrbitControls;
    private timer = new THREE.Timer();

    private animationFrameId: number | null = null;
    private particleSystem: ParticleSystem;
    private neuralStructureSystem: NeuralStructureSystem;
    private knowledgeGraphSystem: KnowledgeGraphSystem;

    private labels: NodeLabelRenderer;
    private nodePicking: NodePicking;
    private nodeSelection: NodeSelectionSystem;
    private nodeInteraction: NodeInteraction;

    private composer: EffectComposer;
    private renderPass: RenderPass;
    private bloomPass: UnrealBloomPass;
    private outputPass: OutputPass;

    constructor(
        private container: HTMLElement,
        onTopicChange?: (topic: TopicDetails | null) => void,
    ) {
        const width = container.clientWidth;
        const height = container.clientHeight;

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(VISUAL_CONFIG.scene.background);

        // Camera
        const aspect = width > 0 && height > 0 ? width / height : 1;

        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 2000);

        this.camera.position.set(0, 45, 110);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false,
        });

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, VISUAL_CONFIG.scene.maxPixelRatio));

        this.renderer.setSize(width, height);

        this.renderer.outputColorSpace = THREE.SRGBColorSpace;

        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = VISUAL_CONFIG.scene.exposure;

        container.appendChild(this.renderer.domElement);

        this.composer = new EffectComposer(this.renderer);

        this.renderPass = new RenderPass(this.scene, this.camera);

        this.bloomPass = new UnrealBloomPass(
            new THREE.Vector2(width, height),
            VISUAL_CONFIG.bloom.strength,
            VISUAL_CONFIG.bloom.radius,
            VISUAL_CONFIG.bloom.threshold,
        );

        this.outputPass = new OutputPass();

        this.composer.addPass(this.renderPass);
        this.composer.addPass(this.bloomPass);
        this.composer.addPass(this.outputPass);

        // Camera controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);

        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;

        this.controls.minDistance = 5;
        this.controls.maxDistance = 250;

        this.particleSystem = new ParticleSystem();
        this.scene.add(this.particleSystem.points);

        this.neuralStructureSystem = new NeuralStructureSystem();
        this.scene.add(this.neuralStructureSystem.group);

        this.knowledgeGraphSystem = new KnowledgeGraphSystem(knowledgeGraph);
        this.scene.add(this.knowledgeGraphSystem.group);

        this.labels = new NodeLabelRenderer(this.knowledgeGraphSystem, container, width, height);
        this.nodePicking = new NodePicking(this.renderer.domElement, this.camera, this.knowledgeGraphSystem);

        this.navigation = new CameraNavigation(this.controls, this.knowledgeGraphSystem);
        this.nodeSelection = new NodeSelectionSystem((id, action) => {
            this.navigation.navigate(id, action);
            if (!onTopicChange) {
                return;
            }

            const graph = this.knowledgeGraphSystem;
            const index = id === null ? undefined : graph.getNodeIndex(id);
            const nodes = graph.getNodes();
            const node = index === undefined ? undefined : nodes[index];

            if (!node) {
                onTopicChange(null);
                return;
            }

            const related: TopicDetails['related'] = [];
            graph.forEachNeighbor(node.id, (neighbor, edge) => {
                const topic = nodes[neighbor];

                if (topic) {
                    related.push({
                        node: topic,
                        relation: edge.relation,
                        explanation: edge.explanation,
                        incoming: edge.target === node.id,
                    });
                }
            });
            const previousId = this.navigation.previousTopic();
            const previousIndex = previousId === undefined ? undefined : graph.getNodeIndex(previousId);

            onTopicChange({ node, related, previous: previousIndex === undefined ? undefined : nodes[previousIndex] });
        });

        this.nodeInteraction = new NodeInteraction(
            this.renderer.domElement,
            this.nodePicking,
            this.nodeSelection,
            this.goBack,
        );
    }

    selectTopic(id: string) {
        if (this.knowledgeGraphSystem.getNodeIndex(id) !== undefined) {
            this.nodeSelection.select(id);
        }
    }

    goBack = () => {
        const previous = this.navigation.previousTopic();
        if (previous !== undefined) {
            this.nodeSelection.select(previous, true);
        } else {
            this.nodeSelection.clear();
        }
    };

    clearSelection() {
        this.nodeSelection.clear();
    }

    start() {
        if (this.animationFrameId !== null) {
            return;
        }

        const animate = () => {
            this.animationFrameId = requestAnimationFrame(animate);

            this.timer.update();

            const delta = this.timer.getDelta();

            this.particleSystem.update(delta);
            this.neuralStructureSystem.update(delta);
            this.knowledgeGraphSystem.update(delta);

            this.navigation.update(delta);
            this.controls.update();

            this.nodePicking.update();

            const hoveredNode = this.nodePicking.getHoveredNode();
            const selectedNodeId = this.nodeSelection.getSelectedNodeId();

            this.knowledgeGraphSystem.setHoveredNode(hoveredNode?.id ?? null);
            this.knowledgeGraphSystem.setSelectedNode(selectedNodeId);

            this.labels.update(this.camera, selectedNodeId, hoveredNode?.id ?? null, delta);
            this.composer.render(delta);
        };

        animate();
    }

    resize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        if (width === 0 || height === 0) {
            return;
        }

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
        this.composer.setSize(width, height);
        this.labels.resize(width, height);
    }

    dispose() {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }

        this.nodeInteraction.dispose();
        this.nodeSelection.clear();
        this.nodePicking.dispose();
        this.labels.dispose();

        this.navigation.dispose();
        this.controls.dispose();
        this.timer.dispose();

        this.scene.remove(this.particleSystem.points);
        this.particleSystem.dispose();

        this.scene.remove(this.neuralStructureSystem.group);
        this.neuralStructureSystem.dispose();

        this.scene.remove(this.knowledgeGraphSystem.group);
        this.knowledgeGraphSystem.dispose();

        this.renderPass.dispose();
        this.bloomPass.dispose();
        this.outputPass.dispose();

        this.composer.dispose();

        this.renderer.dispose();
        this.renderer.domElement.remove();
    }
}
