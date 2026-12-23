<template>
  <main class="flex min-h-screen items-center justify-center px-lg py-xl">
    <div
      class="flex w-full max-w-xl flex-col items-center gap-lg rounded-xl border-2 border-surface-border bg-surface p-lg text-center shadow-tactile-card md:p-xl"
    >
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
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import confetti from "canvas-confetti";

const route = useRoute();

const name = computed(() => route.query.name || "Participant");
const score = computed(() => parseInt(route.query.score) || 0);
const total = computed(() => parseInt(route.query.total) || 0);
const timeExpired = computed(() => route.query.expired === "1");
const isPollResult = computed(() => total.value <= 0);
const percentage = computed(() =>
  total.value > 0 ? Math.round((score.value / total.value) * 100) : 0
);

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

onMounted(() => {
  if (isPollResult.value || timeExpired.value) return;
  confetti({
    particleCount: 150,
    spread: 100,
    origin: { y: 0.6 },
    colors: ["#C81E3A", "#FFB800", "#1FD18A", "#38BDF8"],
  });
});
</script>
