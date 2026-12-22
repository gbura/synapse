import type { KnowledgeGraph } from '../types/knowledge';

export const knowledgeGraph: KnowledgeGraph = {
    nodes: [
        {
            id: 'mathematics',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Mathematics',
            label: 'Mathematics',
            description: 'Mathematics uses patterns and logical reasoning to explain how quantities and shapes relate.',
            lesson: {
                keyword: 'patterns',
                example: 'A row of tiles doubles in length each day. After 2, 4 and 8 tiles, you can predict 16.',
                question: 'What rule connects the numbers 3, 6, 12 and 24?',
                answer: 'Each number is twice the previous one.',
            },
            category: 'mathematics',
            importance: 1,
        },
        {
            id: 'linear-algebra',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Linear_algebra',
            label: 'Linear Algebra',
            description:
                'Linear algebra studies vectors and the rules that transform them. A vector can describe a movement.',
            lesson: {
                keyword: 'vectors',
                example:
                    'A matrix is a grid of numbers. One matrix can double the horizontal part of a movement while leaving the vertical part alone.',
                question: 'What happens to a move of 3 steps right and 2 up under that rule?',
                answer: 'It becomes 6 steps right and 2 up.',
            },
            category: 'mathematics',
            importance: 0.8,
        },
        {
            id: 'physics',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Physics',
            label: 'Physics',
            description: 'Physics uses measurements to discover how matter and energy behave.',
            lesson: {
                keyword: 'measurements',
                example:
                    'Roll a ball down a ramp. Measure how far it travels in each second to see how its speed changes.',
                question: 'What would show that the ball is speeding up?',
                answer: 'It travels farther in each successive second.',
            },
            category: 'physics',
            importance: 0.95,
        },
        {
            id: 'biology',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Biology',
            label: 'Biology',
            description: 'Biology explores how living things survive, grow and reproduce.',
            lesson: {
                keyword: 'living things',
                example: 'A plant uses light to make sugars from water and carbon dioxide. Those sugars help it grow.',
                question: 'Where does the carbon in those sugars come from?',
                answer: 'From carbon dioxide in the air.',
            },
            category: 'biology',
            importance: 0.9,
        },
        {
            id: 'neuroscience',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Neuroscience',
            label: 'Neuroscience',
            description: 'Neuroscience studies how the brain, spinal cord and nerves send and process signals.',
            lesson: {
                keyword: 'signals',
                example:
                    'Touching a hot surface can trigger a reflex. Your spinal cord can send a command to your muscles before you consciously feel pain.',
                question: 'Why can your hand move before you feel pain?',
                answer: 'The reflex can run through the spinal cord without waiting for a conscious decision.',
            },
            category: 'biology',
            importance: 0.8,
        },
        {
            id: 'computer-science',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Computer_science',
            label: 'Computer Science',
            description:
                'Computer science studies how to represent information and solve problems with algorithms, or precise steps.',
            lesson: {
                keyword: 'algorithms',
                example:
                    'To find a name in a sorted list, check the middle entry. Its position in the alphabet tells you which half to keep.',
                question: 'Why does the list need to be sorted?',
                answer: 'Otherwise the middle entry cannot tell you which half contains the name.',
            },
            category: 'technology',
            importance: 0.95,
        },
        {
            id: 'artificial-intelligence',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Artificial_intelligence',
            label: 'Artificial Intelligence',
            description:
                'Artificial intelligence builds systems that can perform tasks such as recognizing speech, making predictions or planning moves.',
            lesson: {
                keyword: 'making predictions',
                example:
                    'A spam filter learns from messages marked as spam or genuine. It estimates which group a new message belongs to.',
                question: 'What does the filter predict for a new email?',
                answer: 'Whether the message is likely to be spam.',
            },
            category: 'technology',
            importance: 0.9,
        },
        {
            id: 'neural-networks',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Artificial_neural_network',
            label: 'Neural Networks',
            description:
                'A neural network learns patterns by adjusting the strength of connections between simple processing units.',
            lesson: {
                keyword: 'strength of connections',
                example:
                    'A network sees a handwritten 7 and predicts 1. During training, the correct label helps it adjust the connections that shaped its guess.',
                question: 'What changes inside the network as it learns?',
                answer: 'The connection strengths, called weights, change. A network can also adjust other values, such as biases.',
            },
            category: 'technology',
            importance: 0.85,
        },
        {
            id: 'philosophy',
            wikipediaUrl: 'https://en.wikipedia.org/wiki/Philosophy',
            label: 'Philosophy',
            description: 'Philosophy examines basic questions by testing the reasons behind our beliefs.',
            lesson: {
                keyword: 'reasons',
                example:
                    'A stopped clock happens to show the right time. You believe it. Does a correct belief always count as knowledge?',
                question: 'What makes the clock a problem for that claim?',
                answer: 'Your belief is true by luck. The clock gives you no reliable reason to trust it.',
            },
            category: 'philosophy',
            importance: 0.9,
        },
    ],

    edges: [
        {
            source: 'linear-algebra',
            target: 'mathematics',
            relation: 'part-of',
            explanation: 'Linear algebra is the branch of mathematics that studies vectors and linear transformations.',
            weight: 1,
        },
        {
            source: 'physics',
            target: 'mathematics',
            relation: 'depends-on',
            explanation:
                'Physicists use equations to predict motion, such as how far a ball will travel in one second.',
            weight: 0.95,
        },
        {
            source: 'neuroscience',
            target: 'biology',
            relation: 'part-of',
            explanation:
                'Neuroscience studies the nervous system, including how living cells called neurons pass signals to one another.',
            weight: 0.9,
        },
        {
            source: 'artificial-intelligence',
            target: 'computer-science',
            relation: 'part-of',
            explanation:
                'AI is a field of computer science that develops algorithms for tasks such as planning a route.',
            weight: 0.95,
        },
        {
            source: 'neural-networks',
            target: 'artificial-intelligence',
            relation: 'part-of',
            explanation:
                'Neural networks are one way to build AI systems that recognize patterns, such as handwritten digits.',
            weight: 0.9,
        },
        {
            source: 'neural-networks',
            target: 'linear-algebra',
            relation: 'depends-on',
            explanation:
                'A neural network layer can multiply a vector of inputs by a matrix of weights. Both are tools of linear algebra.',
            weight: 0.95,
        },
        {
            source: 'neuroscience',
            target: 'neural-networks',
            relation: 'influences',
            explanation: 'The way neurons combine incoming signals inspired the design of artificial neural networks.',
            weight: 0.8,
        },
        {
            source: 'computer-science',
            target: 'mathematics',
            relation: 'depends-on',
            explanation:
                'Computer scientists use mathematical logic to check whether an algorithm always gives the right answer.',
            weight: 0.9,
        },
        {
            source: 'philosophy',
            target: 'artificial-intelligence',
            relation: 'related-to',
            explanation:
                'When an AI system makes a decision, philosophy helps us ask what would make that decision fair.',
            weight: 0.6,
        },
        {
            source: 'biology',
            target: 'physics',
            relation: 'related-to',
            explanation: 'The physics of fluid flow helps explain how blood moves through vessels.',
            weight: 0.65,
        },
    ],
};
