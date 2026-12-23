<template>
  <div class="flex min-h-screen flex-col">
    <!-- Play header -->
    <header class="sticky top-0 z-30 border-b border-surface-border bg-ground/95 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-3xl items-center justify-between gap-sm px-lg">
        <router-link
          to="/"
          class="flex shrink-0 items-center gap-xs rounded px-sm py-sm font-body text-body-md text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
        >
          <span class="material-symbols-outlined text-xl">close</span>
          <span class="hidden sm:inline">Quitter</span>
        </router-link>

        <span class="truncate font-display text-title-md text-on-ground">
          {{ quiz?.title || "Quiz" }}
        </span>

        <div class="flex shrink-0 items-center gap-sm">
          <span
            v-if="phase === 'playing' && hasTimer"
            class="pill tabular-nums"
            :class="
              remainingSeconds <= 10
                ? 'border border-danger/40 bg-danger/15 text-danger'
                : 'pill-sky'
            "
          >
            <span class="material-symbols-outlined text-base">timer</span>
            {{ timeLabel }}
          </span>
          <span
            v-if="phase === 'playing' && gradedCount > 0"
            class="hidden rounded-full border border-surface-border bg-surface px-md py-xs font-body text-label-sm tabular-nums text-ink-muted sm:inline-flex"
          >
            {{ currentQuestionIndex + 1 }} / {{ quiz.questions.length }}
          </span>
          <span
            v-if="phase === 'playing' && gradedCount > 0"
            class="pill pill-accent tabular-nums"
          >
            <span class="material-symbols-outlined filled text-base">star</span>
            {{ score }} pt{{ score > 1 ? "s" : "" }}
          </span>
        </div>
      </div>
    </header>

    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-lg py-xl">
      <!-- Loading -->
      <div v-if="loading" class="flex flex-1 flex-col items-center justify-center gap-sm py-2xl text-center">
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du quiz...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="search_off"
          title="Quiz introuvable"
          text="Ce quiz n'existe pas ou a été supprimé."
          tone="primary"
        >
          <router-link to="/" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">home</span>
            Retour à l'accueil
          </router-link>
        </EmptyState>
      </div>

      <!-- Already participated -->
      <div v-else-if="alreadyParticipated" class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="block"
          title="Vous avez déjà participé"
          text="Tu as déjà répondu à ce quiz. Découvre le classement pour voir ta position !"
        >
          <router-link :to="`/quiz/${route.params.id}/podium`" class="btn btn-accent">
            <span class="material-symbols-outlined filled text-lg">leaderboard</span>
            Voir le podium
          </router-link>
          <router-link to="/" class="btn btn-secondary">
            <span class="material-symbols-outlined text-lg">home</span>
            Accueil
          </router-link>
        </EmptyState>
      </div>

      <!-- Intro -->
      <section v-else-if="phase === 'intro'" class="mx-auto flex w-full max-w-xl flex-col gap-lg">
        <div class="card flex flex-col items-center gap-md text-center">
          <img
            src="/images/mascots/quiwiz_mascot.jpg"
            alt="Mascotte Quiwiz"
            class="h-28 w-28 animate-float rounded-xl border-2 border-surface-border object-cover"
          />
          <span class="pill pill-accent">
            <span class="material-symbols-outlined filled text-base">bolt</span>
            Prêt à jouer ?
          </span>
          <h1 class="font-display text-display-lg-mobile text-on-ground md:text-display-lg">
            {{ quiz.title }}
          </h1>
          <p class="font-body text-body-lg text-ink-muted">
            {{ quiz.questions?.length || 0 }} question{{ (quiz.questions?.length || 0) > 1 ? "s" : "" }}
            t'attendent. Bonne chance !
          </p>
          <p
            v-if="hasTimer"
            class="flex items-center justify-center gap-xs font-body text-body-md text-sky"
          >
            <span class="material-symbols-outlined text-base">timer</span>
            Durée : {{ quiz.time_limit_seconds / 60 }} min — les réponses sont bloquées quand le temps est écoulé.
          </p>

          <form class="mt-sm flex w-full max-w-sm flex-col gap-md" @submit.prevent="startQuiz">
            <div class="flex flex-col gap-xs">
              <label for="name" class="field-label text-center">Ton prénom</label>
              <input
                id="name"
                v-model="participantName"
                type="text"
                required
                class="input text-center text-body-lg"
                placeholder="Entre ton prénom"
                autocomplete="given-name"
              />
            </div>
            <button
              type="submit"
              :disabled="!participantName.trim()"
              class="btn btn-primary w-full"
            >
              <span class="material-symbols-outlined filled text-lg">play_arrow</span>
              Commencer le quiz
            </button>
          </form>
        </div>
      </section>

      <!-- Playing -->
      <section v-else-if="phase === 'playing'" class="flex w-full flex-col gap-lg">
        <!-- Progress -->
        <div class="flex flex-col gap-sm">
          <div class="flex items-center justify-between gap-sm">
            <span class="font-body text-label-sm uppercase tracking-wide text-ink-muted">
              Question {{ currentQuestionIndex + 1 }} sur {{ quiz.questions.length }}
            </span>
            <span v-if="gradedCount > 0" class="font-display text-title-md tabular-nums text-accent">
              {{ score }} point{{ score > 1 ? "s" : "" }}
            </span>
            <span v-else class="pill pill-sky">
              <span class="material-symbols-outlined filled text-base">how_to_vote</span>
              Sondage
            </span>
          </div>
          <div class="h-3 w-full overflow-hidden rounded-full border border-surface-border bg-surface">
            <div
              class="h-full rounded-full bg-accent transition-all duration-300"
              :style="{
                width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
              }"
            ></div>
          </div>
        </div>

        <div class="card flex flex-col gap-lg">
          <h2 class="font-headline text-headline-lg text-on-surface">
            {{ currentQ.question_text }}
          </h2>

          <div class="flex flex-col gap-sm">
            <button
              v-for="(option, index) in shuffledOptions"
              :key="`${currentQuestionIndex}-${option.originalIndex}`"
              type="button"
              :disabled="selectedAnswer !== null || timeExpired"
              class="flex w-full items-center gap-md rounded-lg border-2 px-md py-md text-left font-body text-body-lg transition-all duration-hover-fade"
              :class="getOptionClass(option.originalIndex)"
              @click="selectAnswer(option.originalIndex)"
            >
              <span
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-display text-title-md transition-colors duration-hover-fade"
                :class="getOptionLetterClass(option.originalIndex)"
              >
                {{ optionLetters[index] || String.fromCharCode(65 + index) }}
              </span>
              <span class="flex-1">{{ option.text }}</span>
              <span
                v-if="selectedAnswer !== null && option.originalIndex === selectedAnswer && isPollQ"
                class="material-symbols-outlined filled text-2xl text-sky"
                >check_circle</span
              >
              <span
                v-else-if="
                  selectedAnswer !== null &&
                  option.originalIndex === currentQ.correct_option_index
                "
                class="material-symbols-outlined filled text-2xl text-mint"
                >check_circle</span
              >
              <span
                v-else-if="
                  selectedAnswer !== null &&
                  option.originalIndex === selectedAnswer &&
                  option.originalIndex !== currentQ.correct_option_index
                "
                class="material-symbols-outlined filled text-2xl text-danger"
                >cancel</span
              >
            </button>
          </div>
        </div>

        <!-- Temps écoulé -->
        <div
          v-if="timeExpired"
          class="flex animate-pop-in items-center justify-center gap-sm rounded-lg border-2 border-danger/50 bg-danger/10 px-lg py-md text-center font-title text-title-md text-danger"
        >
          <span class="material-symbols-outlined filled text-xl">timer_off</span>
          Temps écoulé ! Tu ne peux plus répondre, tes réponses sont conservées.
        </div>

        <!-- Feedback -->
          <div
            v-if="selectedAnswer !== null || timeExpired"
            class="flex animate-pop-in flex-col items-center gap-md"
          >
            <div
              v-if="selectedAnswer !== null"
              class="flex w-full items-center justify-center gap-sm rounded-lg border-2 px-lg py-md font-title text-title-md"
              :class="
                isPollQ
                  ? 'border-sky/50 bg-sky/10 text-sky'
                  : isCorrect
                    ? 'border-mint/50 bg-mint/10 text-mint'
                    : 'border-danger/50 bg-danger/10 text-danger'
              "
            >
              <span class="material-symbols-outlined filled text-xl">{{
                isPollQ ? "how_to_vote" : isCorrect ? "celebration" : "sentiment_dissatisfied"
              }}</span>
              {{ feedback }}
            </div>

          <button
            type="button"
            :disabled="submitting"
            class="btn btn-primary w-full sm:w-auto"
            @click="nextQuestion"
          >
            <Loader2 v-if="submitting" class="h-4 w-4 animate-spin" />
            <span v-else class="material-symbols-outlined text-lg">{{
              timeExpired || currentQuestionIndex >= quiz.questions.length - 1
                ? "leaderboard"
                : "arrow_forward"
            }}</span>
            {{
              submitting
                ? "Envoi en cours..."
                : timeExpired || currentQuestionIndex >= quiz.questions.length - 1
                  ? "Voir les résultats"
                  : "Question suivante"
            }}
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import { useQuizStore } from "@/stores/quiz";
import EmptyState from "@/components/ui/EmptyState.vue";
import confetti from "canvas-confetti";
import { createIdempotencyKey } from "@/utils/idempotency";

