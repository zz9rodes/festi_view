<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-xl px-lg py-xl pb-28 md:pb-8">
      <!-- Header -->
      <section class="flex items-center gap-md">
        <div
          class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/20 text-primary-soft"
        >
          <span class="material-symbols-outlined filled text-3xl">shield</span>
        </div>
        <div class="flex flex-col gap-xs">
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            Administration
          </h1>
          <p class="font-body text-body-lg text-ink-muted">
            Vue d'ensemble de la plateforme Quiwiz
          </p>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des statistiques...</p>
      </div>

      <template v-else>
        <!-- Stats -->
        <section class="grid grid-cols-1 gap-lg md:grid-cols-3">
          <StatCard icon="groups" label="Utilisateurs" :value="stats.users" tone="sky" />
          <StatCard icon="quiz" label="Quiz créés" :value="stats.quizzes" tone="accent" />
          <StatCard
            icon="emoji_events"
            label="Participations"
            :value="stats.participations"
            tone="mint"
          />
        </section>

        <!-- Quick links -->
        <section class="grid grid-cols-1 gap-lg md:grid-cols-2">
          <router-link
            to="/admin/users"
            class="card group flex items-center justify-between gap-md transition-colors duration-hover-fade hover:border-accent/60"
          >
            <div class="flex min-w-0 items-center gap-md">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-sky"
              >
                <span class="material-symbols-outlined text-2xl">groups</span>
              </div>
              <div class="flex min-w-0 flex-col gap-xs">
                <h2 class="font-headline text-headline-md text-on-surface">
                  Gérer les utilisateurs
                </h2>
                <p class="font-body text-body-md text-ink-muted">
                  Voir tous les comptes et leurs activités
                </p>
              </div>
            </div>
            <span
              class="material-symbols-outlined shrink-0 text-ink-muted transition-colors duration-hover-fade group-hover:text-accent"
              >chevron_right</span
            >
          </router-link>

          <router-link
            to="/admin/quizzes"
            class="card group flex items-center justify-between gap-md transition-colors duration-hover-fade hover:border-accent/60"
          >
            <div class="flex min-w-0 items-center gap-md">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-accent"
              >
                <span class="material-symbols-outlined text-2xl">quiz</span>
              </div>
              <div class="flex min-w-0 flex-col gap-xs">
                <h2 class="font-headline text-headline-md text-on-surface">
                  Voir tous les quiz
                </h2>
                <p class="font-body text-body-md text-ink-muted">
                  Consulter les quiz créés par les utilisateurs
                </p>
              </div>
            </div>
            <span
              class="material-symbols-outlined shrink-0 text-ink-muted transition-colors duration-hover-fade group-hover:text-accent"
              >chevron_right</span
            >
          </router-link>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import StatCard from "@/components/ui/StatCard.vue";
import { adminApi } from "@/services/api";

const loading = ref(true);
const stats = ref({
  users: 0,
  quizzes: 0,
  participations: 0,
});

onMounted(async () => {
  try {
    const [usersRes, quizzesRes, participationsRes] = await Promise.all([
      adminApi.getUsers(),
      adminApi.getQuizzes(),
      adminApi.getParticipations(),
    ]);

    stats.value = {
      users: usersRes.users?.length || 0,
      quizzes: quizzesRes.quizzes?.length || 0,
      participations: participationsRes.participations?.length || 0,
    };
  } catch {
    // Keep default stats when the admin endpoints are unavailable
  } finally {
    loading.value = false;
  }
});
</script>
