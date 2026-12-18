export const hoverRingFragmentShader = /* glsl */ `
    varying float vSelected;
    uniform float uSelectionRadius;
    uniform float uSelectionThickness;
    uniform float uSelectionSpeed;
    uniform float uSelectionIntensity;
    uniform float uTime;

    uniform float uInnerRadius;
    uniform float uOuterRadius;
    uniform float uThickness;

    uniform float uRotationSpeed;
    uniform float uIntensity;

    uniform float uTickCount;

    uniform float uPulseSpeed;
    uniform float uPulseIntensity;

    varying vec2 vUv;
    varying vec3 vColor;
    varying float vHover;

    const float TAU = 6.28318530718;

    float ringMask(
        float radius,
        float targetRadius,
        float thickness,
        float aa
    ) {
        float distanceToRing = abs(
            radius - targetRadius
        );

        return 1.0 - smoothstep(
            thickness,
            thickness + aa,
            distanceToRing
        );
    }

    void main() {
        vec2 p = vUv * 2.0 - 1.0;

        float radius = length(p);

        float aa = max(fwidth(radius), 0.001);

        if (
            max(vHover, vSelected) < 0.001 ||
            radius >= 1.0 ||
            radius < 0.1
        ) {
            discard;
        }

        float angle = atan(p.y, p.x);

        float rotation = uTime * uRotationSpeed;

        // Inner ring
        float innerRing = ringMask(
            radius,
            uInnerRadius,
            uThickness,
            aa
        );

        // Outer ring
        float outerRing = ringMask(
            radius,
            uOuterRadius,
            uThickness * 0.6,
            aa
        );

        // Rotating inner segments
        float innerSegments = smoothstep(
            0.15,
            0.25,
            sin((angle + rotation) * 3.0)
        );

        // Counter-rotating outer segments
        float outerSegments = smoothstep(
            0.55,
            0.65,
            sin((angle - rotation * 0.7) * 5.0)
        );

        float inner =
            innerRing *
            (0.18 + innerSegments * 0.82);

        float outer =
            outerRing *
            (0.10 + outerSegments * 0.55);

        // HUD ticks
        float tickAngle =
            fract(angle / TAU * uTickCount);

        float tickMask =
            1.0 - smoothstep(
                0.04,
                0.12,
                abs(tickAngle - 0.5)
            );

        float tickArea =
            smoothstep(0.79, 0.81, radius) *
            (1.0 - smoothstep(0.85, 0.87, radius));

        float ticks = tickMask * tickArea;

        // Expanding energy wave
        float pulseProgress = fract(
            uTime * uPulseSpeed
        );

        float pulseRadius = mix(
            0.55,
            0.97,
            pulseProgress
        );

        float pulse = ringMask(
            radius,
            pulseRadius,
            uThickness * 0.8,
            aa
        );

        pulse *=
            sin(pulseProgress * 3.14159265) *
            uPulseIntensity;

        // Combine all holographic layers
        float mask =
            inner +
            outer +
            ticks * 0.35 +
            pulse;

        vec3 color = mix(
            vColor,
            vec3(1.0),
            0.15
        );

        float arcs = smoothstep(0.35, 0.55, cos(4.0 * (angle - uTime * uSelectionSpeed)));
        float selection = ringMask(radius, uSelectionRadius, uSelectionThickness, aa)
            * (0.32 + 0.68 * arcs) * vSelected * uSelectionIntensity;

        float alpha = clamp(
            mask * vHover,
            0.0,
            1.0
        );

        gl_FragColor = vec4(
            color,
            clamp(alpha * uIntensity + selection, 0.0, 1.0)
        );

        #include <colorspace_fragment>
    }
`;
