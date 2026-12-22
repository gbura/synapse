import { knowledgeGraph } from './knowledgeGraph';

const routes = [
    {
        title: 'How does math power AI?',
        ids: ['mathematics', 'linear-algebra', 'neural-networks', 'artificial-intelligence'],
    },
    { title: 'What inspired neural networks?', ids: ['physics', 'biology', 'neuroscience', 'neural-networks'] },
    {
        title: 'Can a computer make a fair decision?',
        ids: ['computer-science', 'artificial-intelligence', 'philosophy'],
    },
];

const nodes = new Map(knowledgeGraph.nodes.map((node) => [node.id, node]));

export const discoveryPaths = routes.map(({ title, ids }) => {
    const steps = ids.map((id, index) => {
        const node = nodes.get(id);

        if (!node) {
            throw new Error('Unknown discovery topic: ' + id);
        }

        const nextId = ids[index + 1];

        if (!nextId) {
            return { node, explanation: null };
        }

        const edge = knowledgeGraph.edges.find(
            ({ source, target }) => (source === id && target === nextId) || (source === nextId && target === id),
        );

        if (!edge) {
            throw new Error('Missing discovery connection: ' + id + ' to ' + nextId);
        }

        return { node, explanation: edge.explanation };
    });

    return { title, steps };
});

export type DiscoveryPath = (typeof discoveryPaths)[number];
