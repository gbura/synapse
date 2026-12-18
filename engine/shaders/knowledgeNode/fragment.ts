export const knowledgeNodeFragmentShader = /* glsl */ `
    varying float vSelected;
    uniform float uTime;
    uniform float uPulseSpeed;
    uniform float uPulseIntensity;
    uniform float uSelectionEmission;
    uniform float uSelectionGlow;
    uniform float uCoreRadius;
    uniform float uGlowFalloff;
    uniform float uGlowIntensity;
    uniform float uEmissionIntensity;

    uniform float uHoverEmissionBoost;
    uniform float uHoverGlowBoost;

    varying vec2 vUv;
    varying vec3 vColor;
    varying float vHover;
    varying float vConnected;
    uniform float uFocus;
    uniform float uDim;
    uniform float uConnectedBrightness;

    void main() {
        vec2 centeredUv = vUv * 2.0 - 1.0;

        float distanceFromCenter = length(centeredUv);

        if (distanceFromCenter >= 1.0) {
            discard;
        }

        float hover = clamp(vHover, 0.0, 1.0);

        float breath = vSelected * (1.0 + sin(uTime * uPulseSpeed) * uPulseIntensity);

        float emissionIntensity =
            uEmissionIntensity +
            max(hover * uHoverEmissionBoost, breath * uSelectionEmission);

        float glowIntensity =
            uGlowIntensity +
            max(hover * uHoverGlowBoost, breath * uSelectionGlow);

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

        // Selection and neighbor weights are disjoint portions of the global focus.
        float background = max(0.0, uFocus - vSelected - vConnected);
        float brightness = 1.0 - background * (1.0 - uDim) * (1.0 - hover)
            + vConnected * (uConnectedBrightness - 1.0);

        gl_FragColor = vec4(color * brightness, alpha);

        #include <colorspace_fragment>
    }
`;