const route = useRoute();
const router = useRouter();
const quizStore = useQuizStore();

const optionLetters = ["A", "B", "C", "D"];

const quiz = ref(null);
const loading = ref(true);
const error = ref(false);
const phase = ref("intro");
const participantName = ref("");
const currentQuestionIndex = ref(0);
const selectedAnswer = ref(null);
const score = ref(0);
const answers = ref([]);
const submitting = ref(false);
const alreadyParticipated = ref(false);
const feedback = ref("");
const participationKey = ref(createIdempotencyKey());
const remainingSeconds = ref(null);
const timeExpired = ref(false);
let timerId = null;
let startedAt = null;

function getCookie(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? match[2] : null;
}

function setCookie(name, value, days = 365) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

const feedbackMessages = {
  correct: ["Bravo ! 🎉", "Excellent ! ✨", "Parfait ! 🌟", "Super ! 🎯"],
  wrong: ["Dommage ! 😅", "Pas tout à fait... 🤔", "Presque ! 💫"],
};

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

const currentQ = computed(() => quiz.value?.questions?.[currentQuestionIndex.value] || {});

const hasTimer = computed(() => (quiz.value?.time_limit_seconds || 0) > 0);

const timeLabel = computed(() => {
  const seconds = Math.max(remainingSeconds.value ?? 0, 0);
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
});

