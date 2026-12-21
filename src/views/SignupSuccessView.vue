<template>
  <div class="flex min-h-screen flex-col">
    <AuthHeader />

    <main class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-lg py-2xl">
      <div class="card flex flex-col items-center gap-lg text-center">
        <div
          class="flex h-16 w-16 items-center justify-center rounded-full border-2 border-mint/40 bg-mint/15 text-mint"
        >
          <span class="material-symbols-outlined filled text-4xl">mark_email_read</span>
        </div>

        <div class="flex flex-col gap-sm">
          <h1 class="font-display text-headline-lg text-on-surface">
            Ton compte a bien été créé !
          </h1>
          <p class="font-body text-body-md text-ink-muted">
            Bienvenue sur Quiwiz. Connecte-toi pour créer ton premier quiz et recevoir des
            messages anonymes.
          </p>
        </div>

        <div class="flex w-full flex-col gap-sm">
          <router-link to="/login" class="btn btn-primary w-full">
            <span class="material-symbols-outlined text-lg">login</span>
            Retour à la connexion
          </router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import AuthHeader from "@/components/layout/AuthHeader.vue";
</script>
