<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto w-full max-w-4xl flex-1 px-lg pt-2xl pb-28 md:pb-2xl">
      <div class="mb-2xl flex flex-col items-center gap-md text-center">
        <span class="pill border border-accent/40 bg-accent/15 text-accent">
          <span class="material-symbols-outlined filled text-base">play_circle</span>
          Démo vidéo
        </span>
        <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
          Découvre Quiwiz en action
        </h1>
        <p class="max-w-2xl font-body text-body-lg text-ink-muted">
          Regarde comment créer un quiz, le partager sur WhatsApp et suivre le classement de
          tes amis en quelques secondes.
        </p>
      </div>

      <div
        class="overflow-hidden rounded-xl border-2 border-surface-border bg-black shadow-tactile-card"
      >
        <video
          class="aspect-video w-full"
          controls
          poster="/quiz-logo.jpg"
          preload="metadata"
          autoplay
        >
          <source src="/demo-video.mp4" type="video/mp4" />
          Votre navigateur ne supporte pas la lecture vidéo.
        </video>
      </div>

      <section
        class="mt-xl flex flex-col items-center justify-between gap-lg rounded-xl border-2 border-surface-border bg-surface p-lg md:flex-row"
      >
        <div class="flex items-center gap-md">
          <img
            src="/images/mascots/quiwiz_mascot.jpg"
            alt="Mascotte Quiwiz"
            class="h-16 w-16 rounded-lg border-2 border-surface-border object-cover"
          />
          <div class="flex flex-col gap-xs">
            <h2 class="font-headline text-headline-md text-on-surface">Prêt à essayer ?</h2>
            <p class="font-body text-body-md text-ink-muted">
              Crée ton compte et lance ton premier quiz en deux minutes.
            </p>
          </div>
        </div>

        <router-link
          :to="authStore.isAuthenticated ? '/dashboard/create' : '/signup'"
          class="btn btn-primary w-full shrink-0 md:w-auto"
        >
          <span class="material-symbols-outlined text-xl">rocket_launch</span>
          {{ authStore.isAuthenticated ? "Créer un quiz" : "Commencer gratuitement" }}
        </router-link>
      </section>
    </main>
  </div>
</template>

<script setup>
import AppHeader from "@/components/layout/AppHeader.vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
</script>
