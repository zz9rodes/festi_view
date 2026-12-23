<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Stepper -->
      <div class="flex items-center justify-center gap-md">
        <div class="flex items-center gap-sm">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-full border-b-4 font-display text-label-lg tabular-nums"
            :class="
              step === 'title'
                ? 'border-accent-lip bg-accent text-on-accent'
                : 'border-mint-lip bg-mint text-on-mint'
            "
          >
            <span v-if="step !== 'title'" class="material-symbols-outlined text-lg">check</span>
            <template v-else>1</template>
          </span>
          <span
            class="font-label text-label-lg"
            :class="step === 'title' ? 'text-on-ground' : 'text-ink-muted'"
            >Titre</span
          >
        </div>

        <div class="h-0.5 w-12 bg-surface-border sm:w-24"></div>

        <div class="flex items-center gap-sm">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-full border-b-4 font-display text-label-lg tabular-nums"
            :class="
              step === 'questions'
                ? 'border-accent-lip bg-accent text-on-accent'
                : 'border-surface-border bg-surface text-ink-muted'
            "
            >2</span
          >
          <span
            class="font-label text-label-lg"
            :class="step === 'questions' ? 'text-on-ground' : 'text-ink-muted'"
            >Questions</span
          >
        </div>
      </div>

      <!-- Title step -->
      <section v-if="step === 'title'" class="card flex flex-col gap-lg">
        <div class="flex flex-col items-center gap-sm text-center">
          <div
            class="flex h-14 w-14 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent"
          >
            <span class="material-symbols-outlined filled text-3xl">edit_square</span>
          </div>
          <h1 class="font-display text-headline-lg text-on-surface">Créer un nouveau quiz</h1>
          <p class="font-body text-body-md text-ink-muted">
            Commence par donner un titre accrocheur à ton quiz.
          </p>
        </div>

        <form class="flex flex-col gap-md" @submit.prevent="handleCreateQuiz">
          <div class="flex flex-col gap-xs">
            <label for="title" class="field-label">Titre du quiz</label>
            <input
              id="title"
              v-model="quizTitle"
              type="text"
              required
              class="input"
              placeholder="Ex : Le quiz de nos vacances"
            />
          </div>

          <div class="flex flex-col gap-xs">
            <span class="field-label">Durée du quiz</span>
            <div class="flex flex-wrap gap-sm">
              <button
                v-for="option in durationOptions"
                :key="option.label"
                type="button"
                class="btn btn-sm"
                :class="quizDuration === option.value ? 'btn-primary' : 'btn-secondary'"
                @click="quizDuration = option.value"
              >
                <span class="material-symbols-outlined text-base">{{ option.icon }}</span>
                {{ option.label }}
              </button>
            </div>
            <p class="font-body text-label-sm text-ink-muted">
              <template v-if="quizDuration">
                Les joueurs auront {{ quizDuration / 60 }} min pour répondre à toutes les questions.
                Le quiz est envoyé automatiquement à la fin du temps.
              </template>
              <template v-else>
                Aucune limite de temps : les joueurs répondent à leur rythme.
              </template>
            </p>
          </div>

          <div
            v-if="quizStore.error"
            class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
          >
            <span class="material-symbols-outlined text-lg text-danger">error</span>
            <p class="font-body text-body-md text-danger">{{ quizStore.error }}</p>
          </div>

          <div class="flex flex-col-reverse gap-sm pt-xs sm:flex-row">
            <router-link to="/dashboard" class="btn btn-ghost sm:flex-1">Annuler</router-link>
            <button
              type="submit"
              :disabled="creatingQuiz || !quizTitle.trim()"
              class="btn btn-primary sm:flex-1"
            >
              <Loader2 v-if="creatingQuiz" class="h-4 w-4 animate-spin" />
              <span v-else class="material-symbols-outlined text-lg">arrow_forward</span>
              Continuer
            </button>
          </div>
        </form>
      </section>

      <!-- Questions step -->
      <template v-else-if="step === 'questions'">
        <section class="card flex flex-col gap-lg">
          <div class="flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between">
            <div class="flex items-center gap-md">
              <div
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-sky/40 bg-sky/15 text-sky"
              >
                <span class="material-symbols-outlined filled text-3xl">help</span>
              </div>
              <div class="flex min-w-0 flex-col gap-xs">
                <span class="truncate font-body text-label-sm text-ink-muted">{{ quizTitle }}</span>
                <h1 class="font-display text-headline-lg text-on-surface">
                  Question {{ questions.length + 1 }}
                </h1>
                <p class="font-body text-body-md text-ink-muted">
                  Ajoute tes questions une par une.
                </p>
              </div>
            </div>

            <span class="pill pill-mint shrink-0 self-start tabular-nums sm:self-auto">
              <span class="material-symbols-outlined text-base">list_alt</span>
              {{ questions.length }} ajoutée{{ questions.length > 1 ? "s" : "" }}
            </span>
            <span v-if="quizDuration" class="pill pill-sky shrink-0 self-start tabular-nums sm:self-auto">
              <span class="material-symbols-outlined text-base">timer</span>
              {{ quizDuration / 60 }} min
            </span>
          </div>

          <form class="flex flex-col gap-lg" @submit.prevent="handleAddQuestion">
            <div class="flex flex-col gap-xs">
              <span class="field-label">Type de question</span>
              <div class="flex flex-col gap-sm sm:flex-row">
                <button
                  v-for="type in questionTypes"
                  :key="type.value"
                  type="button"
                  class="btn flex-1"
                  :class="currentQuestion.type === type.value ? 'btn-primary' : 'btn-secondary'"
                  @click="setType(type.value)"
                >
                  <span class="material-symbols-outlined text-lg">{{ type.icon }}</span>
                  {{ type.label }}
                </button>
              </div>
            </div>

            <div class="flex flex-col gap-xs">
              <label for="question" class="field-label">Question</label>
              <input
                id="question"
                v-model="currentQuestion.text"
                type="text"
                required
                class="input"
                placeholder="Pose ta question..."
              />
            </div>

            <div class="flex flex-col gap-sm">
              <div class="flex flex-col gap-xs">
                <span class="field-label">Options de réponse</span>
                <p class="font-body text-label-sm text-ink-muted">
                  <template v-if="currentQuestion.type === 'poll'">
                    Aucune bonne réponse : les votes de chacun seront comptés.
                  </template>
                  <template v-else-if="currentQuestion.type === 'true_false'">
                    Choisis si la bonne réponse est Vrai ou Faux.
                  </template>
                  <template v-else>
                    Sélectionne la bonne réponse avec le bouton radio à droite.
                  </template>
                </p>
              </div>

              <div
                v-for="(option, index) in currentQuestion.options"
                :key="index"
                class="flex items-center gap-sm rounded-lg border-2 p-sm transition-colors duration-hover-fade"
                :class="
                  currentQuestion.type !== 'poll' && currentQuestion.correctIndex === index
                    ? 'border-mint/60 bg-mint/5'
                    : 'border-surface-border bg-ground'
                "
              >
                <label
                  :for="`option-${index}`"
                  class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border font-display text-title-md transition-colors duration-hover-fade"
                  :class="
                    currentQuestion.type !== 'poll' && currentQuestion.correctIndex === index
                      ? 'border-mint-lip bg-mint text-on-mint'
                      : 'border-surface-border bg-surface-raised text-ink-muted'
                  "
                >
                  {{ optionLetters[index] }}
                </label>

                <input
                  v-if="currentQuestion.type !== 'true_false'"
                  v-model="currentQuestion.options[index]"
                  type="text"
                  required
                  class="min-w-0 flex-1 bg-transparent px-xs py-sm font-body text-body-md text-on-ground placeholder:text-ink-muted focus:outline-none"
                  :placeholder="`Option ${optionLetters[index]}`"
                  :aria-label="`Option ${optionLetters[index]}`"
                />
                <span
                  v-else
                  class="min-w-0 flex-1 px-xs py-sm font-body text-body-md text-on-ground"
                >
                  {{ option }}
                </span>

                <input
                  v-if="currentQuestion.type !== 'poll'"
                  :id="`option-${index}`"
                  v-model="currentQuestion.correctIndex"
                  type="radio"
                  :value="index"
                  class="h-5 w-5 shrink-0 cursor-pointer"
                  :aria-label="`Option ${optionLetters[index]} correcte`"
                />
              </div>
            </div>

            <div
              v-if="quizStore.error"
              class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
            >
              <span class="material-symbols-outlined text-lg text-danger">error</span>
              <p class="font-body text-body-md text-danger">{{ quizStore.error }}</p>
            </div>

            <button
              type="submit"
              :disabled="addingQuestion || !isQuestionValid"
              class="btn btn-primary w-full"
            >
              <Loader2 v-if="addingQuestion" class="h-4 w-4 animate-spin" />
              <span v-else class="material-symbols-outlined text-lg">add_circle</span>
              Ajouter la question
            </button>
          </form>
        </section>

        <!-- Added questions -->
        <section v-if="questions.length > 0" class="card flex flex-col gap-md">
          <div class="flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-col gap-xs">
              <h2 class="font-title text-title-md text-on-surface">
                Questions ajoutées ({{ questions.length }})
              </h2>
              <p class="font-body text-label-sm text-ink-muted">
                Vérifie tes questions puis termine pour partager ton quiz.
              </p>
            </div>

            <button type="button" class="btn btn-accent btn-sm shrink-0" @click="handleFinish">
              <span class="material-symbols-outlined text-lg">check_circle</span>
              Terminer et partager
              <span class="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>

          <ol class="flex flex-col gap-sm">
            <li
              v-for="(q, index) in questions"
              :key="index"
              class="flex items-start gap-sm rounded-lg border border-surface-border bg-ground px-md py-sm"
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised font-display text-label-lg tabular-nums text-accent"
              >
                {{ index + 1 }}
              </span>
              <div class="flex min-w-0 flex-col gap-xs">
                <span class="font-body text-body-md text-on-ground">{{ q.text }}</span>
                <span class="flex flex-wrap items-center gap-xs">
                  <span class="pill shrink-0" :class="typePillClass(q.type)">
                    <span class="material-symbols-outlined text-sm">{{ typeIcon(q.type) }}</span>
                    {{ typeLabel(q.type) }}
                  </span>
                  <span
                    v-if="q.type !== 'poll'"
                    class="flex items-center gap-xs font-body text-label-sm text-mint"
                  >
                    <span class="material-symbols-outlined filled text-sm">check_circle</span>
                    {{ q.options[q.correctIndex] }}
                  </span>
                  <span v-else class="font-body text-label-sm text-ink-muted">
                    Votes comptés, aucune bonne réponse
                  </span>
                </span>
              </div>
            </li>
          </ol>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import { useQuizStore } from "@/stores/quiz";
