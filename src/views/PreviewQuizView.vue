<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <div
        v-if="quizStore.loading && !quiz"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du quiz...</p>
      </div>

      <EmptyState
        v-else-if="!quiz"
        icon="search_off"
        title="Quiz introuvable"
        text="Ce quiz n'existe pas ou a été supprimé."
        tone="primary"
      >
        <router-link to="/dashboard" class="btn btn-primary">
          <span class="material-symbols-outlined text-lg">arrow_back</span>
          Retour à mes quiz
        </router-link>
      </EmptyState>

      <template v-else>
        <section class="card flex flex-col items-center gap-md text-center">
          <div
            class="flex h-16 w-16 items-center justify-center rounded-full border-2 border-mint/40 bg-mint/15 text-mint"
          >
            <span class="material-symbols-outlined filled text-4xl">celebration</span>
          </div>
          <span class="pill pill-mint">
            <span class="material-symbols-outlined filled text-base">check_circle</span>
            Quiz prêt à partager
          </span>
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            {{ quiz.title }}
          </h1>
          <p class="max-w-lg font-body text-body-lg text-ink-muted">
            Ton quiz est prêt à être partagé ! Envoie ce lien à tes amis pour qu'ils tentent
            de battre ton classement.
          </p>
        </section>

        <section class="card flex flex-col gap-md">
          <div class="flex items-center gap-sm">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-mint"
            >
              <span class="material-symbols-outlined text-2xl">link</span>
            </div>
            <div class="flex flex-col gap-xs">
              <h2 class="font-title text-title-md text-on-surface">Lien de partage</h2>
              <p class="font-body text-label-sm text-ink-muted">
                Toute personne avec ce lien peut jouer.
              </p>
            </div>
          </div>

          <div class="flex flex-col gap-sm sm:flex-row">
            <input
              :value="shareUrl"
              readonly
              class="input flex-1 select-all font-mono text-label-sm sm:text-body-md"
              aria-label="Lien de partage du quiz"
              @focus="$event.target.select()"
            />
            <button
              type="button"
              class="btn shrink-0"
              :class="copied ? 'btn-mint' : 'btn-primary'"
              @click="copyLink"
            >
              <span class="material-symbols-outlined text-lg">{{ copied ? "check" : "content_copy" }}</span>
              {{ copied ? "Lien copié !" : "Copier le lien" }}
            </button>
          </div>

          <button type="button" class="btn btn-mint w-full" @click="shareWhatsApp">
            <span class="material-symbols-outlined text-lg">share</span>
            Partager sur WhatsApp
          </button>
        </section>

        <div class="flex flex-col justify-center gap-sm sm:flex-row">
          <router-link to="/dashboard" class="btn btn-secondary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour
          </router-link>
          <router-link :to="`/dashboard/edit/${quiz.id}`" class="btn btn-secondary">
            <span class="material-symbols-outlined text-lg">edit</span>
            Modifier les questions
          </router-link>
          <router-link :to="`/dashboard/results/${quiz.id}`" class="btn btn-primary">
            <span class="material-symbols-outlined filled text-lg">leaderboard</span>
            Voir les résultats
          </router-link>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useQuizStore } from "@/stores/quiz";
import { useClipboard } from "@/composables/useClipboard";
import { shareOnWhatsApp } from "@/utils/format";

const route = useRoute();
const quizStore = useQuizStore();
const { copied, copy } = useClipboard();

const quiz = ref(null);

const shareUrl = computed(() => {
  if (!quiz.value) return "";
  return `${window.location.origin}/quiz/${quiz.value.id}`;
});

onMounted(async () => {
  quiz.value = await quizStore.fetchQuiz(route.params.id);
});

async function copyLink() {
  await copy(shareUrl.value);
}

function shareWhatsApp() {
  shareOnWhatsApp(`Rejoins mon quiz « ${quiz.value.title} » sur Quiwiz : ${shareUrl.value}`);
}
</script>
