export const hoverRingVertexShader = /* glsl */ `
    attribute float aHover;
    attribute float aSelected;
    varying float vSelected;

    varying vec2 vUv;
    varying vec3 vColor;
    varying float vHover;

    void main() {
        if (max(aHover, aSelected) <= 0.0) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
        }
        vUv = uv;
        vColor = instanceColor;
        vHover = aHover;
        vSelected = aSelected;

        vec4 instancePosition =
            instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);

        vec4 viewPosition =
            modelViewMatrix * instancePosition;

        float scaleX = length(instanceMatrix[0].xyz);
        float scaleY = length(instanceMatrix[1].xyz);

        float appearanceScale = mix(
            0.75,
            1.0,
            max(aHover, aSelected)
        );

        viewPosition.xy +=
            position.xy *
            vec2(scaleX, scaleY) *
            appearanceScale;

        gl_Position =
            projectionMatrix * viewPosition;
    }
`;
