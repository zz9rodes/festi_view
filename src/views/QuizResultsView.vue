<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-xl px-lg py-xl pb-28 md:pb-8">
      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des résultats...</p>
      </div>

      <template v-else-if="stats">
        <!-- Header -->
        <section class="flex flex-col justify-between gap-lg md:flex-row md:items-end">
          <div class="flex flex-col gap-sm">
            <span class="pill pill-accent self-start">
              <span class="material-symbols-outlined filled text-base">leaderboard</span>
              Résultats du quiz
            </span>
            <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
              {{ stats.quiz?.title }}
            </h1>
            <p class="font-body text-body-lg text-ink-muted">
              Suis les statistiques et le classement de ton quiz en direct.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-sm">
            <router-link to="/dashboard" class="btn btn-secondary btn-sm">
              <span class="material-symbols-outlined text-lg">arrow_back</span>
              Retour
            </router-link>
            <router-link :to="`/dashboard/preview/${route.params.id}`" class="btn btn-mint btn-sm">
              <span class="material-symbols-outlined text-lg">share</span>
              Partager
            </router-link>
          </div>
        </section>

        <!-- Stats -->
        <section class="grid grid-cols-1 gap-md sm:grid-cols-2">
          <StatCard
            icon="groups"
            label="Participants"
            :value="stats.participantCount"
            tone="sky"
          />
          <StatCard
            icon="target"
            label="Score moyen"
            :value="`${stats.averagePercentage}%`"
            tone="accent"
          />
        </section>

        <!-- Podium top 3 -->
        <section v-if="top3.length > 0" class="card flex flex-col gap-lg">
          <div class="flex items-center justify-between gap-sm">
            <h2 class="flex items-center gap-sm font-display text-headline-md text-on-surface">
              <span class="material-symbols-outlined filled text-2xl text-accent">emoji_events</span>
              Podium
            </h2>
            <span class="pill pill-neutral">Top 3</span>
          </div>

          <div class="grid grid-cols-1 gap-md sm:grid-cols-3">
            <article
              v-for="(participant, index) in top3"
              :key="participant.id"
              class="flex flex-col items-center gap-sm rounded-lg border-2 p-lg text-center"
              :class="podiumClass(index)"
            >
              <span
                class="flex h-11 w-11 items-center justify-center rounded-full font-display text-title-md tabular-nums"
                :class="rankTileClass(index)"
              >
                {{ index + 1 }}
              </span>
              <h3 class="w-full truncate font-title text-title-md text-on-surface">
                {{ participant.participant_name }}
              </h3>
              <p
                class="font-display text-headline-md tabular-nums"
                :class="index === 0 ? 'text-accent' : 'text-on-ground'"
              >
                {{ participant.score }} / {{ participant.total_questions }}
              </p>
              <span class="pill pill-neutral tabular-nums">{{ participantPercentage(participant) }}%</span>
            </article>
          </div>
        </section>

        <!-- Full leaderboard -->
        <section class="card flex flex-col gap-lg">
          <div class="flex items-center justify-between gap-sm">
            <h2 class="font-headline text-headline-md text-on-surface">Classement complet</h2>
            <span class="pill pill-neutral tabular-nums">
              {{ stats.participants?.length || 0 }} participant{{ (stats.participants?.length || 0) > 1 ? "s" : "" }}
            </span>
          </div>

          <EmptyState
            v-if="!stats.participants || stats.participants.length === 0"
            icon="groups"
            title="Aucun participant pour le moment"
            text="Partage ton quiz pour commencer à recevoir des réponses et voir le classement se remplir !"
            tone="sky"
          >
            <router-link :to="`/dashboard/preview/${route.params.id}`" class="btn btn-primary">
              <span class="material-symbols-outlined text-lg">share</span>
              Partager mon quiz
            </router-link>
          </EmptyState>

          <div v-else class="flex flex-col gap-sm">
            <div
              v-for="(participant, index) in stats.participants"
              :key="participant.id"
              class="flex items-center justify-between gap-md rounded-lg border-2 p-md"
              :class="rowClass(index)"
            >
              <div class="flex min-w-0 items-center gap-md">
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-title-md tabular-nums"
                  :class="rankTileClass(index)"
                >
                  {{ index + 1 }}
                </span>
                <span class="truncate font-title text-title-md text-on-surface">
                  {{ participant.participant_name }}
                </span>
              </div>

              <div class="flex shrink-0 items-center gap-sm sm:gap-md">
                <div class="flex flex-col items-end">
                  <span
                    class="font-display text-title-md tabular-nums"
                    :class="index === 0 ? 'text-accent' : 'text-on-ground'"
                  >
                    {{ participant.score }} / {{ participant.total_questions }}
                  </span>
                  <span class="font-body text-label-sm tabular-nums text-ink-muted">
                    {{ participantPercentage(participant) }}%
                  </span>
                </div>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-accent"
                  title="Voir les détails"
                  aria-label="Voir les détails de la participation"
                  @click="openDetails(participant.id)"
                >
                  <span class="material-symbols-outlined text-lg">visibility</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </template>

      <!-- Fallback -->
      <div v-else class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="error"
          title="Résultats indisponibles"
          text="Impossible de charger les résultats de ce quiz pour le moment."
          tone="primary"
        >
          <router-link to="/dashboard" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour à mes quiz
          </router-link>
        </EmptyState>
      </div>
    </main>

    <!-- Details modal -->
    <AppModal
      :open="showDetailsModal"
      title="Détails de la participation"
      :subtitle="
        selectedParticipation
          ? `${selectedParticipation.participant_name} • ${selectedParticipation.score}/${selectedParticipation.total_questions} (${selectedParticipation.percentage}%)`
          : ''
      "
      size="lg"
      @close="closeDetails"
    >
      <div v-if="detailsLoading" class="flex justify-center py-xl">
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
      </div>

      <div v-else-if="selectedParticipation" class="flex flex-col gap-md">
        <div
          v-for="(result, index) in selectedParticipation.results"
          :key="index"
          class="rounded-lg border-2 p-md"
          :class="
            result.is_correct
              ? 'border-mint/40 bg-mint/5'
              : 'border-danger/40 bg-danger/5'
          "
        >
          <div class="flex items-start gap-sm">
            <span
              class="material-symbols-outlined filled shrink-0 text-xl"
              :class="result.is_correct ? 'text-mint' : 'text-danger'"
            >
              {{ result.is_correct ? "check_circle" : "cancel" }}
            </span>
            <h4 class="font-title text-title-md text-on-ground">
              {{ index + 1 }}. {{ result.question_text }}
            </h4>
          </div>

          <div class="mt-sm flex flex-col gap-xs sm:pl-8">
            <div
              v-for="(option, optIndex) in result.options"
              :key="optIndex"
              class="flex items-center justify-between gap-sm rounded border px-sm py-xs font-body text-body-md"
              :class="optionClass(result, optIndex)"
            >
              <span class="min-w-0 break-words">
                <span class="mr-xs font-label text-label-sm">{{ optionLetters[optIndex] }}.</span>
                {{ option }}
              </span>
              <span
                v-if="optIndex === result.correct_option_index"
                class="pill pill-mint shrink-0"
              >
                Correct
              </span>
              <span
                v-else-if="optIndex === result.selected_option_index"
                class="pill shrink-0 border border-danger/40 bg-danger/10 text-danger"
              >
                Réponse choisie
              </span>
            </div>
          </div>
        </div>
      </div>

      <p v-else class="py-lg text-center font-body text-body-md text-ink-muted">
        Aucun détail disponible pour cette participation.
      </p>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppModal from "@/components/ui/AppModal.vue";
