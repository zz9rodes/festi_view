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
            Utilisateurs
          </h1>
          <p class="font-body text-body-md text-ink-muted tabular-nums">
            {{ users.length }} utilisateur{{ users.length > 1 ? "s" : "" }} inscrit{{ users.length > 1 ? "s" : "" }}
          </p>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement des utilisateurs...</p>
      </div>

      <!-- Empty -->
      <EmptyState
        v-else-if="users.length === 0"
        icon="group_off"
        title="Aucun utilisateur"
        text="Aucun utilisateur n'est inscrit pour le moment."
      />

      <!-- List -->
      <div v-else class="flex flex-col gap-sm">
        <router-link
          v-for="user in users"
          :key="user.id"
          :to="`/admin/users/${user.public_key}`"
          class="group flex items-center gap-md rounded-xl border-2 border-surface-border bg-surface p-md transition-colors duration-hover-fade hover:border-accent/60"
        >
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-surface-border bg-surface-raised"
          >
            <img
              v-if="user.avatar"
              :src="user.avatar"
              :alt="user.display_name"
              class="h-full w-full object-cover"
            />
            <span v-else class="font-display text-title-md text-accent">
              {{ getInitials(user.display_name) }}
            </span>
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-xs">
            <div class="flex items-center gap-sm">
              <h2 class="truncate font-title text-title-md text-on-surface">
                {{ user.display_name }}
              </h2>
              <span v-if="user.is_admin" class="pill pill-primary shrink-0">
                <span class="material-symbols-outlined text-base">shield</span>
                Admin
              </span>
            </div>
            <p class="truncate font-body text-body-md text-ink-muted">{{ user.email }}</p>
          </div>

          <div class="hidden shrink-0 flex-col items-end gap-xs md:flex">
            <span class="font-body text-label-sm text-ink-muted">Inscrit le</span>
            <span class="font-body text-body-md text-on-ground">{{
              formatShortDate(user.created_at)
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
import { formatShortDate, getInitials } from "@/utils/format";

const loading = ref(true);
const users = ref([]);

onMounted(async () => {
  try {
    const response = await adminApi.getUsers();
    users.value = response.users || [];
  } catch {
    users.value = [];
  } finally {
    loading.value = false;
  }
});
</script>
