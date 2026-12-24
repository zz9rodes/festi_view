<template>
  <div class="relative min-h-screen overflow-x-hidden bg-ground text-on-ground font-body antialiased">
    <!-- Ambient arcade glow -->
    <div class="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden="true">
      <div class="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"></div>
      <div class="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl"></div>
      <div class="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-mint/10 blur-3xl"></div>
    </div>

    <div class="relative z-10">
      <router-view />
    </div>
  </div>
</template>

<script setup></script>
