export const knowledgeNodeVertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vColor;

    void main() {
        vUv = uv;
        vColor = instanceColor;

        vec4 instancePosition =
            instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

        vec4 viewPosition =
            modelViewMatrix * instancePosition;

        float scaleX = length(instanceMatrix[0].xyz);
        float scaleY = length(instanceMatrix[1].xyz);

        viewPosition.xy += position.xy * vec2(scaleX, scaleY);

        gl_Position = projectionMatrix * viewPosition;
    }
`;
