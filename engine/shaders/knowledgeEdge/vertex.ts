export const knowledgeEdgeVertexShader = /* glsl */ `
    attribute float aWeight;
    attribute float aProgress;
    attribute float aPhase;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;
    varying float vPhase;

    void main() {
        vColor = color;
        vWeight = aWeight;
        vProgress = aProgress;
        vPhase = aPhase;

        gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(position, 1.0);
    }
`;
