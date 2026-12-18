export const hoverRingVertexShader = /* glsl */ `
    attribute float aHover;

    varying vec2 vUv;
    varying vec3 vColor;
    varying float vHover;

    void main() {
        vUv = uv;
        vColor = instanceColor;
        vHover = aHover;

        vec4 instancePosition =
            instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

        vec4 viewPosition =
            modelViewMatrix * instancePosition;

        float scaleX = length(instanceMatrix[0].xyz);
        float scaleY = length(instanceMatrix[1].xyz);

        float appearanceScale = mix(
            0.75,
            1.0,
            aHover
        );

        viewPosition.xy +=
            position.xy *
            vec2(scaleX, scaleY) *
            appearanceScale;

        gl_Position =
            projectionMatrix * viewPosition;
    }
`;
