<template>
  <div
    class="flex flex-col items-center gap-md rounded-xl border-2 border-surface-border bg-surface p-xl text-center"
  >
    <img
      v-if="image"
      :src="image"
      alt=""
      class="h-28 w-28 rounded-xl border-2 border-surface-border object-cover"
    />
    <div
      v-else
      class="flex h-14 w-14 items-center justify-center rounded-xl border border-surface-border bg-surface-raised"
      :class="toneText"
    >
      <span class="material-symbols-outlined text-3xl" :class="{ filled }">{{ icon }}</span>
    </div>

    <div class="flex max-w-md flex-col gap-xs">
      <h2 class="font-display text-headline-md text-on-surface">{{ title }}</h2>
      <p v-if="text" class="font-body text-body-md text-ink-muted">{{ text }}</p>
    </div>

    <div v-if="$slots.default" class="flex flex-wrap items-center justify-center gap-sm pt-sm">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  icon: { type: String, default: "sentiment_dissatisfied" },
  title: { type: String, default: "" },
  text: { type: String, default: "" },
  image: { type: String, default: "" },
  tone: { type: String, default: "accent" },
  filled: { type: Boolean, default: false },
});

const toneText = computed(
  () =>
    ({
      accent: "text-accent",
      mint: "text-mint",
      sky: "text-sky",
      primary: "text-primary",
      neutral: "text-ink-muted",
    })[props.tone] || "text-accent"
);
</script>
