<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-2xl px-lg pt-2xl pb-28 md:pb-2xl">
      <!-- Hero -->
      <section class="grid grid-cols-1 items-center gap-xl lg:grid-cols-12">
        <div class="flex flex-col gap-lg lg:col-span-7">
          <span
            class="inline-flex items-center gap-sm self-start rounded-full border border-surface-border bg-surface px-md py-xs font-body text-label-sm text-accent"
          >
            <span class="material-symbols-outlined filled text-base">bolt</span>
            Quiz entre amis &amp; messages anonymes
          </span>

          <h1
            class="text-balance font-display text-display-lg-mobile text-on-ground md:text-display-lg"
          >
            Bienvenue sur <span class="text-accent">Quiwiz</span>
          </h1>

          <p class="max-w-xl text-pretty font-body text-body-lg text-ink-muted">
            Crée des quiz amusants pour tes amis et ta famille, partage un lien unique sur
            WhatsApp et découvre qui te connaît vraiment — tout en recevant des messages
            anonymes.
          </p>

          <div class="flex flex-wrap items-center gap-md pt-sm">
            <router-link
              :to="authStore.isAuthenticated ? '/dashboard' : '/signup'"
              class="btn btn-primary btn-lg"
            >
              <span class="material-symbols-outlined text-xl">rocket_launch</span>
              {{ authStore.isAuthenticated ? "Accéder à mes quiz" : "Commencer gratuitement" }}
            </router-link>
            <router-link to="/explore" class="btn btn-secondary btn-lg">
              <span class="material-symbols-outlined text-xl">explore</span>
              Explorer les quiz
            </router-link>
          </div>

          <div class="flex flex-wrap items-center gap-x-lg gap-y-sm font-body text-label-sm text-ink-muted">
            <span class="flex items-center gap-xs">
              <span class="material-symbols-outlined filled text-base text-mint">check_circle</span>
              Gratuit et sans installation
            </span>
            <span class="flex items-center gap-xs">
              <span class="material-symbols-outlined filled text-base text-mint">check_circle</span>
              Prêt en 2 minutes
            </span>
            <span class="flex items-center gap-xs">
              <span class="material-symbols-outlined filled text-base text-mint">check_circle</span>
              Partage sur WhatsApp
            </span>
          </div>
        </div>

        <!-- Live preview card -->
        <div class="lg:col-span-5">
          <div class="card flex flex-col gap-md">
            <div class="flex items-center justify-between gap-sm">
              <span class="pill border border-mint/30 bg-mint/15 text-mint">
                <span class="material-symbols-outlined filled text-base">sensors</span>
                Exemple en direct
              </span>
              <span class="font-body text-label-sm tabular-nums text-ink-muted">
                5 participants
              </span>
            </div>

            <div class="overflow-hidden rounded-lg border-2 border-surface-border bg-ground">
              <img
                src="/images/mascots/quiwiz_mascot_kiwi.jpg"
                alt="Mascotte Quiwiz"
                class="h-44 w-full object-cover object-center"
              />
            </div>

            <h2 class="font-headline text-headline-md text-on-surface">Le quiz des amis</h2>

            <div class="flex flex-col gap-sm">
              <div
                class="flex items-center justify-between rounded-lg border border-accent bg-surface-raised px-md py-sm"
              >
                <div class="flex items-center gap-sm">
                  <span
                    class="flex h-7 w-7 items-center justify-center rounded bg-accent font-display text-label-lg tabular-nums text-on-accent"
                    >1</span
                  >
                  <span class="font-title text-title-md text-on-surface-raised">Ty</span>
                </div>
                <span class="font-display text-title-md tabular-nums text-accent">22 / 28</span>
              </div>

              <div
                class="flex items-center justify-between rounded-lg border border-surface-border bg-ground px-md py-sm"
              >
                <div class="flex items-center gap-sm">
                  <span
                    class="flex h-7 w-7 items-center justify-center rounded bg-ink-muted font-display text-label-lg tabular-nums text-ground"
                    >2</span
                  >
                  <span class="font-body text-body-lg text-on-ground">MHD</span>
                </div>
                <span class="font-display text-title-md tabular-nums text-on-ground">20 / 28</span>
              </div>
            </div>

            <div
              class="flex items-center justify-between gap-md rounded-lg border border-surface-border bg-ground p-md"
            >
              <div class="flex min-w-0 items-center gap-sm">
                <span class="material-symbols-outlined filled shrink-0 text-xl text-accent">lock</span>
                <span class="truncate font-body text-body-md text-ink-muted"
                  >« Dis-moi ce que tu penses en secret ! »</span
                >
              </div>
              <span
                class="shrink-0 rounded-full border border-surface-border bg-surface-raised px-sm py-xs font-body text-label-sm text-primary-soft"
                >Anonyme</span
              >
            </div>
          </div>
        </div>
      </section>

      <!-- How it works -->
      <section class="grid grid-cols-1 items-stretch gap-lg md:grid-cols-3">
        <article class="card flex flex-col gap-sm">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-sky"
          >
            <span class="material-symbols-outlined text-2xl">auto_awesome</span>
          </div>
          <h3 class="font-headline text-headline-md text-on-surface">Créez vos quiz</h3>
          <p class="font-body text-body-md text-ink-muted">
            Concevez des questions personnalisées sur vos passions ou votre groupe d'amis en
            deux minutes.
          </p>
        </article>

        <article class="card flex flex-col gap-sm">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-mint"
          >
            <span class="material-symbols-outlined text-2xl">share</span>
          </div>
          <h3 class="font-headline text-headline-md text-on-surface">Partagez le lien</h3>
          <p class="font-body text-body-md text-ink-muted">
            Envoyez votre quiz ou votre lien de messages secrets directement sur WhatsApp ou en
            story.
          </p>
        </article>

        <article class="card flex flex-col gap-sm">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg border border-surface-border bg-surface-raised text-accent"
          >
            <span class="material-symbols-outlined filled text-2xl">emoji_events</span>
          </div>
          <h3 class="font-headline text-headline-md text-on-surface">Suivez le podium</h3>
          <p class="font-body text-body-md text-ink-muted">
            Consultez le classement en temps réel et découvrez qui décroche la première place.
          </p>
        </article>
      </section>
    </main>
  </div>
</template>

<script setup>
import AppHeader from "@/components/layout/AppHeader.vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
</script>
