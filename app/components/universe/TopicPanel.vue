<script setup lang="ts">
import type { KnowledgeRelation, TopicDetails } from '~~/types/knowledge';
import { VISUAL_CONFIG } from '~~/engine/config/visual';

defineProps<{ topic: TopicDetails }>();
defineEmits<{ close: []; select: [id: string]; back: [] }>();

const relations: Record<KnowledgeRelation, { outgoing: string; incoming: string }> = {
    'part-of': { outgoing: 'Is part of', incoming: 'Includes' },
    'depends-on': { outgoing: 'Depends on', incoming: 'Is required by' },
    influences: { outgoing: 'Influences', incoming: 'Is influenced by' },
    'related-to': { outgoing: 'Is related to', incoming: 'Is related to' },
};
</script>

<template>
    <aside
        aria-labelledby="topic-heading"
        :style="{ '--accent': VISUAL_CONFIG.categories[topic.node.category] }"
        class="topic-panel absolute z-10 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#040c19ed] p-5 text-slate-100 shadow-2xl backdrop-blur-md"
    >
        <button
            type="button"
            aria-label="Close topic and return to overview"
            class="absolute right-2 top-2 grid size-11 cursor-pointer place-items-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
            @click="$emit('close')"
        >
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="M3 3l10 10M13 3 3 13" />
            </svg>
        </button>
        <button
            v-if="topic.previous"
            type="button"
            class="mb-2 flex min-h-11 max-w-[85%] cursor-pointer items-center gap-2 text-sm text-slate-300 hover:text-white"
            @click="$emit('back')"
        >
            <span aria-hidden="true">&larr;</span> Back to {{ topic.previous.label }}
        </button>
        <p class="flex items-center gap-2 pr-9 text-[11px] font-semibold uppercase tracking-[0.18em] text-(--accent)">
            <span class="size-2 rounded-full bg-current shadow-[0_0_10px_currentColor]" />{{ topic.node.category }}
        </p>
        <h2 aria-live="polite" id="topic-heading" class="mt-3 text-2xl font-semibold leading-tight tracking-tight">
            {{ topic.node.label }}
        </h2>
        <p class="mt-2 text-sm leading-relaxed text-slate-300">{{ topic.node.description }}</p>
        <section v-if="topic.related.length" class="mt-4 border-t border-white/10 pt-4">
            <h3 class="text-[11px] font-medium uppercase tracking-[0.15em] text-slate-400">Related topics</h3>
            <ul class="mt-2 space-y-2 text-sm">
                <li v-for="{ node, relation, incoming } in topic.related" :key="node.id">
                    <button
                        type="button"
                        class="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-left transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-(--accent)"
                        @click="$emit('select', node.id)"
                    >
                        <span
                            class="size-2 shrink-0 rounded-full"
                            :style="{ backgroundColor: VISUAL_CONFIG.categories[node.category] }"
                        />
                        <span class="flex-1">
                            <span class="block text-xs text-slate-400"
                                >{{ incoming ? relations[relation].incoming : relations[relation].outgoing }}
                            </span>
                            {{ node.label }}
                        </span>
                        <span aria-hidden="true" class="text-slate-400 group-hover:text-white">&rarr;</span>
                    </button>
                </li>
            </ul>
        </section>
        <a
            v-if="topic.node.wikipediaUrl"
            :href="topic.node.wikipediaUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-5 inline-flex items-center gap-2 text-sm text-(--accent) hover:underline"
        >
            Read on Wikipedia <span aria-hidden="true">↗</span>
        </a>
    </aside>
</template>

<style scoped>
.topic-panel {
    right: 2rem;
    top: 50%;
    translate: 0 -50%;
    width: 20rem;
    max-height: calc(100dvh - 4rem);
    border-top-color: var(--accent);
    --slide: 16px, 0;
}
@media (max-width: 799px) and (orientation: portrait) {
    .topic-panel {
        inset: auto 1rem 5.5rem;
        width: auto;
        translate: none;
        max-height: calc(46dvh - 5.5rem);
        --slide: 0, 12px;
    }
}
@media (max-width: 799px) and (orientation: landscape) {
    .topic-panel {
        right: 1rem;
        width: 41vw;
        max-height: calc(100dvh - 2rem);
    }
}
@media (prefers-reduced-motion: no-preference) {
    .topic-enter-active,
    .topic-leave-active {
        transition:
            opacity 160ms ease,
            transform 160ms ease;
    }
    .topic-enter-from,
    .topic-leave-to {
        opacity: 0;
        transform: translate(var(--slide));
    }
}
.topic-leave-active {
    pointer-events: none;
}
</style>
