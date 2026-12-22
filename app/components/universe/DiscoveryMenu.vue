<script setup lang="ts">
import { discoveryPaths, type DiscoveryPath } from '~~/data/discoveryPaths';
import { VISUAL_CONFIG } from '~~/engine/config/visual';

const emit = defineEmits<{ start: [path: DiscoveryPath] }>();

const dialog = useTemplateRef<HTMLDialogElement>('dialog');

function start(path: DiscoveryPath) {
    dialog.value?.close();
    emit('start', path);
}
</script>

<template>
    <button
        type="button"
        aria-haspopup="dialog"
        class="flex h-11 items-center justify-center gap-2 rounded-xl border border-cyan-200/50 bg-cyan-950 px-3 text-cyan-50 hover:bg-cyan-900"
        @click="dialog?.showModal()"
    >
        <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
            class="text-cyan-200"
        >
            <path d="M10 1 12 8 19 10 12 12 10 19 8 12 1 10 8 8Z" />
        </svg>
        Discover
    </button>
    <dialog
        ref="dialog"
        aria-labelledby="discovery-title"
        class="m-auto max-h-[88dvh] w-[min(30rem,92vw)] rounded-2xl border border-cyan-200/25 bg-[#071120] p-5 text-slate-100 backdrop:bg-black/60"
        @keydown.stop
        @click.self="dialog?.close()"
    >
        <div class="flex items-center justify-between">
            <h2 id="discovery-title" class="text-xl font-semibold">Choose a path</h2>
            <button type="button" class="size-11 text-xl" aria-label="Close discovery" @click="dialog?.close()">
                ×
            </button>
        </div>
        <p class="mb-4 text-slate-300">Follow the connections at your own pace.</p>
        <button
            v-for="path in discoveryPaths"
            :key="path.title"
            type="button"
            class="mb-2 block w-full rounded-xl border border-white/15 bg-white/5 p-4 text-left hover:border-cyan-200/60 focus-visible:outline-cyan-200"
            @click="start(path)"
        >
            <span class="block text-xs uppercase tracking-widest text-cyan-200">{{ path.steps.length }} stops</span>
            <span class="my-2 block text-base font-semibold">{{ path.title }}</span>
            <span v-for="({ node }, i) in path.steps" :key="node.id" class="inline-block leading-6">
                <span v-if="i" aria-hidden="true" class="mx-1 text-slate-400">→</span>
                <span :style="{ color: VISUAL_CONFIG.categories[node.category] }">{{ node.label }}</span>
            </span>
        </button>
    </dialog>
</template>