import { createIdempotencyKey } from "@/utils/idempotency";

const quizStore = useQuizStore();
const router = useRouter();

const optionLetters = ["A", "B", "C", "D"];

const questionTypes = [
  { value: "mcq", label: "QCM", icon: "quiz" },
  { value: "true_false", label: "Vrai/Faux", icon: "toggle_on" },
  { value: "poll", label: "Sondage", icon: "how_to_vote" },
];

const durationOptions = [
  { label: "Sans limite", value: null, icon: "all_inclusive" },
  { label: "1 min", value: 60, icon: "timer" },
  { label: "2 min", value: 120, icon: "timer" },
  { label: "5 min", value: 300, icon: "timer" },
  { label: "10 min", value: 600, icon: "timer" },
];

const step = ref("title");
const quizTitle = ref("");
const quizDuration = ref(null);
const quizId = ref(null);
const questions = ref([]);
const creatingQuiz = ref(false);
const addingQuestion = ref(false);
const quizKey = ref(createIdempotencyKey());
const questionKey = ref(createIdempotencyKey());

const currentQuestion = ref({
  text: "",
  type: "mcq",
  options: ["", "", "", ""],
  correctIndex: 0,
});

function typeLabel(type) {
  return questionTypes.find((t) => t.value === type)?.label || "QCM";
}

