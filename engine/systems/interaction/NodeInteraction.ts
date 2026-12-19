import type { NodePicking } from './NodePicking';
import type { NodeSelectionSystem } from './NodeSelectionSystem';

const DRAG_THRESHOLD = 5;

export class NodeInteraction {
    private activePointerId: number | null = null;

    private pointerDownX = 0;
    private pointerDownY = 0;

    private isDragging = false;

    private pressedNodeId: string | null = null;

    constructor(
        private canvas: HTMLCanvasElement,
        private picking: NodePicking,
        private selection: NodeSelectionSystem,
        private previousTopic: () => string | undefined,
    ) {
        this.canvas.addEventListener('pointerdown', this.handlePointerDown);

        window.addEventListener('pointermove', this.handlePointerMove);
        window.addEventListener('pointerup', this.handlePointerUp);
        window.addEventListener('pointercancel', this.resetPointer);
        window.addEventListener('blur', this.resetPointer);
        window.addEventListener('keydown', this.handleKeyDown);
    }

    private handlePointerDown = (event: PointerEvent): void => {
        if (!event.isPrimary || this.activePointerId !== null) {
            this.resetPointer();

            return;
        }

        if (event.button !== 0) {
            return;
        }

        this.activePointerId = event.pointerId;

        this.pointerDownX = event.clientX;
        this.pointerDownY = event.clientY;

        this.isDragging = false;

        const node = this.picking.pickAt(event.clientX, event.clientY);

        this.pressedNodeId = node?.id ?? null;
    };

    private handlePointerMove = (event: PointerEvent): void => {
        if (event.pointerId !== this.activePointerId || this.isDragging) {
            return;
        }

        const deltaX = event.clientX - this.pointerDownX;
        const deltaY = event.clientY - this.pointerDownY;

        const distanceSquared = deltaX * deltaX + deltaY * deltaY;

        if (distanceSquared > DRAG_THRESHOLD * DRAG_THRESHOLD) {
            this.isDragging = true;
        }
    };

    private handlePointerUp = (event: PointerEvent): void => {
        if (event.pointerId !== this.activePointerId) {
            return;
        }

        this.handlePointerMove(event);

        const wasDragging = this.isDragging;
        const pressedNodeId = this.pressedNodeId;

        this.resetPointer();

        if (wasDragging || event.button !== 0) {
            return;
        }

        const rect = this.canvas.getBoundingClientRect();

        if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        ) {
            return;
        }

        const node = this.picking.pickAt(event.clientX, event.clientY);

        if ((node?.id ?? null) !== pressedNodeId) {
            return;
        }

        if (node) {
            this.selection.select(node.id);

            console.log('[SYNAPSE] Selected node:', node);
        } else {
            this.selection.clear();

            console.log('[SYNAPSE] Selection cleared');
        }
    };

    private handleKeyDown = (event: KeyboardEvent): void => {
        if (
            event.defaultPrevented ||
            event.repeat ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            (event.target instanceof HTMLElement &&
                (event.target.isContentEditable || event.target.closest('input, textarea, select')))
        )
            return;

        if (event.key === 'Backspace' && this.selection.hasSelection()) {
            event.preventDefault();
            this.resetPointer();
            const previous = this.previousTopic();
            if (previous !== undefined) this.selection.select(previous, true);
            else this.selection.clear();
        } else if (event.key === 'Escape') {
            this.resetPointer();
            this.selection.clear('home');
        }
    };

    private resetPointer = (): void => {
        this.activePointerId = null;
        this.isDragging = false;
        this.pressedNodeId = null;
    };

    dispose(): void {
        this.canvas.removeEventListener('pointerdown', this.handlePointerDown);

        window.removeEventListener('pointermove', this.handlePointerMove);
        window.removeEventListener('pointerup', this.handlePointerUp);
        window.removeEventListener('pointercancel', this.resetPointer);
        window.removeEventListener('blur', this.resetPointer);
        window.removeEventListener('keydown', this.handleKeyDown);

        this.resetPointer();
    }
}
