<template>
  <div class="flex min-h-screen flex-col">
    <AuthHeader />

    <main class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-lg py-2xl">
      <div class="card flex flex-col gap-lg">
        <div class="flex flex-col items-center gap-sm text-center">
          <div
            class="flex h-14 w-14 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent"
          >
            <span class="material-symbols-outlined filled text-3xl">celebration</span>
          </div>
          <h1 class="font-display text-headline-lg text-on-surface">Inscription</h1>
          <p class="font-body text-body-md text-ink-muted">
            Crée ton compte pour défier tes amis
          </p>
        </div>

        <form class="flex flex-col gap-md" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-xs">
            <label for="displayName" class="field-label">Nom d'affichage</label>
            <input
              id="displayName"
              v-model="displayName"
              type="text"
              required
              class="input"
              placeholder="Ton prénom"
              autocomplete="nickname"
            />
          </div>

          <div class="flex flex-col gap-xs">
            <label for="email" class="field-label">Email</label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              class="input"
              placeholder="votre@email.com"
              autocomplete="email"
            />
          </div>

          <div class="flex flex-col gap-xs">
            <label for="password" class="field-label">Mot de passe</label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              minlength="6"
              class="input"
              placeholder="••••••••"
              autocomplete="new-password"
            />
            <p class="font-body text-label-sm text-ink-muted">Minimum 6 caractères</p>
          </div>

          <div
            v-if="authStore.error"
            class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
          >
            <span class="material-symbols-outlined text-lg text-danger">error</span>
            <p class="font-body text-body-md text-danger">{{ authStore.error }}</p>
          </div>

          <button type="submit" :disabled="submitting" class="btn btn-primary w-full">
            <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
            <span v-else class="material-symbols-outlined text-lg">person_add</span>
            {{ submitting ? "Inscription..." : "S'inscrire" }}
          </button>
        </form>

        <p class="text-center font-body text-body-md text-ink-muted">
          Déjà un compte ?
          <router-link to="/login" class="font-semibold text-accent hover:underline">
            Connecte-toi
          </router-link>
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AuthHeader from "@/components/layout/AuthHeader.vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const router = useRouter();

const displayName = ref("");
const email = ref("");
const password = ref("");
const submitting = ref(false);

async function handleSubmit() {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const success = await authStore.signup(email.value, password.value, displayName.value);
    if (success) {
      router.push("/signup-success");
    }
  } finally {
    submitting.value = false;
  }
}
</script>
