export class NodeSelectionSystem {
    private selectedNodeId: string | null = null;

    getSelectedNodeId(): string | null {
        return this.selectedNodeId;
    }

    select(nodeId: string): void {
        if (this.selectedNodeId === nodeId) {
            return;
        }

        this.selectedNodeId = nodeId;
    }

    clear(): void {
        this.selectedNodeId = null;
    }

    isSelected(nodeId: string): boolean {
        return this.selectedNodeId === nodeId;
    }

    hasSelection(): boolean {
        return this.selectedNodeId !== null;
    }
}
