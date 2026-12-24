<template>
  <header class="border-b border-surface-border bg-ground/95 backdrop-blur">
    <div class="mx-auto flex h-20 max-w-6xl items-center justify-between gap-md px-lg">
      <router-link to="/" class="flex shrink-0 items-center gap-md">
        <span
          class="flex h-11 w-11 items-center justify-center rounded-lg border-b-4 border-primary-lip bg-primary text-on-primary"
        >
          <span class="material-symbols-outlined filled text-2xl">forum</span>
        </span>
        <span class="font-display text-headline-md text-on-ground">Quiwiz</span>
      </router-link>

      <router-link
        to="/"
        class="flex items-center gap-xs rounded px-md py-sm font-body text-body-md text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
      >
        <span class="material-symbols-outlined text-lg">arrow_back</span>
        Retour à l'accueil
      </router-link>
    </div>
  </header>
</template>

<script setup></script>
