<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Header -->
      <section class="flex items-center gap-md">
        <router-link
          to="/admin/users"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
          aria-label="Retour aux utilisateurs"
        >
          <span class="material-symbols-outlined text-xl">arrow_back</span>
        </router-link>
        <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
          Détails utilisateur
        </h1>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du profil...</p>
      </div>

      <template v-else-if="userData">
        <!-- User info -->
        <section class="card flex flex-col gap-lg">
          <div class="flex flex-col items-start gap-md sm:flex-row sm:items-center">
            <div
              class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-accent bg-primary/20"
            >
              <img
                v-if="userData.user.avatar"
                :src="userData.user.avatar"
                :alt="userData.user.display_name"
                class="h-full w-full object-cover"
              />
              <span v-else class="font-display text-headline-lg text-accent">
                {{ getInitials(userData.user.display_name) }}
              </span>
            </div>

            <div class="flex min-w-0 flex-1 flex-col gap-xs">
              <div class="flex flex-wrap items-center gap-sm">
                <h2 class="break-words font-display text-headline-lg text-on-surface">
                  {{ userData.user.display_name }}
                </h2>
                <span v-if="userData.user.is_admin" class="pill pill-primary">
                  <span class="material-symbols-outlined text-base">shield</span>
                  Admin
                </span>
              </div>
              <p class="break-all font-body text-body-md text-ink-muted">
                {{ userData.user.email }}
              </p>
            </div>
          </div>

          <div class="flex flex-col gap-xs">
            <span class="field-label">Clé publique</span>
            <code
              class="block select-all break-all rounded-lg border-2 border-surface-border bg-ground px-md py-sm font-mono text-body-md text-on-ground"
            >
              {{ userData.user.public_key }}
            </code>
          </div>
        </section>

        <!-- Messages -->
        <section class="flex flex-col gap-md">
          <div class="flex items-center justify-between gap-sm">
            <h2 class="flex items-center gap-sm font-headline text-headline-md text-on-surface">
              <span class="material-symbols-outlined text-2xl text-primary-soft">mail</span>
              Messages reçus
            </h2>
            <span class="pill pill-neutral tabular-nums">
              {{ userData.messages?.length || 0 }}
            </span>
          </div>

          <EmptyState
            v-if="!userData.messages || userData.messages.length === 0"
            icon="inbox"
            title="Aucun message reçu"
            text="Cet utilisateur n'a encore reçu aucun message anonyme."
          />

          <div v-else class="flex flex-col gap-md">
            <article
              v-for="(message, index) in userData.messages"
              :key="message.id"
              class="card flex flex-col gap-md"
            >
              <div class="flex items-center gap-sm">
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-raised text-primary-soft"
                >
                  <span class="material-symbols-outlined filled text-lg">visibility_off</span>
                </div>
                <div class="flex min-w-0 flex-col">
                  <span class="font-title text-title-md text-on-surface">
                    Anonyme #{{ userData.messages.length - index }}
                  </span>
                  <span class="font-body text-label-sm text-ink-muted">
                    {{ formatDateTime(message.created_at) }}
                  </span>
                </div>
              </div>

              <p class="whitespace-pre-wrap break-words font-body text-body-lg text-on-ground">
                {{ message.content }}
              </p>
            </article>
          </div>
        </section>
      </template>

      <!-- Not found -->
      <div v-else class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="person_off"
          title="Utilisateur non trouvé"
          text="Ce compte n'existe pas ou n'est plus disponible."
          tone="primary"
        >
          <router-link to="/admin/users" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour aux utilisateurs
          </router-link>
        </EmptyState>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { adminApi } from "@/services/api";
import { formatDateTime, getInitials } from "@/utils/format";

const route = useRoute();
const loading = ref(true);
const userData = ref(null);

onMounted(async () => {
  const publicKey = route.params.publicKey;
  if (!publicKey) {
    loading.value = false;
    return;
  }

  try {
    const response = await adminApi.getUserMessages(publicKey);
    userData.value = response;
  } catch {
    userData.value = null;
  } finally {
    loading.value = false;
  }
});
</script>
