<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-md backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="$emit('close')"
    >
      <div
        class="flex max-h-[90vh] w-full animate-pop-in flex-col overflow-hidden rounded-xl border-2 border-surface-border bg-surface shadow-2xl"
        :class="sizeClass"
      >
        <header
          class="flex items-start justify-between gap-md border-b border-surface-border bg-surface p-lg"
        >
          <div class="flex min-w-0 flex-col gap-xs">
            <h3 class="font-display text-headline-md text-on-surface">{{ title }}</h3>
            <p v-if="subtitle" class="font-body text-body-md text-ink-muted">{{ subtitle }}</p>
          </div>
          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
            aria-label="Fermer"
            @click="$emit('close')"
          >
            <span class="material-symbols-outlined text-lg">close</span>
          </button>
        </header>

        <div class="flex-1 overflow-y-auto p-lg">
          <slot />
        </div>

        <footer
          v-if="$slots.footer"
          class="flex flex-wrap items-center justify-end gap-sm border-t border-surface-border p-lg"
        >
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: "" },
  subtitle: { type: String, default: "" },
  size: { type: String, default: "md" },
});

defineEmits(["close"]);

const sizeClass = computed(
  () =>
    ({
      sm: "max-w-md",
      md: "max-w-lg",
      lg: "max-w-2xl",
      xl: "max-w-3xl",
    })[props.size] || "max-w-lg"
);
</script>
