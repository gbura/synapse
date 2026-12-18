import * as THREE from 'three';
import { VISUAL_CONFIG } from '../config/visual';
import type { KnowledgeGraphSystem } from './KnowledgeGraphSystem';

const config = VISUAL_CONFIG.interaction.labels;
const directions = [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
    [1, -1],
    [-1, -1],
    [1, 1],
    [-1, 1],
] as const;

class Label {
    readonly element = document.createElement('span');
    index = -1;
    width = 0;
    height = 0;
    x = 0;
    y = 0;
    left = 0;
    top = 0;
    direction = 0;
    opacity = 0;
    alpha = 1;
    visible = false;

    constructor(container: HTMLElement) {
        this.element.className = 'node-label';
        this.element.style.opacity = '0';
        container.appendChild(this.element);
    }
}

export class NodeLabelRenderer {
    private readonly point = new THREE.Vector3();
    private readonly pool: Label[];
    private readonly active: Label[] = [];
    private readonly neighbors: number[] = [];
    private selected: string | null = null;
    private hovered: string | null = null;
    private dirty = true;

    constructor(
        private graph: KnowledgeGraphSystem,
        container: HTMLElement,
        private width: number,
        private height: number,
    ) {
        this.pool = Array.from({ length: config.maxNeighbors + 2 }, () => new Label(container));
    }

    resize(width: number, height: number): void {
        this.width = width;
        this.height = height;
        this.dirty = true;
    }

    private sync(selected: string | null, hovered: string | null): void {
        const nodes = this.graph.getNodes();
        if (selected !== this.selected) {
            this.neighbors.length = 0;
            if (selected !== null) {
                this.graph.forEachNeighbor(selected, (index) => {
                    if (this.neighbors.includes(index)) return;
                    const rank = this.neighbors.findIndex(
                        (other) => nodes[other]!.importance < nodes[index]!.importance,
                    );
                    if (rank >= 0) this.neighbors.splice(rank, 0, index);
                    else this.neighbors.push(index);
                    if (this.neighbors.length > config.maxNeighbors) this.neighbors.pop();
                });
            }
        }
        this.selected = selected;
        this.hovered = hovered;
        this.active.length = 0;

        const indices = new Set(this.neighbors);
        const order: number[] = [];

        for (const id of new Set([selected, hovered])) {
            if (id === null) {
                continue;
            }

            const index = this.graph.getNodeIndex(id);

            if (index === undefined) {
                continue;
            }

            order.push(index);
            indices.delete(index);
        }

        order.push(...indices);

        for (const index of order) {
            const label =
                this.pool.find((item) => item.index === index) ??
                this.pool.find((item) => !order.includes(item.index) && item.opacity === 0) ??
                this.pool.find((item) => !order.includes(item.index))!;
            const node = nodes[index]!;

            if (label.index !== index) {
                label.index = index;
                label.opacity = 0;
                label.direction = 0;
                label.element.textContent = node.label;
                label.element.style.setProperty('--accent', VISUAL_CONFIG.categories[node.category]);
            }

            label.element.dataset.role = node.id === selected ? 'selected' : node.id === hovered ? 'hover' : 'neighbor';

            this.active.push(label);
        }
        this.dirty = true;
    }

    update(camera: THREE.PerspectiveCamera, selected: string | null, hovered: string | null, delta: number): void {
        if (selected !== this.selected || hovered !== this.hovered) {
            this.sync(selected, hovered);
        }

        if (this.active.length) {
            camera.updateMatrixWorld();
            this.graph.updateWorldMatrices();
        }
        // Batch layout reads after content or viewport changes.
        if (this.dirty) {
            for (const label of this.active) {
                label.width = label.element.offsetWidth;
                label.height = label.element.offsetHeight;
            }
            this.dirty = false;
        }
        for (const label of this.pool) {
            label.visible = false;
        }

        for (const label of this.active) {
            if (!this.graph.getNodeWorldPosition(label.index, this.point)) {
                continue;
            }

            const distance = this.point.distanceTo(camera.position);

            this.point.project(camera);

            const { x, y, z } = this.point;

            if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 1) {
                continue;
            }

            const neighbor = label.element.dataset.role === 'neighbor';
            const alpha = neighbor ? 1 - THREE.MathUtils.smoothstep(distance, config.fadeStart, config.fadeEnd) : 1;

            if (alpha <= 0) {
                continue;
            }

            label.x = ((1 + x) * this.width) / 2;
            label.y = ((1 - y) * this.height) / 2;
            label.visible = true;
            label.alpha = alpha;
        }

        for (const label of this.active) {
            if (!label.visible) {
                continue;
            }

            label.visible = this.place(label);

            if (label.visible)
                label.element.style.transform = `translate3d(${Math.round(label.left)}px,${Math.round(label.top)}px,0)`;
        }

        for (const label of this.pool) {
            const target = label.visible ? label.alpha : 0;

            if (target === label.opacity) {
                continue;
            }

            const next = THREE.MathUtils.damp(label.opacity, target, config.damping, delta);
            label.opacity = Math.abs(next - target) < 0.001 ? target : next;
            label.element.style.opacity = String(label.opacity);
        }
    }

    private place(label: Label): boolean {
        const { gap, margin } = config;
        const { width, height, x, y } = label;

        for (let i = 0; i < directions.length; i++) {
            const direction = (label.direction + i) % directions.length;
            const [dx, dy] = directions[direction]!;
            const left = THREE.MathUtils.clamp(
                x - width / 2 + dx * (width / 2 + gap),
                margin,
                this.width - width - margin,
            );

            const top = THREE.MathUtils.clamp(
                y - height / 2 + dy * (height / 2 + gap),
                margin,
                this.height - height - margin,
            );

            const right = left + width;
            const bottom = top + height;

            let blocked = false;

            for (const other of this.active) {
                if (
                    (other === label || label.element.dataset.role === 'neighbor') &&
                    other.visible &&
                    other.x > left - margin &&
                    other.x < right + margin &&
                    other.y > top - margin &&
                    other.y < bottom + margin
                ) {
                    blocked = true;
                    break;
                }
            }

            if (blocked) {
                continue;
            }

            for (const other of this.active) {
                if (other === label) {
                    break;
                }

                if (
                    other.visible &&
                    left < other.left + other.width + margin &&
                    right > other.left - margin &&
                    top < other.top + other.height + margin &&
                    bottom > other.top - margin
                ) {
                    blocked = true;
                    break;
                }
            }

            if (blocked) {
                continue;
            }

            label.left = left;
            label.top = top;
            label.direction = direction;
            return true;
        }
        return false;
    }

    dispose(): void {
        for (const label of this.pool) {
            label.element.remove();
        }
    }
}
