<script setup lang="ts">
import { knowledgeGraph } from '~~/data/knowledgeGraph';
import { VISUAL_CONFIG } from '~~/engine/config/visual';

const props = defineProps<{ savedIds: ReadonlySet<string> }>();

const emit = defineEmits<{ select: [id: string] }>();

const categories = [...new Set(knowledgeGraph.nodes.map((node) => node.category))].sort();

const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const input = useTemplateRef<HTMLInputElement>('input');

const query = ref('');
const category = ref('');
const savedOnly = ref(false);
const active = ref(0);

const results = computed(() => {
    const term = query.value.trim().toLowerCase();
    const matches = knowledgeGraph.nodes.filter(
        (node) =>
            (!savedOnly.value || props.savedIds.has(node.id)) &&
            (!category.value || node.category === category.value) &&
            node.label.toLowerCase().includes(term),
    );

    return matches.sort(
        (a, b) =>
            Number(b.label.toLowerCase().startsWith(term)) - Number(a.label.toLowerCase().startsWith(term)) ||
            a.label.localeCompare(b.label),
    );
});

watch(results, () => {
    active.value = 0;
    dialog.value?.querySelector('[role=listbox]')?.scrollTo(0, 0);
});

function openSearch(onlySaved = false) {
    savedOnly.value = onlySaved;
    query.value = '';
    category.value = '';
    active.value = 0;

    dialog.value?.showModal();
    input.value?.focus();
    dialog.value?.querySelector('[role=listbox]')?.scrollTo(0, 0);
}

function shortcut(event: KeyboardEvent) {
    if (
        event.key !== '/' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented ||
        event.repeat ||
        dialog.value?.open ||
        (event.target instanceof HTMLElement &&
            (event.target.isContentEditable || event.target.closest('input, textarea, select')))
    ) {
        return;
    }

    event.preventDefault();
    openSearch();
}

function navigate(event: KeyboardEvent) {
    if (event.isComposing || !results.value.length) {
        return;
    }

    if (event.key === 'Enter') {
        event.preventDefault();
        choose(active.value);
        return;
    }

    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
        return;
    }

    event.preventDefault();

    const count = results.value.length;
    active.value = (active.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;

    dialog.value?.querySelectorAll('[role=option]')[active.value]?.scrollIntoView({ block: 'nearest' });
}

function choose(index: number) {
    const node = results.value[index];

    if (!node) {
        return;
    }

    dialog.value?.close();
    emit('select', node.id);
}

onMounted(() => window.addEventListener('keydown', shortcut));
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut));
</script>

<template>
    <nav aria-label="Explore topics" class="topic-tools absolute z-20 flex gap-2 text-sm text-cyan-50">
        <button
            type="button"
            class="flex h-11 items-center gap-2 rounded-xl border border-cyan-200/25 bg-[#050f1ded] px-3 hover:border-cyan-200/60"
            aria-haspopup="dialog"
            aria-keyshortcuts="/"
            @click="openSearch()"
        >
            <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                class="text-cyan-300"
                aria-hidden="true"
            >
                <circle cx="10" cy="10" r="7" />
                <path d="M15 15l6 6" />
            </svg>
            Search <kbd aria-hidden="true" class="hidden rounded border border-white/20 px-2 text-xs sm:block">/</kbd>
        </button>
        <button
            type="button"
            aria-haspopup="dialog"
            class="flex h-11 items-center gap-2 rounded-xl border border-cyan-200/25 bg-[#050f1ded] px-3 hover:border-cyan-200/60"
            @click="openSearch(true)"
        >
            <svg
                width="16"
                height="18"
                viewBox="0 0 16 18"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                class="text-cyan-300"
                aria-hidden="true"
            >
                <path d="M2 2h12v14l-6-4-6 4z" />
            </svg>
            Saved
        </button>
        <slot />
    </nav>
    <dialog
        ref="dialog"
        aria-label="Search topics"
        class="m-auto w-[min(30rem,92vw)] rounded-2xl border border-cyan-200/25 bg-[#050f1d] p-4 text-slate-100 shadow-xl backdrop:bg-black/60 scheme-dark"
        @keydown.stop
        @click.self="dialog?.close()"
    >
        <div class="flex items-center gap-2">
            <input
                ref="input"
                v-model="query"
                autofocus
                autocomplete="off"
                placeholder="Search topics"
                aria-label="Search topics"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="topic-results"
                :aria-activedescendant="results.length ? 'result-' + active : undefined"
                class="min-w-0 flex-1 rounded-lg border border-cyan-200/30 px-3 py-2 focus:outline-cyan-300"
                @keydown="navigate"
            />
            <button aria-label="Close search" class="size-11 text-xl" @click="dialog?.close()">×</button>
        </div>
        <div class="flex items-center gap-2">
            <button
                type="button"
                class="h-11 shrink-0 rounded-lg border border-cyan-200/25 px-3 text-sm text-cyan-100 aria-pressed:bg-cyan-200/20"
                :aria-pressed="savedOnly"
                @click="
                    savedOnly = !savedOnly;
                    input?.focus();
                "
            >
                Saved
            </button>
            <select
                v-model="category"
                aria-label="Category"
                class="my-2 h-11 w-full rounded-lg bg-slate-900 px-2 text-sm capitalize"
                @change="input?.focus()"
            >
                <option value="">All categories</option>
                <option v-for="name in categories" :key="name" :value="name">{{ name }}</option>
            </select>
        </div>
        <ul
            id="topic-results"
            role="listbox"
            aria-label="Topics"
            class="max-h-[min(22rem,45dvh)] overflow-y-auto overscroll-contain"
        >
            <li
                v-for="(node, index) in results"
                :id="'result-' + index"
                :key="node.id"
                role="option"
                :aria-selected="active === index"
                class="flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-sm hover:bg-white/10 aria-selected:bg-cyan-300/15"
                @click="choose(index)"
            >
                <span
                    >{{ node.label
                    }}<span v-if="props.savedIds.has(node.id)" class="ml-2 text-xs text-cyan-200">Saved</span></span
                >
                <span class="text-xs capitalize" :style="{ color: VISUAL_CONFIG.categories[node.category] }">{{
                    node.category
                }}</span>
            </li>
        </ul>
        <p v-if="!results.length" role="status" class="p-3 text-sm text-slate-300">
            {{
                savedOnly && !query.trim() && !category
                    ? 'No saved topics yet. Open a topic and choose Save topic.'
                    : 'No matching topics. Try another name or category, or clear filters.'
            }}
            <button type="button" class="mt-2 block text-cyan-200 underline" @click="openSearch()">
                Clear filters
            </button>
        </p>
    </dialog>
</template>

<style scoped>
.topic-tools {
    top: 2rem;
    left: min(50%, calc(100vw - min(25rem, 39vw) - 14rem));
    translate: -50% 0;
}

@media (max-width: 939px) and (orientation: portrait) {
    .topic-tools {
        top: 1rem;
        left: auto;
        right: 1rem;
        translate: none;
    }
}

@media (max-width: 640px) and (orientation: portrait) {
    .topic-tools {
        flex-direction: column;
    }
}

@media (max-width: 939px) and (orientation: landscape) {
    .topic-tools {
        inset: auto auto 5.5rem 1rem;
        flex-wrap: wrap;
        max-width: 53vw;
        translate: none;
    }
}
</style>