const isPollQ = computed(() => {
  const q = currentQ.value;
  if (!q.id) return false;
  return q.type === "poll" || q.correct_option_index === null || q.correct_option_index === undefined;
});

const gradedCount = computed(() =>
  (quiz.value?.questions || []).filter(
    (q) => q.type !== "poll" && q.correct_option_index !== null && q.correct_option_index !== undefined
  ).length
);

const shuffledOptions = computed(() => {
  if (!currentQ.value.options) return [];
  const mapped = currentQ.value.options.map((text, originalIndex) => ({ text, originalIndex }));
  // Keep natural order for Vrai/Faux
  if (currentQ.value.type === "true_false") return mapped;
  return mapped.sort(() => Math.random() - 0.5);
});

const isCorrect = computed(
  () => !isPollQ.value && selectedAnswer.value === currentQ.value.correct_option_index
);

onMounted(async () => {
  const quizId = route.params.id;
  if (getCookie(`quiz_done_${quizId}`)) {
    alreadyParticipated.value = true;
    loading.value = false;
    return;
  }
  try {
    quiz.value = await quizStore.fetchQuizForPlay(quizId);
    if (!quiz.value) error.value = true;
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
});

function startQuiz() {
  participationKey.value = createIdempotencyKey();
  timeExpired.value = false;
  startedAt = Date.now();
  phase.value = "playing";
  startTimer();
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  if (!hasTimer.value) return;
  stopTimer();
  remainingSeconds.value = quiz.value.time_limit_seconds;
  timerId = setInterval(() => {
    remainingSeconds.value -= 1;
    if (remainingSeconds.value <= 0) {
      remainingSeconds.value = 0;
      timeExpired.value = true;
      stopTimer();
    }
  }, 1000);
}

onBeforeUnmount(stopTimer);

function selectAnswer(index) {
  selectedAnswer.value = index;

  if (isPollQ.value) {
    feedback.value = "Réponse enregistrée !";
    answers.value.push({
      question_id: currentQ.value.id,
      selected_option_index: index,
      correct: false,
    });
    return;
  }

  const correct = index === currentQ.value.correct_option_index;

  if (correct) {
    score.value++;
    feedback.value = pickRandom(feedbackMessages.correct);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#C81E3A", "#FFB800", "#1FD18A", "#38BDF8"],
    });
  } else {
    feedback.value = pickRandom(feedbackMessages.wrong);
  }

  answers.value.push({
    question_id: currentQ.value.id,
    selected_option_index: index,
    correct,
  });
}

