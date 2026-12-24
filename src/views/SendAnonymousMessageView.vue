<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto w-full max-w-5xl flex-1 px-lg py-xl pb-28 md:pb-8">
      <!-- Loading State -->
      <div
        v-if="loadingRecipient"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Recherche du destinataire...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="errorRecipient" class="mx-auto max-w-lg">
        <EmptyState icon="link_off" title="Oups !" :text="errorRecipient" tone="primary">
          <router-link to="/" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">home</span>
            Retour à l'accueil
          </router-link>
        </EmptyState>
      </div>

      <div v-else class="grid grid-cols-1 items-start gap-lg md:grid-cols-12">
        <!-- Recipient card -->
        <aside class="card flex flex-col items-center gap-md text-center md:sticky md:top-28 md:col-span-5">
          <div
            class="h-32 w-32 overflow-hidden rounded-full border-4 border-accent bg-surface-raised"
          >
            <img
              v-if="recipient?.avatar"
              :src="recipient.avatar"
              :alt="recipient.display_name"
              class="h-full w-full object-cover"
            />
            <img
              v-else
              src="/images/mascots/quiwiz_mascot_owl.jpg"
              alt="Chouette messagère"
              class="h-full w-full object-cover"
            />
          </div>

          <span class="pill pill-accent">
            <span class="material-symbols-outlined filled text-base">lock</span>
            100% anonyme
          </span>

          <h1 class="font-display text-headline-lg text-on-surface">
            Message pour {{ recipient?.display_name }}
          </h1>
          <p class="font-body text-body-md text-ink-muted">
            Écris ce que tu penses vraiment. {{ recipient?.display_name }} ne saura jamais qui
            tu es.
          </p>

          <div
            class="flex w-full items-start gap-sm rounded-lg border border-surface-border bg-ground p-md text-left"
          >
            <span class="material-symbols-outlined text-xl text-mint">visibility_off</span>
            <p class="font-body text-label-sm text-ink-muted">
              Aucune information sur ton identité n'est partagée avec le destinataire.
            </p>
          </div>
        </aside>

        <!-- Compose / Success card -->
        <section class="card flex flex-col gap-lg md:col-span-7">
          <!-- Success State -->
          <div v-if="success" class="flex flex-col items-center gap-md py-md text-center">
            <div
              class="flex h-16 w-16 items-center justify-center rounded-full border-2 border-mint/40 bg-mint/15 text-mint"
            >
              <span class="material-symbols-outlined filled text-4xl">check_circle</span>
            </div>
            <h2 class="font-display text-headline-lg text-on-surface">Message envoyé !</h2>
            <p class="max-w-sm font-body text-body-md text-ink-muted">
              Ton message secret est bien parti. Personne ne saura que c'était toi.
            </p>
            <button type="button" class="btn btn-primary" @click="resetForm">
              <span class="material-symbols-outlined text-lg">send</span>
              Envoyer un autre message
            </button>

            <div
              class="mt-md flex w-full flex-col items-center gap-sm rounded-xl border-2 border-surface-border bg-ground p-lg"
            >
              <img
                src="/images/mascots/quiwiz_mascot_owl.jpg"
                alt="Mascotte Quiwiz"
                class="h-16 w-16 rounded-lg border-2 border-surface-border object-cover"
              />
              <h3 class="font-title text-title-md text-on-surface">
                Envie de recevoir tes propres messages ?
              </h3>
              <p class="font-body text-body-md text-ink-muted">
                Crée ton lien anonyme et partage-le autour de toi.
              </p>
              <router-link
                :to="authStore.isAuthenticated ? '/messages' : '/signup'"
                class="btn btn-accent btn-sm"
              >
                <span class="material-symbols-outlined text-lg">link</span>
                {{ authStore.isAuthenticated ? "Voir mes messages" : "Créer mon lien anonyme" }}
              </router-link>
            </div>
          </div>

          <!-- Form -->
          <form v-else class="flex flex-col gap-md" @submit.prevent="handleSubmit">
            <div class="flex flex-col gap-xs">
              <label for="content" class="field-label">Ton message secret</label>
              <textarea
                id="content"
                v-model="content"
                required
                rows="5"
                maxlength="1000"
                class="input min-h-[150px] resize-none"
                placeholder="Écris quelque chose de gentil (ou de mystérieux)..."
              ></textarea>
              <div class="flex items-center justify-between">
                <span class="font-body text-label-sm text-ink-muted">Reste anonyme ✨</span>
                <span class="font-body text-label-sm tabular-nums text-ink-muted">
                  {{ content.length }}/1000
                </span>
              </div>
            </div>

            <div class="flex flex-col gap-xs">
              <span class="field-label">Idées de messages</span>
              <div class="flex flex-wrap gap-sm">
                <button
                  v-for="idea in promptIdeas"
                  :key="idea"
                  type="button"
                  class="pill border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:border-accent hover:text-accent"
                  @click="content = idea"
                >
                  {{ idea }}
                </button>
              </div>
            </div>

            <div
              v-if="messagesStore.error"
              class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
            >
              <span class="material-symbols-outlined text-lg text-danger">error</span>
              <p class="font-body text-body-md text-danger">{{ messagesStore.error }}</p>
            </div>

            <button
              type="submit"
              :disabled="sending || !content.trim()"
              class="btn btn-primary w-full"
            >
              <Loader2 v-if="sending" class="h-4 w-4 animate-spin" />
              <span v-else class="material-symbols-outlined text-lg">send</span>
              {{ sending ? "Envoi en cours..." : "Envoyer anonymement" }}
            </button>
          </form>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useMessagesStore } from "@/stores/messages";
import { useAuthStore } from "@/stores/auth";
import { usersApi } from "@/services/api";
import { createIdempotencyKey } from "@/utils/idempotency";

const route = useRoute();
const messagesStore = useMessagesStore();
const authStore = useAuthStore();

const content = ref("");
const success = ref(false);
const sending = ref(false);
const messageKey = ref(createIdempotencyKey());

const recipient = ref(null);
const loadingRecipient = ref(true);
const errorRecipient = ref(null);

const promptIdeas = [
  "Tu es incroyable !",
  "Je pense souvent à toi...",
  "Un secret pour toi 👀",
  "Bravo pour aujourd'hui !",
];

onMounted(async () => {
  const publicKey = route.params.publicKey;
  if (!publicKey) {
    errorRecipient.value = "Lien invalide";
    loadingRecipient.value = false;
    return;
  }

  try {
    const response = await usersApi.getUserByPublicKey(publicKey);
    recipient.value = response;
  } catch (e) {
    errorRecipient.value = "Utilisateur introuvable ou lien expiré";
  } finally {
    loadingRecipient.value = false;
  }
});

async function handleSubmit() {
  if (sending.value) return;
  const publicKey = route.params.publicKey;
  if (!publicKey) return;

  sending.value = true;
  try {
    const result = await messagesStore.sendMessage(publicKey, content.value, messageKey.value);
    if (result) {
      success.value = true;
      content.value = "";
      messageKey.value = createIdempotencyKey();
    }
  } finally {
    sending.value = false;
  }
}

function resetForm() {
  success.value = false;
  content.value = "";
}
</script>
