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
    varying float vConnected;
    uniform float uFocus;
    uniform float uDim;
    uniform float uConnectedBrightness;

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

        // Apply focus to the entire line, including its moving pulse.
        float background = max(0.0, uFocus - vConnected);
        float brightness = 1.0 - background * (1.0 - uDim) * (1.0 - hover)
            + vConnected * (uConnectedBrightness - 1.0) * (1.0 - hover);

        gl_FragColor = vec4(color * brightness, opacity);

        #include <colorspace_fragment>
    }
`;
