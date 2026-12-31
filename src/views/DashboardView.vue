<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-xl px-lg py-xl pb-28 md:pb-8">
      <!-- Page header -->
      <section class="flex flex-col justify-between gap-lg md:flex-row md:items-end">
        <div class="flex flex-col gap-sm">
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            Mes Quiz
          </h1>
          <p class="max-w-xl font-body text-body-lg text-ink-muted">
            Gère tes créations, partage tes liens sur WhatsApp et suis les scores de tes amis.
          </p>
        </div>

        <div class="flex flex-col gap-sm sm:flex-row sm:items-center">
          <div
            class="flex items-center gap-lg rounded-lg border-2 border-surface-border bg-surface px-lg py-md"
          >
            <div class="flex flex-col">
              <span class="font-body text-label-sm text-ink-muted">Quiz actifs</span>
              <span class="font-display text-headline-md tabular-nums text-on-surface">
                {{ quizStore.quizzes.length }}
              </span>
            </div>
            <div class="h-8 w-px bg-surface-border"></div>
            <div class="flex flex-col">
              <span class="font-body text-label-sm text-ink-muted">Participants</span>
              <span class="font-display text-headline-md tabular-nums text-mint">
                {{ totalParticipants }}
              </span>
            </div>
          </div>

          <router-link to="/dashboard/import" class="btn btn-secondary shrink-0">
            <span class="material-symbols-outlined text-lg">auto_awesome</span>
            Importer avec IA
          </router-link>

          <router-link to="/dashboard/create" class="btn btn-accent shrink-0">
            <span class="material-symbols-outlined text-lg">add_circle</span>
            Créer un quiz
          </router-link>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="quizStore.loading && quizStore.quizzes.length === 0"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement de tes quiz...</p>
      </div>

      <!-- Empty -->
      <div v-else-if="quizStore.quizzes.length === 0" class="mx-auto w-full max-w-lg">
        <EmptyState
          image="/images/mascots/quiwiz_mascot_kiwi.jpg"
          title="Aucun quiz pour le moment"
          text="Crée ton premier quiz et partage-le avec tes proches pour découvrir qui te connaît le mieux !"
        >
          <router-link to="/dashboard/create" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">add_circle</span>
            Créer mon premier quiz
          </router-link>
        </EmptyState>
      </div>

      <!-- Quizzes grid -->
      <section v-else class="grid grid-cols-1 items-stretch gap-lg md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="quiz in quizStore.quizzes"
          :key="quiz.id"
          class="flex flex-col justify-between gap-lg rounded-xl border-2 border-surface-border bg-surface p-lg transition-colors duration-hover-fade hover:border-primary/60"
        >
          <div class="flex flex-col gap-md">
            <div class="flex items-center justify-between gap-sm">
              <span class="pill pill-primary">
                <span class="material-symbols-outlined text-base">quiz</span>
                Quiz
              </span>
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-danger"
                aria-label="Supprimer le quiz"
                title="Supprimer le quiz"
                @click="handleDelete(quiz.id)"
              >
                <span class="material-symbols-outlined text-lg">delete</span>
              </button>
            </div>

            <header class="flex flex-col gap-xs">
              <h2 class="break-words font-headline text-headline-md text-on-surface">
                {{ quiz.title }}
              </h2>
              <p class="flex flex-wrap items-center gap-xs font-body text-body-md tabular-nums text-ink-muted">
                <span>
                  {{ quiz.question_count || 0 }} question{{ (quiz.question_count || 0) > 1 ? "s" : "" }}
                  · {{ quiz.participant_count || 0 }} participant{{ (quiz.participant_count || 0) > 1 ? "s" : "" }}
                </span>
                <span v-if="quiz.time_limit_seconds" class="flex items-center gap-xs text-sky">
                  <span class="material-symbols-outlined text-base">timer</span>
                  {{ quiz.time_limit_seconds / 60 }} min
                </span>
              </p>
            </header>
          </div>

          <footer class="flex items-center gap-sm">
            <router-link
              :to="`/dashboard/preview/${quiz.id}`"
              class="btn btn-mint btn-sm flex-1"
            >
              <span class="material-symbols-outlined text-lg">share</span>
              Partager
            </router-link>
            <router-link
              :to="`/dashboard/edit/${quiz.id}`"
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:border-accent hover:text-accent"
              title="Modifier les questions"
              aria-label="Modifier les questions"
            >
              <span class="material-symbols-outlined text-xl">edit</span>
            </router-link>
            <router-link
              :to="`/dashboard/results/${quiz.id}`"
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded border-b-4 border-accent-lip bg-accent text-on-accent transition-all duration-press hover:brightness-105 active:translate-y-0.5"
              title="Statistiques et classement"
              aria-label="Statistiques et classement"
            >
              <span class="material-symbols-outlined filled text-xl">leaderboard</span>
            </router-link>
          </footer>
        </article>
      </section>

      <!-- Delete confirmation modal -->
      <AppModal
        :open="showDeleteModal"
        title="Supprimer le quiz ?"
        subtitle="Cette action est irréversible."
        size="sm"
        @close="cancelDelete"
      >
        <div class="flex items-start gap-sm rounded-lg border border-surface-border bg-ground p-md">
          <span class="material-symbols-outlined shrink-0 text-2xl text-danger">delete_forever</span>
          <p class="font-body text-body-md text-ink-muted">
            Êtes-vous sûr de vouloir supprimer ce quiz ? Toutes les questions, participations
            et résultats associés seront définitivement effacés.
          </p>
        </div>

        <template #footer>
          <button type="button" class="btn btn-ghost btn-sm" @click="cancelDelete">
            Annuler
          </button>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :disabled="deleting"
            @click="confirmDelete"
          >
            <span class="material-symbols-outlined text-lg">delete</span>
            Supprimer
          </button>
        </template>
      </AppModal>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppModal from "@/components/ui/AppModal.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useQuizStore } from "@/stores/quiz";

const quizStore = useQuizStore();
const showDeleteModal = ref(false);
const quizToDelete = ref(null);
const deleting = ref(false);

const totalParticipants = computed(() =>
  quizStore.quizzes.reduce((sum, quiz) => sum + (quiz.participant_count || 0), 0)
);

onMounted(() => {
  quizStore.fetchMyQuizzes();
});

function handleDelete(id) {
  quizToDelete.value = id;
  showDeleteModal.value = true;
}

async function confirmDelete() {
  if (deleting.value || !quizToDelete.value) return;
  deleting.value = true;
  try {
    const deleted = await quizStore.deleteQuiz(quizToDelete.value);
    if (deleted) {
      showDeleteModal.value = false;
      quizToDelete.value = null;
    }
  } finally {
    deleting.value = false;
  }
}

function cancelDelete() {
  showDeleteModal.value = false;
  quizToDelete.value = null;
}
</script>
