<template>
  <main class="flex min-h-screen items-start justify-center px-lg py-xl">
    <div
      class="flex w-full max-w-2xl flex-col items-center gap-lg rounded-xl border-2 border-surface-border bg-surface p-lg text-center shadow-tactile-card md:p-xl"
    >
      <div v-if="loading" class="flex flex-col items-center gap-sm py-2xl">
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des résultats...</p>
      </div>

      <template v-else>
        <span class="pill border border-accent/40 bg-accent/15 text-accent">
          <span class="material-symbols-outlined filled text-base">{{
            isPollResult ? "how_to_vote" : "sports_score"
          }}</span>
          {{ isPollResult ? "Sondage terminé" : "Quiz terminé" }}
        </span>

        <span
          v-if="timeExpired"
          class="pill border border-danger/40 bg-danger/15 text-danger"
        >
          <span class="material-symbols-outlined text-base">timer_off</span>
          Temps écoulé
        </span>

        <div class="flex flex-col items-center gap-sm">
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            {{ isPollResult ? `Merci ${name} !` : `Félicitations ${name} !` }}
          </h1>
          <p v-if="timeExpired" class="font-body text-body-lg text-danger">
            Le temps est écoulé : tes réponses ont été enregistrées telles quelles.
          </p>
          <p v-else-if="isPollResult" class="font-body text-body-lg text-ink-muted">
            Tes réponses au sondage ont bien été enregistrées.
          </p>
          <p v-else class="font-body text-body-lg text-ink-muted">
            Tu as obtenu
            <span class="font-display tabular-nums text-on-ground">{{ score }} / {{ total }}</span>
            points
          </p>
          <p
            v-if="durationSeconds !== null"
            class="flex items-center justify-center gap-xs font-body text-body-md text-ink-muted"
          >
            <span class="material-symbols-outlined text-base">timer</span>
            Temps de réponse : {{ formatDuration(durationSeconds) }}
          </p>
        </div>

        <div
          v-if="!isPollResult"
          class="flex w-full flex-col items-center gap-sm rounded-xl border-2 border-surface-border bg-ground p-lg"
        >
          <div
            class="flex h-16 w-16 items-center justify-center rounded-lg border-2"
            :class="tier.tile"
          >
            <span class="material-symbols-outlined filled text-4xl">{{ tier.icon }}</span>
          </div>

          <div class="font-display text-display-lg tabular-nums" :class="tier.score">
            {{ percentage }}%
          </div>

          <p class="font-body text-body-md text-ink-muted">{{ message }}</p>
        </div>

        <section v-if="results.length > 0" class="flex w-full flex-col gap-md text-left">
          <div class="flex items-center justify-between gap-sm border-t border-surface-border pt-md">
            <h2 class="font-title text-title-md text-on-surface">Détail de tes réponses</h2>
            <span class="pill pill-neutral tabular-nums">
              {{ results.length }} question{{ results.length > 1 ? "s" : "" }}
            </span>
          </div>

          <div
            v-for="(result, index) in results"
            :key="result.question_id || index"
            class="rounded-lg border-2 p-md"
            :class="
              isPollResultRow(result)
                ? 'border-sky/40 bg-sky/5'
                : result.is_correct
                  ? 'border-mint/40 bg-mint/5'
                  : 'border-danger/40 bg-danger/5'
            "
          >
            <div class="flex items-start gap-sm">
              <span
                class="material-symbols-outlined filled shrink-0 text-xl"
                :class="
                  isPollResultRow(result)
                    ? 'text-sky'
                    : result.is_correct
                      ? 'text-mint'
                      : 'text-danger'
                "
              >
                {{
                  isPollResultRow(result)
                    ? "how_to_vote"
                    : result.is_correct
                      ? "check_circle"
                      : "cancel"
                }}
              </span>
              <h3 class="font-title text-title-md text-on-ground">
                {{ index + 1 }}. {{ result.question_text }}
              </h3>
              <span v-if="isPollResultRow(result)" class="pill pill-sky shrink-0">Sondage</span>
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
                  v-if="
                    !isPollResultRow(result) &&
                    result.correct_option_index !== null &&
                    optIndex === result.correct_option_index
                  "
                  class="pill pill-mint shrink-0"
                >
                  Correct
                </span>
                <span
                  v-else-if="optIndex === result.selected_option_index"
                  class="pill shrink-0"
                  :class="
                    isPollResultRow(result)
                      ? 'border border-sky/40 bg-sky/10 text-sky'
                      : 'border border-danger/40 bg-danger/10 text-danger'
                  "
                >
                  {{ isPollResultRow(result) ? "Ton vote" : "Ta réponse" }}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div class="flex w-full flex-col items-stretch justify-center gap-sm sm:flex-row">
          <router-link to="/" class="btn btn-primary sm:flex-1">
            <span class="material-symbols-outlined text-lg">home</span>
            Retour à l'accueil
          </router-link>
          <router-link
            v-if="!isPollResult"
            :to="`/quiz/${route.params.id}/podium`"
            class="btn btn-secondary sm:flex-1"
          >
            <span class="material-symbols-outlined filled text-lg text-accent">leaderboard</span>
            Voir le podium
          </router-link>
        </div>
      </template>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import confetti from "canvas-confetti";
