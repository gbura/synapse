export const knowledgeNodeFragmentShader = /* glsl */ `
    uniform float uCoreRadius;
    uniform float uGlowFalloff;
    uniform float uGlowIntensity;
    uniform float uEmissionIntensity;

    uniform float uHoverEmissionBoost;
    uniform float uHoverGlowBoost;

    varying vec2 vUv;
    varying vec3 vColor;
    varying float vHover;

    void main() {
        vec2 centeredUv = vUv * 2.0 - 1.0;

        float distanceFromCenter = length(centeredUv);

        if (distanceFromCenter >= 1.0) {
            discard;
        }

        float hover = clamp(vHover, 0.0, 1.0);

        float emissionIntensity =
            uEmissionIntensity +
            hover * uHoverEmissionBoost;

        float glowIntensity =
            uGlowIntensity +
            hover * uHoverGlowBoost;

        float core = 1.0 - smoothstep(
            0.0,
            uCoreRadius,
            distanceFromCenter
        );

        float glow = pow(
            max(1.0 - distanceFromCenter, 0.0),
            uGlowFalloff
        ) * glowIntensity;

        vec3 color = mix(
            vColor,
            vec3(1.0),
            core
        );

        color *= 1.0 + core * emissionIntensity;

        float alpha = clamp(
            core + glow,
            0.0,
            1.0
        );

        gl_FragColor = vec4(color, alpha);

        #include <colorspace_fragment>
    }
`;
