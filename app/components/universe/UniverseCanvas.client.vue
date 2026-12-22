<script setup lang="ts">
import { UniverseEngine } from '~~/engine/core/UniverseEngine';

import type { TopicDetails } from '~~/types/knowledge';
import type { DiscoveryPath } from '~~/data/discoveryPaths';
import DiscoveryMenu from './DiscoveryMenu.vue';
import TopicSearch from './TopicSearch.vue';
import TopicPanel from './TopicPanel.vue';

const containerRef = useTemplateRef<HTMLElement | null>('containerRef');

const path = shallowRef<DiscoveryPath | null>(null);
const topic = shallowRef<TopicDetails | null>(null);

const storageKey = 'synapse.savedTopics.v1';

const savedIds = shallowRef<Set<string>>(new Set());
const sessionOnly = ref(false);

function loadSavedTopics() {
    try {
        const ids: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

        if (Array.isArray(ids)) {
            savedIds.value = new Set(ids.filter((id): id is string => typeof id === 'string'));
        }
    } catch {
        sessionOnly.value = true;
    }
}

function toggleSaved(id: string) {
    const next = new Set(savedIds.value);

    if (next.has(id)) {
        next.delete(id);
    } else {
        next.add(id);
    }

    savedIds.value = next;

    try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
        sessionOnly.value = false;
    } catch {
        sessionOnly.value = true;
    }
}

let engine: UniverseEngine | null = null;
let resizeObserver: ResizeObserver | null = null;

function startPath(route: DiscoveryPath) {
    const first = route.steps[0];

    if (!first) {
        return;
    }

    path.value = route;
    engine?.selectTopic(first.node.id);
}

onMounted(() => {
    if (!containerRef.value) {
        return;
    }

    loadSavedTopics();

    engine = new UniverseEngine(containerRef.value, (details) => {
        if (!details || !path.value?.steps.some(({ node }) => node.id === details.node.id)) {
            path.value = null;
        }

        topic.value = details;
    });
    engine.start();

    resizeObserver = new ResizeObserver(() => {
        engine?.resize();
    });

    resizeObserver.observe(containerRef.value);
});

onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    resizeObserver = null;

    engine?.dispose();
    engine = null;
});
</script>

<template>
    <div ref="containerRef" class="universe-canvas" />
    <TopicSearch :saved-ids="savedIds" @select="engine?.selectTopic($event)">
        <DiscoveryMenu @start="startPath" />
    </TopicSearch>
    <Transition name="topic" mode="out-in">
        <TopicPanel
            v-if="topic"
            :key="topic.node.id"
            :topic="topic"
            :path="path"
            @leave-path="path = null"
            :saved="savedIds.has(topic.node.id)"
            :session-only="sessionOnly"
            @toggle-saved="toggleSaved"
            @select="engine?.selectTopic($event)"
            @back="engine?.goBack()"
            @close="engine?.clearSelection()"
        />
    </Transition>
</template>

<style scoped>
.universe-canvas {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
}

.universe-canvas :deep(.node-label) {
    position: absolute;
    top: 0;
    left: 0;
    pointer-events: none;
    user-select: none;
    white-space: nowrap;
    max-width: calc(100% - 12px);
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 4px 9px;
    border-radius: 6px;
    border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
    background: rgb(3 10 22 / 88%);
    color: #d7e5ef;
    font:
        500 12px/16px system-ui,
        sans-serif;
    letter-spacing: 0.02em;
}

.universe-canvas :deep(.node-label[data-role='selected']) {
    border-color: var(--accent);
    box-shadow: 0 0 16px color-mix(in srgb, var(--accent) 25%, transparent);
    color: white;
    font-weight: 700;
}

.universe-canvas :deep(.node-label[data-role='hover']) {
    color: white;
    border-bottom-color: var(--accent);
}
</style>
