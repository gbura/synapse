import * as THREE from 'three';
import type { KnowledgeNode } from '../../types/knowledge';
import { VISUAL_CONFIG } from '../config/visual';
import { hoverRingVertexShader } from '../shaders/hoverRing/vertex';
import { hoverRingFragmentShader } from '../shaders/hoverRing/fragment';

export class HoverRingRenderer {
    readonly mesh: THREE.InstancedMesh;

    private geometry: THREE.PlaneGeometry;
    private material: THREE.ShaderMaterial;

    constructor(
        nodes: readonly KnowledgeNode[],
        hoverAttribute: THREE.InstancedBufferAttribute,
        selectedAttribute: THREE.InstancedBufferAttribute,
    ) {
        const config = VISUAL_CONFIG.interaction.ring;

        this.geometry = new THREE.PlaneGeometry(config.planeSize, config.planeSize);

        this.geometry.setAttribute('aHover', hoverAttribute);

        this.geometry.setAttribute('aSelected', selectedAttribute);

        const selection = VISUAL_CONFIG.interaction.selection.ring;

        this.material = new THREE.ShaderMaterial({
            vertexShader: hoverRingVertexShader,
            fragmentShader: hoverRingFragmentShader,

            uniforms: {
                uTime: { value: 0 },

                uSelectionRadius: { value: selection.radius },
                uSelectionThickness: { value: selection.thickness },
                uSelectionSpeed: { value: selection.rotationSpeed },
                uSelectionIntensity: { value: selection.intensity },
                uInnerRadius: {
                    value: config.innerRadius,
                },

                uOuterRadius: {
                    value: config.outerRadius,
                },

                uThickness: {
                    value: config.thickness,
                },

                uRotationSpeed: {
                    value: config.rotationSpeed,
                },

                uIntensity: {
                    value: config.intensity,
                },

                uTickCount: {
                    value: config.tickCount,
                },

                uPulseSpeed: {
                    value: config.pulseSpeed,
                },

                uPulseIntensity: {
                    value: config.pulseIntensity,
                },
            },

            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        this.mesh = new THREE.InstancedMesh(this.geometry, this.material, nodes.length);

        this.mesh.frustumCulled = false;

        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

        nodes.forEach((node, index) => {
            this.mesh.setColorAt(index, new THREE.Color(VISUAL_CONFIG.categories[node.category]));
        });

        if (this.mesh.instanceColor) {
            this.mesh.instanceColor.needsUpdate = true;
        }

        this.mesh.visible = false;
    }

    setMatrixAt(index: number, matrix: THREE.Matrix4): void {
        this.mesh.setMatrixAt(index, matrix);
    }

    update(elapsedTime: number, visible: boolean): void {
        this.mesh.visible = visible;

        if (!visible) {
            return;
        }

        this.material.uniforms.uTime!.value = elapsedTime;

        this.mesh.instanceMatrix.needsUpdate = true;
    }

    dispose(): void {
        this.mesh.dispose();

        this.geometry.dispose();
        this.material.dispose();
    }
}
