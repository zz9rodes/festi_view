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
              :disabled="quizStore.loading || !quizTitle.trim()"
              class="btn btn-primary sm:flex-1"
            >
              <Loader2 v-if="quizStore.loading" class="h-4 w-4 animate-spin" />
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
          </div>

          <form class="flex flex-col gap-lg" @submit.prevent="handleAddQuestion">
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
                  Sélectionne la bonne réponse avec le bouton radio à droite.
                </p>
              </div>

              <div
                v-for="(option, index) in currentQuestion.options"
                :key="index"
                class="flex items-center gap-sm rounded-lg border-2 p-sm transition-colors duration-hover-fade"
                :class="
                  currentQuestion.correctIndex === index
                    ? 'border-mint/60 bg-mint/5'
                    : 'border-surface-border bg-ground'
                "
              >
                <label
                  :for="`option-${index}`"
                  class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border font-display text-title-md transition-colors duration-hover-fade"
                  :class="
                    currentQuestion.correctIndex === index
                      ? 'border-mint-lip bg-mint text-on-mint'
                      : 'border-surface-border bg-surface-raised text-ink-muted'
                  "
                >
                  {{ optionLetters[index] }}
                </label>

                <input
                  v-model="currentQuestion.options[index]"
                  type="text"
                  required
                  class="min-w-0 flex-1 bg-transparent px-xs py-sm font-body text-body-md text-on-ground placeholder:text-ink-muted focus:outline-none"
                  :placeholder="`Option ${optionLetters[index]}`"
                  :aria-label="`Option ${optionLetters[index]}`"
                />

                <input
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
              :disabled="quizStore.loading || !isQuestionValid"
              class="btn btn-primary w-full"
            >
              <Loader2 v-if="quizStore.loading" class="h-4 w-4 animate-spin" />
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
                <span class="flex items-center gap-xs font-body text-label-sm text-mint">
                  <span class="material-symbols-outlined filled text-sm">check_circle</span>
                  {{ q.options[q.correctIndex] }}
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

const quizStore = useQuizStore();
const router = useRouter();

const optionLetters = ["A", "B", "C", "D"];

const step = ref("title");
const quizTitle = ref("");
const quizId = ref(null);
const questions = ref([]);

const currentQuestion = ref({
  text: "",
  options: ["", "", "", ""],
  correctIndex: 0,
});

const isQuestionValid = computed(() => {
  return (
    currentQuestion.value.text.trim() &&
    currentQuestion.value.options.every((o) => o.trim()) &&
    currentQuestion.value.correctIndex !== null
  );
});

async function handleCreateQuiz() {
  const quiz = await quizStore.createQuiz(quizTitle.value);
  if (quiz) {
    quizId.value = quiz.id;
    step.value = "questions";
  }
}

async function handleAddQuestion() {
  const question = await quizStore.addQuestion(quizId.value, {
    question_text: currentQuestion.value.text,
    options: currentQuestion.value.options,
    correct_option_index: currentQuestion.value.correctIndex,
  });

  if (question) {
    questions.value.push({
      text: currentQuestion.value.text,
      options: [...currentQuestion.value.options],
      correctIndex: currentQuestion.value.correctIndex,
    });

    currentQuestion.value = {
      text: "",
      options: ["", "", "", ""],
      correctIndex: 0,
    };
  }
}

function handleFinish() {
  router.push(`/dashboard/preview/${quizId.value}`);
}
</script>