function getOptionClass(index) {
  if (selectedAnswer.value === null) {
    return "cursor-pointer border-surface-border bg-surface-raised text-on-surface-raised hover:border-accent hover:brightness-110 active:translate-y-0.5";
  }
  if (isPollQ.value) {
    if (index === selectedAnswer.value) {
      return "border-sky bg-sky/10 text-on-ground";
    }
    return "border-surface-border bg-ground text-ink-muted opacity-50";
  }
  if (index === currentQ.value.correct_option_index) {
    return "border-mint bg-mint/10 text-on-ground";
  }
  if (index === selectedAnswer.value) {
    return "border-danger bg-danger/10 text-on-ground";
  }
  return "border-surface-border bg-ground text-ink-muted opacity-50";
}

function getOptionLetterClass(index) {
  if (selectedAnswer.value === null) {
    return "border-surface-border bg-ground text-ink-muted";
  }
  if (isPollQ.value) {
    if (index === selectedAnswer.value) {
      return "border-sky bg-sky text-on-sky";
    }
    return "border-surface-border bg-ground text-ink-muted";
  }
  if (index === currentQ.value.correct_option_index) {
    return "border-mint-lip bg-mint text-on-mint";
  }
  if (index === selectedAnswer.value) {
    return "border-danger-lip bg-danger text-on-danger";
  }
  return "border-surface-border bg-ground text-ink-muted";
}

async function submitQuiz() {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const elapsed = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;
    const durationSeconds = timeExpired.value
      ? quiz.value.time_limit_seconds
      : elapsed;
    const result = await quizStore.submitParticipation(
      quiz.value.id,
      participantName.value,
      answers.value,
      durationSeconds,
      participationKey.value
    );
    if (result) {
      stopTimer();
      setCookie(`quiz_done_${quiz.value.id}`, "1");
      participationKey.value = createIdempotencyKey();
      router.push({
        path: `/quiz/${quiz.value.id}/results`,
        query: {
          name: participantName.value,
          score: score.value,
          total: gradedCount.value,
          expired: timeExpired.value ? "1" : undefined,
        },
      });
    }
  } finally {
    submitting.value = false;
  }
}

async function nextQuestion() {
  if (timeExpired.value) {
    await submitQuiz();
    return;
  }
  if (currentQuestionIndex.value < quiz.value.questions.length - 1) {
    currentQuestionIndex.value++;
    selectedAnswer.value = null;
    feedback.value = "";
  } else {
    await submitQuiz();
  }
}
</script>
