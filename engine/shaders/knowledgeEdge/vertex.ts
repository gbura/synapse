export const knowledgeEdgeVertexShader = /* glsl */ `
    attribute float aWeight;
    attribute float aProgress;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;

    void main() {
        vColor = color;
        vWeight = aWeight;
        vProgress = aProgress;

        gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(position, 1.0);
    }
`;
