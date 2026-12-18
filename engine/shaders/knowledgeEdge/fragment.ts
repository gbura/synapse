export const knowledgeEdgeFragmentShader = /* glsl */ `
    uniform float uMinOpacity;
    uniform float uMaxOpacity;
    uniform float uIntensity;

    uniform float uTime;
    uniform float uFlowSpeed;
    uniform float uPulseWidth;
    uniform float uPulseIntensity;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;
    varying float vPhase;

    void main() {
        float weight = clamp(vWeight, 0.0, 1.0);

        float opacity = mix(
            uMinOpacity,
            uMaxOpacity,
            weight
        );

        // Animated pulse position
        float pulsePosition = fract(
            uTime * uFlowSpeed + vPhase
        );

        // Distance from the pulse
        float dist = abs(
            vProgress - pulsePosition
        );

        // Smooth pulse profile
        float pulse = 1.0 - smoothstep(
            0.0,
            uPulseWidth,
            dist
        );

        // Fade near the endpoints
        float fade =
            smoothstep(0.0, 0.08, vProgress) *
            (1.0 - smoothstep(0.92, 1.0, vProgress));

        pulse *= fade;

        // Base edge color
        vec3 color = vColor * uIntensity;

        // HDR energy emission
        vec3 energyColor = mix(
            vColor,
            vec3(1.0),
            0.65
        );

        color += energyColor
            * pulse
            * uPulseIntensity
            * weight;

        opacity = max(opacity, pulse * weight);

        gl_FragColor = vec4(color, opacity);

        #include <colorspace_fragment>
    }
`;
