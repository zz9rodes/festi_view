<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto w-full max-w-6xl flex-1 px-lg py-xl pb-28 md:pb-8">
      <!-- Featured hero -->
      <section
        class="mb-xl grid grid-cols-1 items-center gap-lg overflow-hidden rounded-xl border-2 border-surface-border bg-surface p-lg md:grid-cols-12 md:p-xl"
      >
        <div class="flex flex-col gap-md md:col-span-7">
          <span class="pill self-start border border-surface-border bg-surface-raised text-sky">
            <span class="material-symbols-outlined filled text-base">public</span>
            Quiz de la communauté
          </span>
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            Explore les <span class="text-accent">quiz publics</span>
          </h1>
          <p class="max-w-xl font-body text-body-lg text-ink-muted">
            Découvre les quiz les mieux notés de la communauté, tente de battre le classement
            et envoie un message anonyme aux créateurs.
          </p>
          <div class="flex flex-wrap items-center gap-sm pt-xs">
            <span class="pill pill-mint">
              <span class="material-symbols-outlined text-base">play_circle</span>
              Jouer sans compte
            </span>
            <span class="pill pill-accent">
              <span class="material-symbols-outlined text-base">confirmation_number</span>
              Classement en direct
            </span>
          </div>
        </div>

        <div class="md:col-span-5">
          <div class="overflow-hidden rounded-lg border-2 border-surface-border bg-ground">
            <img
              src="/images/mascots/quiwiz_mascot_kiwi.jpg"
              alt="Mascotte Quiwiz"
              class="h-44 w-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center justify-center gap-sm py-2xl text-center">
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des quiz...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mx-auto max-w-lg">
        <EmptyState icon="cloud_off" title="Oups !" :text="error" tone="primary">
          <button class="btn btn-primary" @click="loadQuizzes(1)">
            <span class="material-symbols-outlined text-lg">refresh</span>
            Réessayer
          </button>
        </EmptyState>
      </div>

      <!-- Empty -->
      <div v-else-if="quizzes.length === 0" class="mx-auto max-w-lg">
        <EmptyState
          icon="inbox"
          title="Aucun quiz disponible"
          text="Aucun quiz public pour le moment. Reviens bientôt ou crée le tien !"
        >
          <router-link
            :to="authStore.isAuthenticated ? '/dashboard/create' : '/signup'"
            class="btn btn-primary"
          >
            <span class="material-symbols-outlined text-lg">add_circle</span>
            Créer un quiz
          </router-link>
        </EmptyState>
      </div>

      <template v-else>
        <div class="mb-md flex items-center justify-between gap-md">
          <h2 class="font-headline text-headline-md text-on-surface">
            {{ pagination?.total ?? quizzes.length }} quiz à découvrir
          </h2>
        </div>

        <div class="grid grid-cols-1 items-stretch gap-lg md:grid-cols-2 lg:grid-cols-3">
          <article
            v-for="quiz in quizzes"
            :key="quiz.id"
            class="flex flex-col justify-between gap-lg rounded-xl border-2 border-surface-border bg-surface p-lg transition-colors duration-hover-fade hover:border-primary/60"
          >
            <div class="flex flex-col gap-md">
              <div class="flex items-center justify-between gap-sm">
                <span
                  class="flex h-11 w-11 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-sky"
                >
                  <span class="material-symbols-outlined text-2xl">quiz</span>
                </span>
                <div class="flex flex-wrap items-center justify-end gap-xs">
                  <span class="pill pill-neutral tabular-nums">
                    <span class="material-symbols-outlined text-base">help</span>
                    {{ quiz.question_count || 0 }} question{{ (quiz.question_count || 0) > 1 ? "s" : "" }}
                  </span>
                  <span v-if="quiz.time_limit_seconds" class="pill pill-sky tabular-nums">
                    <span class="material-symbols-outlined text-base">timer</span>
                    {{ quiz.time_limit_seconds / 60 }} min
                  </span>
                </div>
              </div>

              <div class="flex flex-col gap-xs">
                <h3 class="font-headline text-headline-md text-on-surface">{{ quiz.title }}</h3>
                <p class="flex items-center gap-xs font-body text-body-md text-ink-muted">
                  <span class="material-symbols-outlined text-base">person</span>
                  Par <span class="font-semibold text-on-ground">{{ quiz.author_name || "Anonyme" }}</span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-sm">
              <router-link
                :to="`/quiz/${quiz.id}`"
                class="btn btn-primary btn-sm flex-1"
              >
                <span class="material-symbols-outlined filled text-lg">play_arrow</span>
                Jouer
              </router-link>
              <router-link
                :to="`/quiz/${quiz.id}/podium`"
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded border-b-4 border-accent-lip bg-accent text-on-accent transition-all duration-press hover:brightness-105 active:translate-y-0.5"
                title="Voir le classement"
                aria-label="Voir le classement"
              >
                <span class="material-symbols-outlined filled text-xl">leaderboard</span>
              </router-link>
              <router-link
                v-if="quiz.author_public_key"
                :to="`/send/${quiz.author_public_key}`"
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-primary-soft transition-colors duration-hover-fade hover:bg-surface-border hover:text-on-ground"
                title="Envoyer un message anonyme"
                aria-label="Envoyer un message anonyme"
              >
                <span class="material-symbols-outlined text-xl">mail</span>
              </router-link>
            </div>
          </article>
        </div>

        <!-- Pagination -->
        <div
          v-if="pagination && pagination.total_pages > 1"
          class="mt-xl flex items-center justify-center gap-sm"
        >
          <button
            class="btn btn-secondary btn-sm"
            :disabled="loading || pagination.page <= 1"
            @click="loadQuizzes(pagination.page - 1)"
          >
            <span class="material-symbols-outlined text-lg">chevron_left</span>
            Précédent
          </button>
          <span class="pill pill-neutral tabular-nums">
            Page {{ pagination.page }} / {{ pagination.total_pages }}
          </span>
          <button
            class="btn btn-secondary btn-sm"
            :disabled="loading || pagination.page >= pagination.total_pages"
            @click="loadQuizzes(pagination.page + 1)"
          >
            Suivant
            <span class="material-symbols-outlined text-lg">chevron_right</span>
          </button>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { quizApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const quizzes = ref([]);
const pagination = ref(null);
const loading = ref(true);
const fetching = ref(false);
const error = ref(null);

async function loadQuizzes(page = 1) {
  if (fetching.value) return;
  fetching.value = true;
  loading.value = true;
  error.value = null;
  try {
    const data = await quizApi.getPublicQuizzes(page);
    quizzes.value = data.quizzes || [];
    pagination.value = data.pagination;
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
    fetching.value = false;
  }
}

onMounted(() => loadQuizzes());
</script>
