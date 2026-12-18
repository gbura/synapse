import * as THREE from 'three';
import { VISUAL_CONFIG } from '../config/visual';

export class ParticleSystem {
    readonly points: THREE.Points;

    private geometry: THREE.BufferGeometry;
    private material: THREE.PointsMaterial;

    constructor(count: number = VISUAL_CONFIG.particles.count) {
        this.geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const innerColor = new THREE.Color(VISUAL_CONFIG.particles.innerColor);

        const outerColor = new THREE.Color(VISUAL_CONFIG.particles.outerColor);

        const mixedColor = new THREE.Color();

        const arms = 5;
        const radius = 65;
        const spin = 1.8;
        const randomness = 0.35;

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;

            // More particles near the center
            const distance = Math.pow(Math.random(), 1.6) * radius;

            const armAngle = ((i % arms) / arms) * Math.PI * 2;
            const spinAngle = distance * spin * 0.04;

            const randomOffset = () => (Math.random() - 0.5) * randomness * distance;

            const angle = armAngle + spinAngle;

            positions[i3] = Math.cos(angle) * distance + randomOffset();

            positions[i3 + 1] = randomOffset() * 0.45;

            positions[i3 + 2] = Math.sin(angle) * distance + randomOffset();

            // Normalized radial distance
            const normalizedDistance = Math.min(distance / radius, 1);

            // Color gradient based on distance
            mixedColor.copy(innerColor).lerp(outerColor, normalizedDistance);

            // Radial brightness attenuation
            const brightness = THREE.MathUtils.lerp(
                VISUAL_CONFIG.particles.centerBrightness,
                VISUAL_CONFIG.particles.outerBrightness,
                Math.pow(normalizedDistance, VISUAL_CONFIG.particles.brightnessFalloff),
            );

            mixedColor.multiplyScalar(brightness);

            mixedColor.toArray(colors, i3);
        }

        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        this.material = new THREE.PointsMaterial({
            size: VISUAL_CONFIG.particles.size,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: VISUAL_CONFIG.particles.opacity,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        this.points = new THREE.Points(this.geometry, this.material);

        this.points.rotation.x = VISUAL_CONFIG.particles.tilt;
    }

    update(delta: number) {
        this.points.rotation.y += delta * VISUAL_CONFIG.particles.rotationSpeed;
    }

    dispose() {
        this.geometry.dispose();
        this.material.dispose();
    }
}
