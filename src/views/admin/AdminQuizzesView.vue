<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Header -->
      <section class="flex items-center gap-md">
        <router-link
          to="/admin"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
          aria-label="Retour à l'administration"
        >
          <span class="material-symbols-outlined text-xl">arrow_back</span>
        </router-link>
        <div class="flex flex-col gap-xs">
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            Quiz
          </h1>
          <p class="font-body text-body-md text-ink-muted tabular-nums">
            {{ quizzes.length }} quiz créé{{ quizzes.length > 1 ? "s" : "" }}
          </p>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des quiz...</p>
      </div>

      <!-- Empty -->
      <EmptyState
        v-else-if="quizzes.length === 0"
        icon="quiz"
        title="Aucun quiz pour le moment"
        text="Aucun quiz n'a encore été créé sur la plateforme."
      />

      <!-- List -->
      <div v-else class="flex flex-col gap-sm">
        <router-link
          v-for="quiz in quizzes"
          :key="quiz.id"
          :to="`/admin/quizzes/${quiz.id}`"
          class="group flex items-center gap-md rounded-xl border-2 border-surface-border bg-surface p-md transition-colors duration-hover-fade hover:border-accent/60"
        >
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-sky"
          >
            <span class="material-symbols-outlined text-2xl">quiz</span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-xs">
            <h2 class="truncate font-title text-title-md text-on-surface">{{ quiz.title }}</h2>
            <p class="truncate font-body text-body-md text-ink-muted">
              Par {{ quiz.creator?.display_name || "Inconnu" }}
            </p>
          </div>

          <div class="hidden shrink-0 flex-col items-end gap-xs md:flex">
            <span class="font-body text-label-sm text-ink-muted">Créé le</span>
            <span class="font-body text-body-md text-on-ground">{{
              formatShortDate(quiz.created_at)
            }}</span>
          </div>

          <span
            class="material-symbols-outlined shrink-0 text-ink-muted transition-colors duration-hover-fade group-hover:text-accent"
            >chevron_right</span
          >
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { adminApi } from "@/services/api";
import { formatShortDate } from "@/utils/format";

const loading = ref(true);
const quizzes = ref([]);

onMounted(async () => {
  try {
    const response = await adminApi.getQuizzes();
    quizzes.value = response.quizzes || [];
  } catch {
    quizzes.value = [];
  } finally {
    loading.value = false;
  }
});
</script>