import { useQuizStore } from "@/stores/quiz";

const route = useRoute();
const quizStore = useQuizStore();

const optionLetters = ["A", "B", "C", "D"];

const participation = ref(null);
const loading = ref(true);

const name = computed(() => participation.value?.participant_name || route.query.name || "Participant");
const score = computed(
  () => participation.value?.score ?? (parseInt(route.query.score) || 0)
);
const total = computed(
  () => participation.value?.total_questions ?? (parseInt(route.query.total) || 0)
);
const timeExpired = computed(() =>
  participation.value
    ? Boolean(participation.value.time_expired)
    : route.query.expired === "1"
);
const durationSeconds = computed(() => participation.value?.duration_seconds ?? null);
const results = computed(() => participation.value?.results || []);
const isPollResult = computed(() => total.value <= 0);
const percentage = computed(() => {
  if (participation.value?.percentage !== undefined && participation.value?.percentage !== null) {
    return Math.round(participation.value.percentage);
  }
  return total.value > 0 ? Math.round((score.value / total.value) * 100) : 0;
});

const tier = computed(() => {
  if (percentage.value >= 80) {
    return {
      icon: "emoji_events",
      tile: "border-accent/40 bg-accent/15 text-accent",
      score: "text-accent",
    };
  }
  if (percentage.value >= 60) {
    return {
      icon: "military_tech",
      tile: "border-sky/40 bg-sky/15 text-sky",
      score: "text-sky",
    };
  }
  if (percentage.value >= 40) {
    return {
      icon: "workspace_premium",
      tile: "border-mint/40 bg-mint/15 text-mint",
      score: "text-mint",
    };
  }
  return {
    icon: "school",
    tile: "border-surface-border bg-surface-raised text-ink-muted",
    score: "text-on-ground",
  };
});

const message = computed(() => {
  if (percentage.value >= 80) return "Incroyable ! Tu es un expert !";
  if (percentage.value >= 60) return "Très bien ! Continue comme ça !";
  if (percentage.value >= 40) return "Pas mal ! Tu peux faire encore mieux !";
  return "Continue à t'entraîner, tu vas y arriver !";
});

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return minutes > 0 ? `${minutes} min ${String(secs).padStart(2, "0")} s` : `${secs} s`;
}

function isPollResultRow(result) {
  return (
    result.type === "poll" ||
    result.correct_option_index === null ||
    result.correct_option_index === undefined
  );
}

function optionClass(result, optIndex) {
  if (isPollResultRow(result)) {
    if (optIndex === result.selected_option_index) {
      return "border-sky/50 bg-sky/10 text-on-ground";
    }
    return "border-surface-border bg-ground text-ink-muted";
  }
  if (optIndex === result.correct_option_index) {
    return "border-mint/50 bg-mint/10 text-on-ground";
  }
  if (optIndex === result.selected_option_index) {
    return "border-danger/50 bg-danger/10 text-on-ground";
  }
  return "border-surface-border bg-ground text-ink-muted";
}

onMounted(async () => {
  const pid = route.query.pid;
  if (pid) {
    participation.value = await quizStore.fetchParticipationResult(pid);
  }
  loading.value = false;

  if (isPollResult.value || timeExpired.value) return;
  confetti({
    particleCount: 150,
    spread: 100,
    origin: { y: 0.6 },
    colors: ["#C81E3A", "#FFB800", "#1FD18A", "#38BDF8"],
  });
});
</script>