function typeIcon(type) {
  return questionTypes.find((t) => t.value === type)?.icon || "quiz";
}

function typePillClass(type) {
  if (type === "poll") return "pill-sky";
  if (type === "true_false") return "pill-accent";
  return "pill-neutral";
}

function setType(type) {
  if (currentQuestion.value.type === type) return;
  currentQuestion.value.type = type;
  if (type === "true_false") {
    currentQuestion.value.options = ["Vrai", "Faux"];
    currentQuestion.value.correctIndex = 0;
  } else {
    currentQuestion.value.options = ["", "", "", ""];
    currentQuestion.value.correctIndex = type === "poll" ? null : 0;
  }
}

function resetCurrentQuestion() {
  const type = currentQuestion.value.type;
  currentQuestion.value = {
    text: "",
    type,
    options: type === "true_false" ? ["Vrai", "Faux"] : ["", "", "", ""],
    correctIndex: type === "poll" ? null : 0,
  };
}

const isQuestionValid = computed(() => {
  const q = currentQuestion.value;
  if (!q.text.trim()) return false;
  if (q.type === "true_false") return q.correctIndex === 0 || q.correctIndex === 1;
  if (q.type === "poll") return q.options.every((o) => o.trim());
  return q.options.every((o) => o.trim()) && q.correctIndex !== null;
});

async function handleCreateQuiz() {
  if (creatingQuiz.value) return;
  creatingQuiz.value = true;
  try {
    const quiz = await quizStore.createQuiz(quizTitle.value, quizDuration.value, quizKey.value);
    if (quiz) {
      quizId.value = quiz.id;
      step.value = "questions";
    }
  } finally {
    creatingQuiz.value = false;
  }
}

async function handleAddQuestion() {
  if (addingQuestion.value) return;
  addingQuestion.value = true;
  try {
    const q = currentQuestion.value;
    const question = await quizStore.addQuestion(
      quizId.value,
      {
        question_text: q.text,
        type: q.type,
        options: q.type === "true_false" ? ["Vrai", "Faux"] : [...q.options],
        correct_option_index: q.type === "poll" ? null : q.correctIndex,
      },
      questionKey.value
    );

    if (question) {
      questions.value.push({
        text: q.text,
        type: q.type,
        options: [...q.options],
        correctIndex: q.correctIndex,
      });

      questionKey.value = createIdempotencyKey();
      resetCurrentQuestion();
    }
  } finally {
    addingQuestion.value = false;
  }
}

function handleFinish() {
  router.push(`/dashboard/preview/${quizId.value}`);
}
</script>
