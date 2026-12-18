export const knowledgeNodeFragmentShader = /* glsl */ `
    uniform float uCoreRadius;
    uniform float uGlowFalloff;
    uniform float uGlowIntensity;
    uniform float uEmissionIntensity;

    varying vec2 vUv;
    varying vec3 vColor;

    void main() {
        vec2 centeredUv = vUv * 2.0 - 1.0;

        float distanceFromCenter = length(centeredUv);

        if (distanceFromCenter >= 1.0) {
            discard;
        }

        float core = 1.0 - smoothstep(
            0.0,
            uCoreRadius,
            distanceFromCenter
        );

        float glow = pow(
            max(1.0 - distanceFromCenter, 0.0),
            uGlowFalloff
        ) * uGlowIntensity;

        vec3 color = mix(
            vColor,
            vec3(1.0),
            core
        );

        color *= 1.0 + core * uEmissionIntensity;

        float alpha = clamp(core + glow, 0.0, 1.0);

        gl_FragColor = vec4(color, alpha);

        #include <colorspace_fragment>
    }
`;
