export const knowledgeEdgeFragmentShader = /* glsl */ `
    uniform float uMinOpacity;
    uniform float uMaxOpacity;
    uniform float uIntensity;

    uniform float uTime;
    uniform float uFlowSpeed;
    uniform float uPulseWidth;
    uniform float uPulseIntensity;

    uniform float uHoverIntensityBoost;
    uniform float uHoverOpacityBoost;
    uniform float uHoverPulseBoost;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;
    varying float vPhase;
    varying float vHover;

    void main() {
        float weight = clamp(vWeight, 0.0, 1.0);
        float hover = clamp(vHover, 0.0, 1.0);

        // Interaction-dependent parameters
        float intensity =
            uIntensity +
            hover * uHoverIntensityBoost;

        float pulseIntensity =
            uPulseIntensity +
            hover * uHoverPulseBoost;

        // Base edge opacity
        float opacity = mix(
            uMinOpacity,
            uMaxOpacity,
            weight
        );

        opacity = clamp(
            opacity + hover * uHoverOpacityBoost,
            0.0,
            1.0
        );

        // Energy flow
        float pulsePosition = fract(
            uTime * uFlowSpeed + vPhase
        );

        float dist = abs(
            vProgress - pulsePosition
        );

        float pulse = 1.0 - smoothstep(
            0.0,
            uPulseWidth,
            dist
        );

        // Fade energy near node centers
        float fade =
            smoothstep(0.0, 0.08, vProgress) *
            (1.0 - smoothstep(
                0.92,
                1.0,
                vProgress
            ));

        pulse *= fade;

        // Base edge color
        vec3 color = vColor * intensity;

        // Energy pulse color
        vec3 energyColor = mix(
            vColor,
            vec3(1.0),
            0.65
        );

        color +=
            energyColor *
            pulse *
            pulseIntensity *
            weight;

        opacity = max(
            opacity,
            pulse * weight
        );

        gl_FragColor = vec4(color, opacity);

        #include <colorspace_fragment>
    }
`;
