<template>
  <article class="flex items-center gap-md rounded-xl border-2 border-surface-border bg-surface p-lg">
    <div
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised"
      :class="toneText"
    >
      <span class="material-symbols-outlined text-2xl" :class="{ filled: filled }">{{ icon }}</span>
    </div>
    <div class="flex min-w-0 flex-col">
      <span class="font-body text-label-sm text-ink-muted">{{ label }}</span>
      <span
        class="truncate font-display text-headline-lg tabular-nums"
        :class="valueClass || 'text-on-surface'"
      >
        {{ value }}
      </span>
    </div>
  </article>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  icon: { type: String, default: "insights" },
  label: { type: String, default: "" },
  value: { type: [String, Number], default: "" },
  tone: { type: String, default: "sky" },
  filled: { type: Boolean, default: false },
  valueClass: { type: String, default: "" },
});

const toneText = computed(
  () =>
    ({
      sky: "text-sky",
      mint: "text-mint",
      accent: "text-accent",
      primary: "text-primary-soft",
      neutral: "text-ink-muted",
    })[props.tone] || "text-sky"
);
</script>