import StatCard from "@/components/ui/StatCard.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useQuizStore } from "@/stores/quiz";

const route = useRoute();
const quizStore = useQuizStore();

const optionLetters = ["A", "B", "C", "D"];

const loading = ref(true);
const stats = ref(null);

const showDetailsModal = ref(false);
const detailsLoading = ref(false);
const selectedParticipation = ref(null);

const top3 = computed(() => (stats.value?.participants || []).slice(0, 3));

function participantPercentage(participant) {
  if (participant.percentage !== undefined) return participant.percentage;
  if (!participant.total_questions) return 0;
  return Math.round((participant.score / participant.total_questions) * 100);
}

function podiumClass(index) {
  if (index === 0) return "border-accent/70 bg-accent/10 sm:-translate-y-2";
  if (index === 1) return "border-surface-border bg-surface-raised";
  return "border-surface-border bg-surface-raised";
}

function rowClass(index) {
  if (index === 0) return "border-accent/60 bg-accent/10";
  if (index <= 2) return "border-surface-border bg-surface-raised";
  return "border-surface-border bg-ground";
}

function rankTileClass(index) {
  if (index === 0) return "bg-accent text-on-accent border-b-2 border-accent-lip";
  if (index === 1) return "bg-[#C9CDEB] text-ground border-b-2 border-[#8E93C4]";
  if (index === 2) return "bg-primary-soft text-ground border-b-2 border-primary";
  return "border border-surface-border bg-surface-raised text-ink-muted";
}

function optionClass(result, optIndex) {
  if (optIndex === result.correct_option_index) {
    return "border-mint/50 bg-mint/10 text-on-ground";
  }
  if (optIndex === result.selected_option_index && !result.is_correct) {
    return "border-danger/50 bg-danger/10 text-on-ground";
  }
  return "border-surface-border bg-ground text-ink-muted";
}

onMounted(async () => {
  stats.value = await quizStore.fetchQuizStats(route.params.id);
  loading.value = false;
});

async function openDetails(participationId) {
  showDetailsModal.value = true;
  detailsLoading.value = true;
  selectedParticipation.value = null;

  try {
    selectedParticipation.value = await quizStore.fetchParticipationDetails(participationId);
  } catch {
    selectedParticipation.value = null;
  } finally {
    detailsLoading.value = false;
  }
}

function closeDetails() {
  showDetailsModal.value = false;
  selectedParticipation.value = null;
}
</script>
