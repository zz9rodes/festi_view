<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Profile header -->
      <section class="card flex flex-col items-center gap-lg sm:flex-row">
        <div
          class="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-accent bg-primary/20"
        >
          <img
            v-if="authStore.user?.avatar"
            :src="authStore.user.avatar"
            alt="Avatar"
            class="h-full w-full object-cover"
          />
          <span v-else class="font-display text-display-lg-mobile text-accent">
            {{ initials }}
          </span>
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-xs text-center sm:text-left">
          <h1 class="truncate font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            {{ authStore.user?.display_name || "Mon profil" }}
          </h1>
          <p class="truncate font-body text-body-md text-ink-muted">
            {{ authStore.user?.email }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-sm pt-xs sm:justify-start">
            <span class="pill pill-accent">
              <span class="material-symbols-outlined filled text-base">star</span>
              Membre Quiwiz
            </span>
            <span v-if="authStore.isAdmin" class="pill pill-sky">
              <span class="material-symbols-outlined text-base">shield</span>
              Admin
            </span>
          </div>
        </div>

        <button type="button" class="btn btn-danger btn-sm shrink-0" @click="handleLogout">
          <span class="material-symbols-outlined text-lg">logout</span>
          Se déconnecter
        </button>
      </section>

      <section class="grid grid-cols-1 items-start gap-lg md:grid-cols-12">
        <!-- Public key -->
        <div class="card flex flex-col gap-md md:col-span-5">
          <div class="flex items-center gap-sm">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-mint"
            >
              <span class="material-symbols-outlined text-2xl">key</span>
            </div>
            <div class="flex flex-col">
              <h2 class="font-title text-title-md text-on-surface">Ma clé publique</h2>
              <p class="font-body text-label-sm text-ink-muted">
                Pour recevoir des messages anonymes
              </p>
            </div>
          </div>

          <code
            class="block select-all break-all rounded-lg border-2 border-surface-border bg-ground px-md py-sm font-mono text-body-md text-on-ground"
          >
            {{ authStore.user?.public_key || "Non disponible" }}
          </code>

          <button
            type="button"
            class="btn w-full"
            :class="copied ? 'btn-mint' : 'btn-secondary'"
            :disabled="!authStore.user?.public_key"
            @click="copyPublicKey"
          >
            <span class="material-symbols-outlined text-lg">{{ copied ? "check" : "content_copy" }}</span>
            {{ copied ? "Clé copiée !" : "Copier ma clé" }}
          </button>

          <p class="font-body text-label-sm text-ink-muted">
            Partage cette clé pour permettre à tes amis de t'envoyer un message anonyme.
          </p>

          <router-link to="/messages" class="btn btn-secondary w-full">
            <span class="material-symbols-outlined text-lg">mail</span>
            Voir mes messages
          </router-link>
        </div>

        <!-- Edit form -->
        <form class="card flex flex-col gap-md md:col-span-7" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-xs">
            <h2 class="font-title text-title-md text-on-surface">Informations personnelles</h2>
            <p class="font-body text-label-sm text-ink-muted">
              Mets à jour ton nom d'affichage et ton adresse email.
            </p>
          </div>

          <div class="flex flex-col gap-xs">
            <label for="displayName" class="field-label">Nom d'affichage</label>
            <input
              id="displayName"
              v-model="form.display_name"
              type="text"
              required
              class="input"
              placeholder="Votre nom"
            />
          </div>

          <div class="flex flex-col gap-xs">
            <label for="email" class="field-label">Email</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              required
              class="input"
              placeholder="votre@email.com"
            />
          </div>

          <div
            v-if="authStore.error"
            class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
          >
            <span class="material-symbols-outlined text-lg text-danger">error</span>
            <p class="font-body text-body-md text-danger">{{ authStore.error }}</p>
          </div>

          <div
            v-if="successMessage"
            class="flex items-start gap-sm rounded-lg border-2 border-mint/40 bg-mint/10 px-md py-sm"
          >
            <span class="material-symbols-outlined filled text-lg text-mint">check_circle</span>
            <p class="font-body text-body-md text-mint">{{ successMessage }}</p>
          </div>

          <div class="flex justify-end border-t border-surface-border pt-md">
            <button type="submit" :disabled="submitting" class="btn btn-primary w-full sm:w-auto">
              <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
              <span v-else class="material-symbols-outlined text-lg">save</span>
              {{ submitting ? "Enregistrement..." : "Enregistrer les modifications" }}
            </button>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import { useAuthStore } from "@/stores/auth";
import { useClipboard } from "@/composables/useClipboard";
import { getInitials } from "@/utils/format";

const authStore = useAuthStore();
const router = useRouter();
const { copied, copy } = useClipboard();

const successMessage = ref("");
const submitting = ref(false);

const initials = computed(() => getInitials(authStore.user?.display_name || ""));

const form = ref({
  display_name: "",
  email: "",
});

onMounted(() => {
  if (authStore.user) {
    form.value = {
      display_name: authStore.user.display_name,
      email: authStore.user.email,
    };
  }
});

async function handleSubmit() {
  if (submitting.value) return;
  successMessage.value = "";
  submitting.value = true;
  try {
    const success = await authStore.updateProfile(form.value);
    if (success) {
      successMessage.value = "Profil mis à jour avec succès !";
      setTimeout(() => {
        successMessage.value = "";
      }, 3000);
    }
  } finally {
    submitting.value = false;
  }
}

async function copyPublicKey() {
  if (!authStore.user?.public_key) return;
  await copy(authStore.user.public_key);
}

function handleLogout() {
  authStore.logout();
  router.push("/");
}
</script>
