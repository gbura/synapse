export class NodeSelectionSystem {
    private selectedNodeId: string | null = null;

    constructor(private onSelect?: (id: string | null, action: 'select' | 'back' | 'overview' | 'home') => void) {}

    getSelectedNodeId(): string | null {
        return this.selectedNodeId;
    }

    select(nodeId: string, returning = false): void {
        this.selectedNodeId = nodeId;
        this.onSelect?.(nodeId, returning ? 'back' : 'select');
    }

    clear(destination: 'overview' | 'home' = 'overview'): void {
        this.selectedNodeId = null;
        this.onSelect?.(null, destination);
    }

    isSelected(nodeId: string): boolean {
        return this.selectedNodeId === nodeId;
    }

    hasSelection(): boolean {
        return this.selectedNodeId !== null;
    }
}
