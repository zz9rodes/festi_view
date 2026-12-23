<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Header -->
      <section class="flex items-center gap-md">
        <router-link
          to="/admin/quizzes"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
          aria-label="Retour aux quiz"
        >
          <span class="material-symbols-outlined text-xl">arrow_back</span>
        </router-link>
        <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
          Détails du quiz
        </h1>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du quiz...</p>
      </div>

      <template v-else-if="quiz">
        <!-- Quiz info -->
        <section class="card flex flex-col gap-lg">
          <div class="flex items-start gap-md">
            <div
              class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent"
            >
              <span class="material-symbols-outlined filled text-3xl">quiz</span>
            </div>
            <div class="flex min-w-0 flex-1 flex-col gap-xs">
              <h2 class="break-words font-display text-headline-lg text-on-surface">
                {{ quiz.title }}
              </h2>
              <p class="break-words font-body text-body-md text-ink-muted">
                Créé par
                <span class="font-semibold text-on-ground">{{ quiz.creator?.display_name }}</span>
                ({{ quiz.creator?.email }})
              </p>
              <p class="font-body text-label-sm text-ink-muted">
                {{ formatDateTime(quiz.created_at) }}
              </p>
            </div>
          </div>
        </section>

        <!-- Questions -->
        <section class="flex flex-col gap-md">
          <div class="flex items-center justify-between gap-sm">
            <h2 class="flex items-center gap-sm font-headline text-headline-md text-on-surface">
              <span class="material-symbols-outlined text-2xl text-sky">help</span>
              Questions
            </h2>
            <span class="pill pill-neutral tabular-nums">
              {{ quiz.questions?.length || 0 }}
            </span>
          </div>

          <EmptyState
            v-if="!quiz.questions || quiz.questions.length === 0"
            icon="quiz"
            title="Aucune question"
            text="Ce quiz ne contient encore aucune question."
          />

          <div v-else class="flex flex-col gap-md">
            <article
              v-for="(question, index) in quiz.questions"
              :key="question.id"
              class="card flex flex-col gap-md"
            >
              <div class="flex items-start gap-sm">
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised font-display text-title-md tabular-nums text-accent"
                >
                  {{ index + 1 }}
                </span>
                <h3 class="flex-1 break-words pt-xs font-title text-title-md text-on-surface">
                  {{ question.question_text }}
                </h3>
                <span class="pill shrink-0" :class="typePillClass(question.type)">
                  <span class="material-symbols-outlined text-sm">{{ typeIcon(question.type) }}</span>
                  {{ typeLabel(question.type) }}
                </span>
              </div>

              <p
                v-if="question.type === 'poll' || question.correct_option_index === null"
                class="font-body text-label-sm text-ink-muted"
              >
                Sondage : aucune bonne réponse, les votes sont comptés.
              </p>

              <div class="grid grid-cols-1 gap-sm sm:grid-cols-2">
                <div
                  v-for="(option, optIndex) in question.options"
                  :key="optIndex"
                  class="flex items-center justify-between gap-sm rounded-lg border-2 px-md py-sm font-body text-body-md"
                  :class="
                    optIndex === question.correct_option_index
                      ? 'border-mint/50 bg-mint/10 text-on-ground'
                      : 'border-surface-border bg-ground text-ink-muted'
                  "
                >
                  <span class="min-w-0 break-words">
                    <span class="mr-xs font-label text-label-sm">{{ optionLetters[optIndex] }}.</span>
                    {{ option }}
                  </span>
                  <span
                    v-if="optIndex === question.correct_option_index"
                    class="material-symbols-outlined filled shrink-0 text-lg text-mint"
                    >check_circle</span
                  >
                </div>
              </div>
            </article>
          </div>
        </section>
      </template>

      <!-- Not found -->
      <div v-else class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="search_off"
          title="Quiz non trouvé"
          text="Ce quiz n'existe pas ou a été supprimé."
          tone="primary"
        >
          <router-link to="/admin/quizzes" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour aux quiz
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
import { formatDateTime } from "@/utils/format";

const route = useRoute();
const loading = ref(true);
const quiz = ref(null);
const optionLetters = ["A", "B", "C", "D"];

const questionTypes = [
  { value: "mcq", label: "QCM", icon: "quiz" },
  { value: "true_false", label: "Vrai/Faux", icon: "toggle_on" },
  { value: "poll", label: "Sondage", icon: "how_to_vote" },
];

function typeLabel(type) {
  if (type === undefined || type === null) return "QCM";
  return questionTypes.find((t) => t.value === type)?.label || "QCM";
}

function typeIcon(type) {
  if (type === undefined || type === null) return "quiz";
  return questionTypes.find((t) => t.value === type)?.icon || "quiz";
}

function typePillClass(type) {
  if (type === "poll") return "pill-sky";
  if (type === "true_false") return "pill-accent";
  return "pill-neutral";
}

onMounted(async () => {
  const quizId = route.params.id;
  if (!quizId) {
    loading.value = false;
    return;
  }

  try {
    const response = await adminApi.getQuiz(quizId);
    quiz.value = response.quiz;
  } catch {
    quiz.value = null;
  } finally {
    loading.value = false;
  }
});
</script>
