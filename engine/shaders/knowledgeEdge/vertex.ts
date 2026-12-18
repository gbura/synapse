export const knowledgeEdgeVertexShader = /* glsl */ `
    attribute float aWeight;
    attribute float aProgress;
    attribute float aPhase;
    attribute float aHover;
    attribute float aConnected;
    varying float vConnected;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;
    varying float vPhase;
    varying float vHover;

    void main() {
        vColor = color;
        vWeight = aWeight;
        vProgress = aProgress;
        vPhase = aPhase;
        vHover = aHover;
        vConnected = aConnected;

        gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(position, 1.0);
    }
`;
