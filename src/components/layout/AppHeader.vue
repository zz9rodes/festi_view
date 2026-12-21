<template>
  <header class="sticky top-0 z-30 border-b border-surface-border bg-ground/95 backdrop-blur">
    <div class="mx-auto flex h-20 max-w-6xl items-center justify-between gap-md px-lg">
      <!-- Brand -->
      <router-link to="/" class="flex shrink-0 items-center gap-md">
        <span
          class="flex h-11 w-11 items-center justify-center rounded-lg border-b-4 border-primary-lip bg-primary text-on-primary"
        >
          <span class="material-symbols-outlined filled text-2xl">forum</span>
        </span>
        <span class="font-display text-headline-md text-on-ground">Quiwiz</span>
      </router-link>

      <!-- Desktop nav -->
      <nav class="hidden items-center gap-xs rounded-lg border border-surface-border bg-surface p-xs md:flex">
        <router-link to="/explore" :class="navClass(isActive('/explore'))">
          <span
            class="material-symbols-outlined text-lg"
            :class="isActive('/explore') ? 'filled text-accent' : ''"
            >explore</span
          >
          Explorer
        </router-link>

        <template v-if="authStore.isAuthenticated">
          <router-link to="/dashboard" :class="navClass(isActive('/dashboard'))">
            <span
              class="material-symbols-outlined text-lg"
              :class="isActive('/dashboard') ? 'filled text-accent' : ''"
              >grid_view</span
            >
            Mes Quiz
          </router-link>

          <router-link to="/messages" :class="navClass(isActive('/messages'))">
            <span
              class="material-symbols-outlined text-lg"
              :class="isActive('/messages') ? 'filled text-accent' : ''"
              >mail</span
            >
            Messages
          </router-link>

          <router-link to="/profile" :class="navClass(isActive('/profile'))">
            <span
              class="material-symbols-outlined text-lg"
              :class="isActive('/profile') ? 'filled text-accent' : ''"
              >person</span
            >
            Profil
          </router-link>

          <router-link v-if="authStore.isAdmin" to="/admin" :class="navClass(isActive('/admin'))">
            <span
              class="material-symbols-outlined text-lg"
              :class="isActive('/admin') ? 'filled text-accent' : ''"
              >admin_panel_settings</span
            >
            Admin
          </router-link>
        </template>

        <router-link v-else to="/login" :class="navClass(isActive('/login'))">
          <span class="material-symbols-outlined text-lg">login</span>
          Connexion
        </router-link>
      </nav>

      <!-- Desktop actions -->
      <div class="hidden items-center gap-sm md:flex">
        <template v-if="authStore.isAuthenticated">
          <router-link to="/dashboard/create" class="btn btn-accent btn-sm">
            <span class="material-symbols-outlined text-lg">add_circle</span>
            Créer un quiz
          </router-link>
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
            title="Se déconnecter"
            aria-label="Se déconnecter"
            @click="handleLogout"
          >
            <span class="material-symbols-outlined text-lg">logout</span>
          </button>
        </template>
        <template v-else>
          <router-link to="/demo" class="btn btn-accent btn-sm">
            <span class="material-symbols-outlined text-lg">play_circle</span>
            Démo
          </router-link>
          <router-link to="/signup" class="btn btn-primary btn-sm">
            <span class="material-symbols-outlined text-lg">rocket_launch</span>
            Commencer
          </router-link>
        </template>
      </div>

      <!-- Mobile actions -->
      <div class="flex items-center gap-sm md:hidden">
        <router-link
          v-if="authStore.isAuthenticated"
          to="/dashboard/create"
          class="flex h-10 w-10 items-center justify-center rounded-lg border-b-4 border-accent-lip bg-accent text-on-accent"
          aria-label="Créer un quiz"
        >
          <span class="material-symbols-outlined text-xl">add_circle</span>
        </router-link>
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded border border-surface-border bg-surface-raised text-on-ground"
          :aria-expanded="mobileOpen"
          aria-label="Ouvrir le menu"
          @click="mobileOpen = !mobileOpen"
        >
          <span class="material-symbols-outlined text-xl">{{ mobileOpen ? "close" : "menu" }}</span>
        </button>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-if="mobileOpen" class="border-t border-surface-border bg-surface px-lg py-md md:hidden">
      <nav class="flex flex-col gap-xs">
        <router-link to="/explore" :class="mobileNavClass(isActive('/explore'))" @click="mobileOpen = false">
          <span class="material-symbols-outlined text-xl">explore</span>
          Explorer
        </router-link>

        <template v-if="authStore.isAuthenticated">
          <router-link
            to="/dashboard"
            :class="mobileNavClass(isActive('/dashboard'))"
            @click="mobileOpen = false"
          >
            <span class="material-symbols-outlined text-xl">grid_view</span>
            Mes Quiz
          </router-link>
          <router-link
            to="/messages"
            :class="mobileNavClass(isActive('/messages'))"
            @click="mobileOpen = false"
          >
            <span class="material-symbols-outlined text-xl">mail</span>
            Messages
          </router-link>
          <router-link
            to="/profile"
            :class="mobileNavClass(isActive('/profile'))"
            @click="mobileOpen = false"
          >
            <span class="material-symbols-outlined text-xl">person</span>
            Profil
          </router-link>
          <router-link
            v-if="authStore.isAdmin"
            to="/admin"
            :class="mobileNavClass(isActive('/admin'))"
            @click="mobileOpen = false"
          >
            <span class="material-symbols-outlined text-xl">admin_panel_settings</span>
            Administration
          </router-link>
          <button
            type="button"
            class="mt-sm flex items-center gap-sm rounded px-md py-md text-left font-body text-body-lg text-primary-soft transition-colors duration-hover-fade hover:bg-surface-raised"
            @click="handleLogout"
          >
            <span class="material-symbols-outlined text-xl">logout</span>
            Se déconnecter
          </button>
        </template>

        <template v-else>
          <router-link to="/login" :class="mobileNavClass(isActive('/login'))" @click="mobileOpen = false">
            <span class="material-symbols-outlined text-xl">login</span>
            Connexion
          </router-link>
          <router-link to="/demo" :class="mobileNavClass(isActive('/demo'))" @click="mobileOpen = false">
            <span class="material-symbols-outlined text-xl">play_circle</span>
            Démo
          </router-link>
          <router-link to="/signup" class="btn btn-primary mt-sm w-full" @click="mobileOpen = false">
            <span class="material-symbols-outlined text-lg">rocket_launch</span>
            Commencer gratuitement
          </router-link>
        </template>
      </nav>
    </div>
  </header>

  <!-- Mobile bottom tab bar (authenticated) -->
  <nav
    v-if="authStore.isAuthenticated"
    class="fixed inset-x-0 bottom-0 z-40 border-t-2 border-surface-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    aria-label="Navigation principale"
  >
    <div class="grid grid-cols-4">
      <router-link to="/dashboard" :class="tabClass(isActive('/dashboard'))">
        <span
          class="material-symbols-outlined text-2xl"
          :class="isActive('/dashboard') ? 'filled' : ''"
          >grid_view</span
        >
        Mes Quiz
      </router-link>
      <router-link to="/explore" :class="tabClass(isActive('/explore'))">
        <span class="material-symbols-outlined text-2xl" :class="isActive('/explore') ? 'filled' : ''"
          >explore</span
        >
        Explorer
      </router-link>
      <router-link to="/messages" :class="tabClass(isActive('/messages'))">
        <span class="material-symbols-outlined text-2xl" :class="isActive('/messages') ? 'filled' : ''"
          >mail</span
        >
        Messages
      </router-link>
      <router-link to="/profile" :class="tabClass(isActive('/profile'))">
        <span class="material-symbols-outlined text-2xl" :class="isActive('/profile') ? 'filled' : ''"
          >person</span
        >
        Profil
      </router-link>
    </div>
  </nav>
</template>

<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const mobileOpen = ref(false);

function isActive(path) {
  if (path === "/dashboard") {
    return route.path === "/dashboard" || route.path.startsWith("/dashboard/");
  }
  return route.path === path || route.path.startsWith(`${path}/`);
}

function navClass(active) {
  return active
    ? "flex items-center gap-sm rounded bg-surface-raised px-md py-sm font-label text-label-lg text-on-surface-raised"
    : "flex items-center gap-sm rounded px-md py-sm font-body text-body-md text-ink-muted transition-colors duration-hover-fade hover:text-on-ground";
}

function mobileNavClass(active) {
  return active
    ? "flex items-center gap-sm rounded bg-surface-raised px-md py-md font-label text-label-lg text-on-surface-raised"
    : "flex items-center gap-sm rounded px-md py-md font-body text-body-lg text-ink-muted transition-colors duration-hover-fade hover:bg-surface-raised hover:text-on-ground";
}

function tabClass(active) {
  return `flex flex-col items-center gap-xs py-sm font-body text-label-sm transition-colors duration-hover-fade ${
    active ? "text-accent" : "text-ink-muted"
  }`;
}

function handleLogout() {
  mobileOpen.value = false;
  authStore.logout();
  router.push("/");
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  }
);
</script>
