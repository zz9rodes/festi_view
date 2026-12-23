<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Page header -->
      <section class="flex flex-col gap-sm">
        <span class="pill self-start border border-surface-border bg-surface text-primary-soft">
          <span class="material-symbols-outlined filled text-base">visibility_off</span>
          Boîte anonyme
        </span>
        <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
          Mes messages secrets
        </h1>
        <p class="max-w-2xl font-body text-body-lg text-ink-muted">
          Consulte les messages anonymes que tes amis t'ont envoyés et partage ton lien pour
          en recevoir d'autres.
        </p>
      </section>

      <!-- Share banner -->
      <section
        class="card flex flex-col gap-md md:flex-row md:items-center md:justify-between"
      >
        <div class="flex min-w-0 flex-1 items-center gap-md">
          <img
            src="/images/mascots/quiwiz_mascot_owl.jpg"
            alt="Chouette messagère"
            class="hidden h-16 w-16 shrink-0 rounded-lg border-2 border-surface-border object-cover sm:block"
          />
          <div class="flex min-w-0 flex-1 flex-col gap-xs">
            <span class="field-label">Ton lien de messages anonymes</span>
            <code
              class="block w-full select-all truncate rounded-lg border border-surface-border bg-ground px-md py-sm font-mono text-body-md text-on-ground"
            >
              {{ shareLink }}
            </code>
          </div>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-sm">
          <button
            type="button"
            class="btn btn-sm flex-1 md:flex-none"
            :class="copied ? 'btn-mint' : 'btn-secondary'"
            @click="copyLink"
          >
            <span class="material-symbols-outlined text-lg">{{ copied ? "check" : "content_copy" }}</span>
            {{ copied ? "Lien copié !" : "Copier le lien" }}
          </button>
          <button type="button" class="btn btn-mint btn-sm flex-1 md:flex-none" @click="shareLinkWhatsApp">
            <span class="material-symbols-outlined text-lg">share</span>
            WhatsApp
          </button>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="messagesStore.loading && messagesStore.messages.length === 0"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement de tes messages...</p>
      </div>

      <!-- Empty -->
      <EmptyState
        v-else-if="messagesStore.messages.length === 0"
        image="/images/mascots/quiwiz_mascot_owl.jpg"
        title="Aucun message pour le moment"
        text="Partage ton lien autour de toi pour recevoir tes premiers messages anonymes !"
      >
        <button type="button" class="btn btn-primary" :class="copied ? 'btn-mint' : ''" @click="copyLink">
          <span class="material-symbols-outlined text-lg">{{ copied ? "check" : "content_copy" }}</span>
          {{ copied ? "Lien copié !" : "Copier mon lien" }}
        </button>
        <button type="button" class="btn btn-mint" @click="shareLinkWhatsApp">
          <span class="material-symbols-outlined text-lg">share</span>
          Partager sur WhatsApp
        </button>
      </EmptyState>

      <!-- Inbox -->
      <div v-else class="flex flex-col gap-md">
        <div class="flex items-center justify-between gap-sm">
          <h2 class="font-headline text-headline-md text-on-surface">Boîte de réception</h2>
          <span class="pill pill-neutral tabular-nums">
            {{ messagesStore.messages.length }} message{{ messagesStore.messages.length > 1 ? "s" : "" }}
          </span>
        </div>

        <article
          v-for="(message, index) in messagesStore.messages"
          :key="message.id"
          class="card flex flex-col gap-md transition-colors duration-hover-fade hover:border-accent/50"
        >
          <div class="flex items-start justify-between gap-md">
            <div class="flex items-center gap-sm">
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-raised text-primary-soft"
              >
                <span class="material-symbols-outlined filled text-lg">visibility_off</span>
              </div>
              <div class="flex flex-col">
                <p class="font-title text-title-md text-on-surface">
                  Anonyme #{{ messagesStore.messages.length - index }}
                </p>
                <p class="font-body text-label-sm text-ink-muted">
                  {{ formatDateTime(message.created_at) }}
                </p>
              </div>
            </div>

            <div class="flex shrink-0 items-center gap-xs">
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-mint transition-colors duration-hover-fade hover:bg-surface-border"
                title="Partager sur WhatsApp"
                aria-label="Partager sur WhatsApp"
                @click="shareMessage(message)"
              >
                <span class="material-symbols-outlined text-lg">ios_share</span>
              </button>
              <button
                type="button"
                class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-danger"
                title="Supprimer"
                aria-label="Supprimer le message"
                @click="messageToDelete = message"
              >
                <span class="material-symbols-outlined text-lg">delete</span>
              </button>
            </div>
          </div>

          <p class="whitespace-pre-wrap break-words font-body text-body-lg text-on-ground">
            {{ message.content }}
          </p>
        </article>
      </div>

      <!-- Delete confirmation -->
      <AppModal
        :open="!!messageToDelete"
        title="Supprimer ce message ?"
        subtitle="Cette action est irréversible."
        size="sm"
        @close="messageToDelete = null"
      >
        <div
          v-if="messageToDelete"
          class="flex items-start gap-sm rounded-lg border border-surface-border bg-ground p-md"
        >
          <span class="material-symbols-outlined text-xl text-accent">format_quote</span>
          <p class="line-clamp-3 font-body text-body-md text-ink-muted">
            {{ messageToDelete.content }}
          </p>
        </div>

        <template #footer>
          <button type="button" class="btn btn-ghost btn-sm" @click="messageToDelete = null">
            Annuler
          </button>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :disabled="deleting"
            @click="confirmDelete"
          >
            <span class="material-symbols-outlined text-lg">delete</span>
            Supprimer
          </button>
        </template>
      </AppModal>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppModal from "@/components/ui/AppModal.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useMessagesStore } from "@/stores/messages";
import { useAuthStore } from "@/stores/auth";
import { useClipboard } from "@/composables/useClipboard";
import { formatDateTime, shareOnWhatsApp } from "@/utils/format";

const messagesStore = useMessagesStore();
const authStore = useAuthStore();
const { copied, copy } = useClipboard();

const messageToDelete = ref(null);
const deleting = ref(false);

const shareLink = computed(() => {
  const baseUrl = window.location.origin;
  return `${baseUrl}/send/${authStore.user?.public_key}`;
});

onMounted(() => {
  messagesStore.fetchMessages();
});

async function copyLink() {
  await copy(shareLink.value);
}

function shareLinkWhatsApp() {
  shareOnWhatsApp(`Écris-moi un message anonyme sur Quiwiz : ${shareLink.value}`);
}

function shareMessage(message) {
  shareOnWhatsApp(`« ${message.content} »\n— Reçu anonymement sur Quiwiz`);
}

async function confirmDelete() {
  if (deleting.value || !messageToDelete.value) return;
  deleting.value = true;
  try {
    const deleted = await messagesStore.deleteMessage(messageToDelete.value.id);
    if (deleted) {
      messageToDelete.value = null;
    }
  } finally {
    deleting.value = false;
  }
}
</script>
