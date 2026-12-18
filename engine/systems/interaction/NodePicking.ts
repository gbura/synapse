import * as THREE from 'three';
import type { KnowledgeNode } from '../../../types/knowledge';
import type { KnowledgeGraphSystem } from '../../systems/KnowledgeGraphSystem';

export class NodePicking {
    private raycaster = new THREE.Raycaster();

    private pointer = new THREE.Vector2();
    private pointerInside = false;

    private clientX = 0;
    private clientY = 0;

    private plane = new THREE.Plane();

    private cameraDirection = new THREE.Vector3();
    private nodePosition = new THREE.Vector3();
    private intersection = new THREE.Vector3();
    private viewPosition = new THREE.Vector3();

    private hoveredNode: KnowledgeNode | null = null;

    constructor(
        private canvas: HTMLCanvasElement,
        private camera: THREE.PerspectiveCamera,
        private graphSystem: KnowledgeGraphSystem,
    ) {
        this.canvas.addEventListener('pointermove', this.handlePointerMove);

        this.canvas.addEventListener('pointerleave', this.handlePointerLeave);

        this.canvas.addEventListener('pointercancel', this.handlePointerLeave);
    }

    private handlePointerMove = (event: PointerEvent) => {
        this.clientX = event.clientX;
        this.clientY = event.clientY;

        this.pointerInside = true;
    };

    private handlePointerLeave = () => {
        this.pointerInside = false;

        this.setHoveredNode(null);
    };

    private updatePointer(clientX: number = this.clientX, clientY: number = this.clientY): boolean {
        const rect = this.canvas.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {
            return false;
        }

        this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;

        this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

        return Math.abs(this.pointer.x) <= 1 && Math.abs(this.pointer.y) <= 1;
    }

    private pickNode(): KnowledgeNode | null {
        this.camera.updateWorldMatrix(true, false);

        this.graphSystem.updateWorldMatrices();

        this.raycaster.setFromCamera(this.pointer, this.camera);

        this.camera.getWorldDirection(this.cameraDirection);

        const nodes = this.graphSystem.getNodes();

        let closestNode: KnowledgeNode | null = null;
        let closestDistance = Infinity;

        for (const [index, node] of nodes.entries()) {
            const hasPosition = this.graphSystem.getNodeWorldPosition(index, this.nodePosition);

            if (!hasPosition) {
                continue;
            }

            // Ignore nodes outside the camera depth range
            this.viewPosition.copy(this.nodePosition).applyMatrix4(this.camera.matrixWorldInverse);

            const depth = -this.viewPosition.z;

            if (depth < this.camera.near || depth > this.camera.far) {
                continue;
            }

            // Reconstruct the camera-facing billboard plane
            this.plane.setFromNormalAndCoplanarPoint(this.cameraDirection, this.nodePosition);

            const hit = this.raycaster.ray.intersectPlane(this.plane, this.intersection);

            if (!hit) {
                continue;
            }

            const radius = this.graphSystem.getNodePickingRadius(index);

            const distanceToCenterSquared = this.intersection.distanceToSquared(this.nodePosition);

            if (distanceToCenterSquared > radius * radius) {
                continue;
            }

            const distanceToCameraSquared = this.raycaster.ray.origin.distanceToSquared(this.intersection);

            if (distanceToCameraSquared < closestDistance) {
                closestDistance = distanceToCameraSquared;
                closestNode = node;
            }
        }

        return closestNode;
    }

    private setHoveredNode(node: KnowledgeNode | null): void {
        if (this.hoveredNode?.id === node?.id) {
            return;
        }

        this.hoveredNode = node;

        this.canvas.style.cursor = node ? 'pointer' : '';
    }

    getHoveredNode(): KnowledgeNode | null {
        return this.hoveredNode;
    }

    pickAt(clientX: number, clientY: number): KnowledgeNode | null {
        if (!this.updatePointer(clientX, clientY)) {
            return null;
        }

        return this.pickNode();
    }

    update(): void {
        if (!this.pointerInside || !this.updatePointer()) {
            this.setHoveredNode(null);

            return;
        }

        const node = this.pickNode();

        this.setHoveredNode(node);
    }

    dispose(): void {
        this.canvas.removeEventListener('pointermove', this.handlePointerMove);

        this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);

        this.canvas.removeEventListener('pointercancel', this.handlePointerLeave);

        this.pointerInside = false;
        this.hoveredNode = null;

        this.canvas.style.cursor = '';
    }
}
