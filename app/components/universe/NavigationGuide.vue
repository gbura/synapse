<template>
    <details class="group absolute bottom-4 left-4 z-10 text-xs sm:bottom-8 sm:left-8">
        <summary
            class="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl border border-cyan-200/20 bg-[#050f1ddd] px-4 font-medium tracking-wide text-cyan-50 backdrop-blur-md hover:border-cyan-200/50 focus-visible:outline-2 focus-visible:outline-cyan-200"
        >
            <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                class="text-cyan-300"
            >
                <circle cx="12" cy="12" r="10" />
                <path d="M16.5 7.5 14 14l-6.5 2.5L10 10Z" />
            </svg>
            Navigation
            <svg
                aria-hidden="true"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                class="text-cyan-100/70 group-open:rotate-180"
            >
                <path d="m2 8 4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5" />
            </svg>
        </summary>
        <dl
            class="absolute bottom-full left-0 mb-2 grid max-h-[calc(100dvh-8rem)] w-max max-w-[calc(100vw-2rem)] grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 overflow-y-auto rounded-xl border border-cyan-200/20 bg-[#050f1df2] p-4 text-slate-200 shadow-xl backdrop-blur-md"
        >
            <dt><span class="mouse">Click a node</span><span class="touch">Tap a node</span></dt>
            <dd>Focus and follow</dd>
            <dt>Drag</dt>
            <dd>Rotate</dd>
            <dt><span class="mouse">Scroll</span><span class="touch">Pinch</span></dt>
            <dd>Zoom</dd>
            <dt><span class="mouse">Right-drag</span><span class="touch">Two-finger drag</span></dt>
            <dd>Pan</dd>
            <dt class="mouse"><kbd>Backspace</kbd></dt>
            <dd class="mouse">Previous topic</dd>
            <dt>
                <span class="mouse"><kbd>Esc</kbd> or click the background</span
                ><span class="touch">Tap background</span>
            </dt>
            <dd>Return to overview</dd>
            <dt>
                <span class="mouse"><kbd>Esc</kbd> again</span><span class="touch">Drag during flight</span>
            </dt>
            <dd><span class="mouse">Stop return</span><span class="touch">Stop flight</span></dd>
        </dl>
    </details>
</template>

<style scoped>
summary::-webkit-details-marker {
    display: none;
}
dt {
    color: #a5f3fc;
}
kbd {
    padding: 2px 5px;
    border: 1px solid #a5f3fc40;
    border-radius: 4px;
    background: #a5f3fc0a;
    font-size: 11px;
}
.touch {
    display: none;
}
@media (pointer: coarse) {
    .mouse {
        display: none;
    }
    .touch {
        display: inline;
    }
}
</style>
