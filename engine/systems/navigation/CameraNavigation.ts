import { gsap } from 'gsap';
import { MathUtils, Vector3 } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VISUAL_CONFIG } from '../../config/visual';
import type { KnowledgeGraphSystem } from '../KnowledgeGraphSystem';

const travel = VISUAL_CONFIG.navigation;

export class CameraNavigation {
    private readonly ease = gsap.parseEase(travel.ease);
    private readonly origin = new Vector3();
    private readonly destination = new Vector3();
    private readonly offset = new Vector3();
    private index: number | undefined;
    private duration = 0;
    private elapsed = 0;

    constructor(
        private controls: OrbitControls,
        private graph: KnowledgeGraphSystem,
    ) {
        controls.addEventListener('start', this.cancel);
    }

    private cancel = () => {
        this.index = undefined;
    };

    navigate = (id: string | null) => {
        this.index = id === null ? undefined : this.graph.getNodeIndex(id);
        if (this.index === undefined) {
            return
        };

        const { controls } = this;
        this.origin.copy(controls.target);
        this.offset.subVectors(controls.object.position, this.origin);

        // Consume pending orbit and pan damping without displaying the residual motion.
        const damping = controls.enableDamping;
        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = damping;
        controls.target.copy(this.origin);
        controls.object.position.addVectors(this.origin, this.offset);
        controls.update();
        this.elapsed = 0;
    };

    update(delta: number) {
        if (this.index === undefined) {
            return
        };

        this.graph.updateWorldMatrices();
        
        if (!this.graph.getNodeWorldPosition(this.index, this.destination)) {
            this.cancel();
            return;
        }

        const { controls, offset } = this;
        const distance = MathUtils.clamp(travel.distance, controls.minDistance, controls.maxDistance);
        
        if (this.elapsed === 0) {
            const path = this.origin.distanceTo(this.destination) + Math.abs(offset.length() - distance);
            this.duration = MathUtils.clamp(path / travel.speed, travel.minDuration, travel.maxDuration);
        }

        this.elapsed += delta;
        const progress = this.ease(Math.min(this.elapsed / this.duration, 1));
        controls.target.lerpVectors(this.origin, this.destination, progress);
        // Keep the viewing direction stable, even when crossing the orbit center.
        const radius = MathUtils.lerp(offset.length(), distance, progress);
        controls.object.position.copy(offset).setLength(radius).add(controls.target);
        
        if (this.elapsed >= this.duration) {
            this.cancel()
        };
    }

    dispose() {
        this.cancel();
        this.controls.removeEventListener('start', this.cancel);
    }
}
