export type KnowledgeCategory = 'mathematics' | 'physics' | 'biology' | 'technology' | 'philosophy';

export type KnowledgeRelation = 'related-to' | 'depends-on' | 'part-of' | 'influences';

export interface KnowledgeNode {
    id: string;
    label: string;
    description: string;
    lesson?: {
        keyword: string;
        example: string;
        question: string;
        answer: string;
    };
    wikipediaUrl?: string;
    category: KnowledgeCategory;
    importance: number;
}

export interface KnowledgeEdge {
    source: string;
    target: string;
    relation: KnowledgeRelation;
    explanation: string;
    weight: number;
}

export interface KnowledgeGraph {
    nodes: KnowledgeNode[];
    edges: KnowledgeEdge[];
}

export interface TopicDetails {
    node: KnowledgeNode;
    previous: KnowledgeNode | undefined;
    related: { node: KnowledgeNode; relation: KnowledgeRelation; explanation: string; incoming: boolean }[];
}
