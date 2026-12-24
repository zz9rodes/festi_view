<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto w-full max-w-4xl flex-1 px-lg py-xl pb-28 md:pb-8">
      <!-- Loading -->
      <div v-if="loading" class="flex flex-col items-center justify-center gap-sm py-2xl text-center">
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du classement...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mx-auto max-w-lg">
        <EmptyState icon="cloud_off" title="Oups !" :text="error" tone="primary">
          <router-link to="/explore" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour aux quiz
          </router-link>
        </EmptyState>
      </div>

      <template v-else-if="stats">
        <!-- Header -->
        <div class="mb-xl flex flex-col items-center gap-md text-center">
          <router-link
            to="/explore"
            class="flex items-center gap-xs self-start font-body text-body-md text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
          >
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Tous les quiz
          </router-link>

          <span class="pill pill-accent">
            <span class="material-symbols-outlined filled text-base">emoji_events</span>
            Classement public
          </span>
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            {{ stats.quiz.title }}
          </h1>
          <p class="font-body text-body-lg text-ink-muted">
            Découvre qui domine ce quiz et tente de prendre la première place.
          </p>
        </div>

        <!-- Stats -->
        <div
          class="mb-xl grid grid-cols-1 gap-md"
          :class="stats.gradleableCount > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'"
        >
          <StatCard icon="groups" label="Participants" :value="stats.participantCount" tone="sky" />
          <StatCard icon="quiz" label="Questions" :value="stats.questionCount" tone="accent" />
          <StatCard
            v-if="stats.gradleableCount > 0"
            icon="monitoring"
            label="Moyenne"
            :value="`${stats.averagePercentage}%`"
            tone="mint"
          />
        </div>

        <!-- Top 5 -->
        <div class="card flex flex-col gap-lg">
          <div class="flex items-center justify-between gap-sm">
            <h2 class="flex items-center gap-sm font-display text-headline-md text-on-surface">
              <span class="material-symbols-outlined filled text-2xl text-accent">emoji_events</span>
              Top 5
            </h2>
            <span class="pill pill-neutral tabular-nums">
              {{ stats.top5?.length || 0 }} classé{{ (stats.top5?.length || 0) > 1 ? "s" : "" }}
            </span>
          </div>

          <EmptyState
            v-if="!stats.top5 || stats.top5.length === 0"
            icon="groups"
            title="Aucune participation"
            text="Personne n'a encore tenté ce quiz. Sois le premier à inscrire ton nom au classement !"
            tone="sky"
          >
            <router-link :to="`/quiz/${quizId}`" class="btn btn-primary">
              <span class="material-symbols-outlined filled text-lg">play_arrow</span>
              Jouer maintenant
            </router-link>
          </EmptyState>

          <div v-else class="flex flex-col gap-sm">
            <div
              v-for="(entry, index) in stats.top5"
              :key="index"
              class="flex items-center gap-md rounded-lg border-2 p-md"
              :class="rowClass(index)"
            >
              <span
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-title-md tabular-nums"
                :class="rankTileClass(index)"
              >
                {{ index + 1 }}
              </span>

              <div class="flex min-w-0 flex-1 flex-col">
                <p class="truncate font-title text-title-md text-on-surface">
                  {{ entry.participant_name }}
                </p>
                <p class="font-body text-label-sm text-ink-muted">
                  {{ formatShortDate(entry.completed_at) }}
                  <span v-if="entry.time_expired" class="text-danger"> · Temps écoulé</span>
                </p>
              </div>

              <div class="flex shrink-0 flex-col items-end">
                <p
                  class="font-display text-title-md tabular-nums"
                  :class="index === 0 ? 'text-accent' : 'text-on-ground'"
                >
                  {{
                    entry.total_questions > 0
                      ? `${entry.score} / ${entry.total_questions}`
                      : "—"
                  }}
                </p>
                <p
                  v-if="entry.total_questions > 0"
                  class="font-body text-label-sm tabular-nums text-ink-muted"
                >
                  {{ entry.percentage }}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- CTA -->
        <div class="mt-xl flex flex-col items-center justify-center gap-sm sm:flex-row">
          <router-link :to="`/quiz/${quizId}`" class="btn btn-primary">
            <span class="material-symbols-outlined filled text-lg">play_arrow</span>
            Jouer à ce quiz
          </router-link>
          <router-link to="/explore" class="btn btn-secondary">
            <span class="material-symbols-outlined text-lg">explore</span>
            Explorer d'autres quiz
          </router-link>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import StatCard from "@/components/ui/StatCard.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { quizApi } from "@/services/api";
import { formatShortDate } from "@/utils/format";

const route = useRoute();
const quizId = route.params.id;

const stats = ref(null);
const loading = ref(true);
const error = ref(null);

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

async function loadStats() {
  loading.value = true;
  error.value = null;
  try {
    stats.value = await quizApi.getPublicStats(quizId);
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

onMounted(loadStats);
</script>
