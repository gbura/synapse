export const knowledgeEdgeFragmentShader = /* glsl */ `
    uniform float uMinOpacity;
    uniform float uMaxOpacity;
    uniform float uIntensity;

    varying vec3 vColor;
    varying float vWeight;
    varying float vProgress;

    void main() {
        float weight = clamp(vWeight, 0.0, 1.0);

        float opacity = mix(
            uMinOpacity,
            uMaxOpacity,
            weight
        );

        vec3 color = vColor * uIntensity;

        gl_FragColor = vec4(color, opacity);

        #include <colorspace_fragment>
    }
`;
