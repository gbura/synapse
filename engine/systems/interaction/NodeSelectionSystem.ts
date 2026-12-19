export class NodeSelectionSystem {
    private selectedNodeId: string | null = null;

    constructor(private onSelect?: (id: string | null) => void) {}

    getSelectedNodeId(): string | null {
        return this.selectedNodeId;
    }

    select(nodeId: string): void {
        this.selectedNodeId = nodeId;
        this.onSelect?.(nodeId);
    }

    clear(): void {
        this.selectedNodeId = null;
        this.onSelect?.(null);
    }

    isSelected(nodeId: string): boolean {
        return this.selectedNodeId === nodeId;
    }

    hasSelection(): boolean {
        return this.selectedNodeId !== null;
    }
}
