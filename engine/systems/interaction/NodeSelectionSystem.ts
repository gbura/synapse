export class NodeSelectionSystem {
    private selectedNodeId: string | null = null;

    constructor(private onSelect?: (id: string | null, returning: boolean) => void) {}

    getSelectedNodeId(): string | null {
        return this.selectedNodeId;
    }

    select(nodeId: string, returning = false): void {
        this.selectedNodeId = nodeId;
        this.onSelect?.(nodeId, returning);
    }

    clear(): void {
        this.selectedNodeId = null;
        this.onSelect?.(null, false);
    }

    isSelected(nodeId: string): boolean {
        return this.selectedNodeId === nodeId;
    }

    hasSelection(): boolean {
        return this.selectedNodeId !== null;
    }
}
