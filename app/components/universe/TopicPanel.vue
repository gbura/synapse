<script setup lang="ts">
import type { DiscoveryPath } from '~~/data/discoveryPaths';
import type { KnowledgeRelation, TopicDetails } from '~~/types/knowledge';
import { VISUAL_CONFIG } from '~~/engine/config/visual';

const props = defineProps<{ topic: TopicDetails; path: DiscoveryPath | null; saved: boolean; sessionOnly: boolean }>();
defineEmits<{ leavePath: []; toggleSaved: [id: string]; close: []; select: [id: string]; back: [] }>();

const stepIndex = computed(() => props.path?.steps.findIndex(({ node }) => node.id === props.topic.node.id) ?? -1);
const nextStep = computed(() => props.path?.steps[stepIndex.value + 1]);

const definition = computed(() => {
    const { description, lesson } = props.topic.node;

    if (!lesson?.keyword || !description.includes(lesson.keyword)) {
        return { before: description, term: '', after: '' };
    }

    const start = description.indexOf(lesson.keyword);

    return {
        before: description.slice(0, start),
        term: lesson.keyword,
        after: description.slice(start + lesson.keyword.length),
    };
});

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
        class="topic-panel absolute z-10 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#071120fa] p-5 text-slate-100 shadow-2xl backdrop-blur-md"
    >
        <nav
            aria-label="Topic navigation"
            class="sticky -top-5 z-10 -mx-5 -mt-5 mb-4 flex items-center justify-between gap-2 border-b border-white/10 bg-[#071120] px-3 py-1 text-sm text-cyan-100"
        >
            <button
                v-if="topic.previous"
                type="button"
                class="flex min-h-11 min-w-0 items-center gap-1 rounded-lg px-2 hover:bg-white/10"
                :title="'Back to ' + topic.previous.label"
                @click="$emit('back')"
            >
                <span aria-hidden="true">←</span>
                <span class="truncate">Back to {{ topic.previous.label }}</span>
            </button>
            <button
                type="button"
                class="ml-auto flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 hover:bg-white/10"
                aria-label="Overview — close topic and return to the full graph"
                @click="$emit('close')"
            >
                Overview
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                >
                    <path d="M3 3l10 10M13 3 3 13" />
                </svg>
            </button>
        </nav>
        <p class="flex items-center gap-2 pr-9 text-[11px] font-semibold uppercase tracking-[0.18em] text-(--accent)">
            <span class="size-2 rounded-full bg-current shadow-[0_0_10px_currentColor]" />{{ topic.node.category }}
        </p>
        <h2 aria-live="polite" id="topic-heading" class="mt-3 text-2xl font-semibold leading-tight tracking-tight">
            {{ topic.node.label }}
        </h2>
        <p class="mt-3 text-base leading-7 text-slate-100">
            {{ definition.before
            }}<strong
                v-if="definition.term"
                class="font-semibold underline decoration-(--accent) decoration-2 underline-offset-4"
                >{{ definition.term }}</strong
            >{{ definition.after }}
        </p>
        <section
            v-if="path && stepIndex >= 0"
            aria-label="Guided path"
            class="mt-4 rounded-xl border border-cyan-200/25 bg-cyan-950/40 px-3 pb-3 text-sm"
        >
            <div class="flex items-center justify-between text-cyan-200">
                <span aria-live="polite">Step {{ stepIndex + 1 }} of {{ path.steps.length }}</span>
                <button class="min-h-11 px-2 underline" type="button" @click="$emit('leavePath')">
                    {{ nextStep ? 'Exit path' : 'Finish' }}
                </button>
            </div>
            <h3 class="font-semibold">{{ path.title }}</h3>
            <template v-if="nextStep">
                <p class="my-2 leading-6 text-slate-200">{{ path.steps[stepIndex]?.explanation }}</p>
                <button
                    type="button"
                    class="min-h-11 w-full rounded-lg bg-cyan-200 px-2 font-semibold text-slate-950 hover:bg-cyan-100"
                    @click="$emit('select', nextStep.node.id)"
                >
                    Next → {{ nextStep.node.label }}
                </button>
            </template>
            <p v-else class="mt-2 text-slate-200">
                End of path. Keep exploring from here or choose another path in Discover.
            </p>
        </section>
        <template v-if="topic.node.lesson">
            <section class="mt-4 rounded-r-xl border-l-2 border-(--accent) bg-white/5 px-4 py-3">
                <h3 class="text-xs font-semibold uppercase tracking-widest text-(--accent)">Example</h3>
                <p class="mt-1 text-[15px] leading-6 text-slate-100">{{ topic.node.lesson.example }}</p>
            </section>
            <details class="mt-3 rounded-xl border border-white/15 px-3 text-[15px] leading-6">
                <summary class="cursor-pointer py-3 text-cyan-100">
                    <span class="text-xs font-semibold uppercase tracking-widest">Quick check</span>
                    <span class="mt-1 block text-slate-100">{{ topic.node.lesson.question }}</span>
                </summary>
                <p class="border-t border-white/15 py-3 text-slate-200">{{ topic.node.lesson.answer }}</p>
            </details>
        </template>
        <button
            type="button"
            class="mt-3 flex min-h-11 items-center gap-2 rounded-lg border border-cyan-200/20 px-3 text-sm text-cyan-100 hover:bg-cyan-200/10 aria-pressed:bg-cyan-200/15"
            aria-label="Save topic"
            :aria-pressed="saved"
            @click="$emit('toggleSaved', topic.node.id)"
        >
            <svg
                width="16"
                height="18"
                viewBox="0 0 16 18"
                :fill="saved ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.5"
                aria-hidden="true"
            >
                <path d="M2 2h12v14l-6-4-6 4z" />
            </svg>
            {{ saved ? 'Saved' : 'Save topic' }}
        </button>
        <p v-if="sessionOnly" role="status" class="mt-2 text-xs text-amber-200">
            Changes are temporary. Browser storage is unavailable.
        </p>
        <section v-if="topic.related.length" class="mt-4 border-t border-white/10 pt-4">
            <h3 class="text-[11px] font-medium uppercase tracking-[0.15em] text-slate-300">Related topics</h3>
            <ul class="mt-2 space-y-2 text-sm">
                <li v-for="{ node, relation, incoming, explanation } in topic.related" :key="node.id">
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
                            <span class="block text-xs text-slate-300"
                                >{{ incoming ? relations[relation].incoming : relations[relation].outgoing }}
                            </span>
                            <span class="block text-base font-semibold">{{ node.label }}</span>
                            <span class="mt-1 block leading-relaxed text-slate-200">{{ explanation }}</span>
                        </span>
                        <span aria-hidden="true" class="text-slate-300 group-hover:text-white">&rarr;</span>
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
    scroll-padding-top: 4rem;
    right: 2rem;
    top: 50%;
    translate: 0 -50%;
    width: min(25rem, 39vw);
    max-height: calc(100dvh - 4rem);
    border-top-color: var(--accent);
    --slide: 16px, 0;
}
@media (max-width: 939px) and (orientation: portrait) {
    .topic-panel {
        inset: auto 1rem 5.5rem;
        width: auto;
        translate: none;
        max-height: calc(46dvh - 5.5rem);
        --slide: 0, 12px;
    }
}
@media (max-width: 939px) and (orientation: landscape) {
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
