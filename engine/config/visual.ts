import type { KnowledgeCategory } from '../../types/knowledge';

export const VISUAL_CONFIG = {
    scene: {
        background: '#020308',
        maxPixelRatio: 2,
        exposure: 1.0,
    },

    navigation: {
        distance: 32,
        speed: 55,
        minDuration: 0.65,
        maxDuration: 2.4,
        ease: 'power2.inOut',
    },

    bloom: {
        strength: 0.45,
        radius: 0.3,
        threshold: 1.0,
    },

    particles: {
        count: 15000,

        innerColor: '#a7fff3',
        outerColor: '#176b85',

        size: 0.16,
        opacity: 0.55,

        centerBrightness: 0.25,
        outerBrightness: 1.0,
        brightnessFalloff: 0.5,

        tilt: 0.35,
        rotationSpeed: 0.015,
    },

    knowledge: {
        rotationSpeed: 0.012,

        nodes: {
            planeSize: 6,

            minScale: 0.6,
            importanceScale: 1.4,

            coreRadius: 0.14,
            glowFalloff: 3.0,
            glowIntensity: 0.75,
            emissionIntensity: 1.2,
        },

        edges: {
            minOpacity: 0.15,
            maxOpacity: 0.85,
            intensity: 1.2,

            flowSpeed: 0.25,
            pulseWidth: 0.07,
            pulseIntensity: 3.0,
        },
    },

    interaction: {
        pickingRadiusFactor: 0.55,

        hover: {
            scaleMultiplier: 1.3,
            damping: 8.0,

            emissionBoost: 2.5,
            glowBoost: 0.8,

            edgeIntensityBoost: 1.8,
            edgeOpacityBoost: 0.35,
            edgePulseBoost: 2.0,
        },

        ring: {
            planeSize: 8.0,

            innerRadius: 0.55,
            outerRadius: 0.72,

            thickness: 0.012,

            rotationSpeed: 0.55,
            intensity: 1.2,

            tickCount: 48,

            pulseSpeed: 0.5,
            pulseIntensity: 0.25,
        },

        labels: {
            maxNeighbors: 5,
            fadeStart: 135,
            fadeEnd: 210,
            damping: 12,
            gap: 21,
            margin: 6,
        },

        focus: {
            nodeDim: 0.22,
            edgeDim: 0.13,
            nodeBrightness: 1.45,
            edgeBrightness: 2.25,
        },

        selection: {
            scale: 1.45,
            transitionSpeed: 6.0,

            emissionIntensity: 1.8,
            glowIntensity: 1.4,

            pulseSpeed: 2.0,
            pulseIntensity: 0.12,

            ring: {
                radius: 0.92,
                thickness: 0.008,
                rotationSpeed: 0.35,
                intensity: 1.2,
            },
        },
    },

    neural: {
        lineColor: '#36c8cb',
        lineOpacity: 0.24,

        nodeColor: '#a8fff4',
        nodeSize: 0.48,
        nodeOpacity: 0.9,

        rotationSpeed: 0.006,
    },

    categories: {
        mathematics: '#38bdf8',
        physics: '#a78bfa',
        biology: '#34d399',
        technology: '#fbbf24',
        philosophy: '#f472b6',
    } satisfies Record<KnowledgeCategory, string>,
} as const;
