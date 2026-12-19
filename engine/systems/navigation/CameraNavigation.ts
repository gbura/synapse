import { gsap } from 'gsap';
import { MathUtils, Spherical, Vector3 } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VISUAL_CONFIG } from '../../config/visual';
import type { KnowledgeGraphSystem } from '../KnowledgeGraphSystem';

const travel = VISUAL_CONFIG.navigation;

export class CameraNavigation {
    private readonly ease = gsap.parseEase(travel.ease);
    private readonly origin = new Vector3();
    private readonly destination = new Vector3();
    private readonly offset = new Vector3();
    private readonly start = new Spherical();
    private readonly end = new Spherical();
    private readonly orbit = new Spherical();
    private readonly history: { id: string; orbit: Spherical }[] = [];
    private overview?: { target: Vector3; orbit: Spherical };
    private topic: string | null = null;
    private index: number | undefined;
    private mode: 'idle' | 'travel' | 'home' | 'follow' = 'idle';
    private duration = 0;
    private elapsed = 0;

    constructor(
        private controls: OrbitControls,
        private graph: KnowledgeGraphSystem,
    ) {
        controls.addEventListener('start', this.interrupt);
    }

    private interrupt = () => {
        if (this.mode === 'travel' || this.mode === 'home') {
            this.mode = 'idle';
        }
    };

    private flushDamping() {
        const { controls } = this;
        const damping = controls.enableDamping;
        controls.enableDamping = false;
        controls.update();
        controls.enableDamping = damping;
    }

    previousTopic = () => this.history.at(-1)?.id;

    navigate = (id: string | null, action: 'select' | 'back' | 'overview' | 'home' = 'select') => {
        const { controls } = this;
        if (id === null && (this.mode === 'home' || (action !== 'home' && !this.overview))) {
            return
        };
        const index = id === null ? undefined : this.graph.getNodeIndex(id);

        if (id !== null && index === undefined) {
            return;
        }

        this.origin.copy(controls.target);
        this.offset.subVectors(controls.object.position, this.origin);
        this.start.setFromVector3(this.offset);

        if (id === null) {
            if (action === 'home') {
                this.end.setFromVector3(this.destination.subVectors(controls.position0, controls.target0));
                this.destination.copy(controls.target0);
            } else if (this.overview) {
                this.destination.copy(this.overview.target);
                this.end.copy(this.overview.orbit);
            }
            this.overview = undefined;
            this.history.length = 0;
        } else if (action === 'back' && id === this.previousTopic()) {
            this.end.copy(this.history.pop()!.orbit);
        } else {
            this.overview ??= { target: this.origin.clone(), orbit: this.start.clone() };
            if (this.topic !== null && this.topic !== id) {
                this.history.push({
                    id: this.topic,
                    orbit: this.mode === 'travel' ? this.end.clone() : this.start.clone(),
                });
            }
            this.end.copy(this.start);
            this.end.radius = MathUtils.clamp(travel.distance, controls.minDistance, controls.maxDistance);
        }
        // Take the shorter route across the azimuth seam.
        const angle = this.end.theta - this.start.theta;
        this.end.theta = this.start.theta + Math.atan2(Math.sin(angle), Math.cos(angle));
        this.topic = id;
        this.index = index;
        this.mode = action === 'home' ? 'home' : 'travel';
        this.elapsed = 0;

        // Consume pending orbit and pan damping without displaying the residual motion.
        this.flushDamping();
        controls.target.copy(this.origin);
        controls.object.position.addVectors(this.origin, this.offset);
        controls.update();
    };

    update(delta: number) {
        if (this.mode === 'idle') {
            return;
        }

        const { controls } = this;
        if (this.mode === 'follow') {
            // A manual pan moves the orbit center away from the last tracked position.
            if (controls.target.distanceToSquared(this.destination) > 1e-10) {
                this.mode = 'idle';
                return;
            }

            this.offset.subVectors(controls.object.position, controls.target);
        }

        if (this.index !== undefined) {
            this.graph.updateWorldMatrices();

            if (!this.graph.getNodeWorldPosition(this.index, this.destination)) {
                this.mode = 'idle';
                return;
            }
        }

        if (this.mode === 'follow') {
            controls.target.copy(this.destination);
            controls.object.position.addVectors(this.destination, this.offset);
            return;
        }

        if (this.elapsed === 0) {
            const path = this.origin.distanceTo(this.destination) + Math.abs(this.start.radius - this.end.radius);
            this.duration = MathUtils.clamp(path / travel.speed, travel.minDuration, travel.maxDuration);
        }

        this.elapsed += delta;

        const progress = this.ease(Math.min(this.elapsed / this.duration, 1));
        controls.target.lerpVectors(this.origin, this.destination, progress);
        this.orbit.set(
            MathUtils.lerp(this.start.radius, this.end.radius, progress),
            MathUtils.lerp(this.start.phi, this.end.phi, progress),
            MathUtils.lerp(this.start.theta, this.end.theta, progress),
        );

        controls.object.position.setFromSpherical(this.orbit).add(controls.target);

        if (this.elapsed >= this.duration) {
            this.mode = this.index === undefined ? 'idle' : 'follow';
        }
    }

    dispose() {
        this.mode = 'idle';
        this.history.length = 0;
        this.overview = undefined;
        this.controls.removeEventListener('start', this.interrupt);
    }
}
