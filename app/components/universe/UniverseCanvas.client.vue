<script setup lang="ts">
import { UniverseEngine } from '~~/engine/core/UniverseEngine';

import type { TopicDetails } from '~~/types/knowledge';
import TopicSearch from './TopicSearch.vue';
import TopicPanel from './TopicPanel.vue';

const containerRef = useTemplateRef<HTMLElement | null>('containerRef');

const topic = shallowRef<TopicDetails | null>(null);

let engine: UniverseEngine | null = null;
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
    if (!containerRef.value) {
        return;
    }

    engine = new UniverseEngine(containerRef.value, (details) => {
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
    <TopicSearch @select="engine?.selectTopic($event)" />
    <Transition name="topic" mode="out-in">
        <TopicPanel
            v-if="topic"
            :key="topic.node.id"
            :topic="topic"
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
