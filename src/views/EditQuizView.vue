<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-lg px-lg py-xl pb-28 md:pb-8">
      <!-- Header -->
      <section class="flex items-center gap-md">
        <router-link
          to="/dashboard"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-on-ground"
          aria-label="Retour à mes quiz"
        >
          <span class="material-symbols-outlined text-xl">arrow_back</span>
        </router-link>
        <div class="flex min-w-0 flex-col gap-xs">
          <span class="font-body text-label-sm uppercase tracking-wide text-ink-muted">
            Modifier le quiz
          </span>
          <h1 class="break-words font-display text-headline-lg text-on-ground">
            {{ quiz?.title || "Quiz" }}
          </h1>
        </div>
      </section>

      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center gap-sm py-2xl text-center"
      >
        <Loader2 class="h-8 w-8 animate-spin text-accent" />
        <p class="font-body text-body-md text-ink-muted">Chargement du quiz...</p>
      </div>

      <!-- Not found -->
      <div v-else-if="!quiz" class="mx-auto w-full max-w-lg">
        <EmptyState
          icon="search_off"
          title="Quiz introuvable"
          text="Ce quiz n'existe pas ou tu n'y as pas accès."
          tone="primary"
        >
          <router-link to="/dashboard" class="btn btn-primary">
            <span class="material-symbols-outlined text-lg">arrow_back</span>
            Retour à mes quiz
          </router-link>
        </EmptyState>
      </div>

      <template v-else>
        <!-- Question form -->
        <section class="card flex flex-col gap-lg">
          <div class="flex items-start justify-between gap-sm">
            <div class="flex items-center gap-md">
              <div
                class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-sky/40 bg-sky/15 text-sky"
              >
                <span class="material-symbols-outlined filled text-3xl">{{
                  editingId ? "edit" : "help"
                }}</span>
              </div>
              <div class="flex min-w-0 flex-col gap-xs">
                <h2 class="font-title text-title-md text-on-surface">
                  {{
                    editingId
                      ? `Modifier la question ${editingPosition + 1}`
                      : "Ajouter une question"
                  }}
                </h2>
                <p class="font-body text-label-sm text-ink-muted">
                  {{
                    editingId
                      ? "Modifie le texte, le type ou les réponses puis enregistre."
                      : "Ajoute une nouvelle question à la fin du quiz."
                  }}
                </p>
              </div>
            </div>
            <button
              v-if="editingId"
              type="button"
              class="btn btn-ghost btn-sm shrink-0"
              @click="cancelEdit"
            >
              <span class="material-symbols-outlined text-lg">close</span>
              Annuler
            </button>
          </div>

          <form class="flex flex-col gap-lg" @submit.prevent="handleSaveQuestion">
            <div class="flex flex-col gap-xs">
              <span class="field-label">Type de question</span>
              <div class="flex flex-col gap-sm sm:flex-row">
                <button
                  v-for="type in questionTypes"
                  :key="type.value"
                  type="button"
                  class="btn flex-1"
                  :class="form.type === type.value ? 'btn-primary' : 'btn-secondary'"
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
                v-model="form.text"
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
                  <template v-if="form.type === 'poll'">
                    Aucune bonne réponse : les votes de chacun seront comptés.
                  </template>
                  <template v-else-if="form.type === 'true_false'">
                    Choisis si la bonne réponse est Vrai ou Faux.
                  </template>
                  <template v-else>
                    Sélectionne la bonne réponse avec le bouton radio à droite.
                  </template>
                </p>
              </div>

              <div
                v-for="(option, index) in form.options"
                :key="index"
                class="flex items-center gap-sm rounded-lg border-2 p-sm transition-colors duration-hover-fade"
                :class="
                  form.type !== 'poll' && form.correctIndex === index
                    ? 'border-mint/60 bg-mint/5'
                    : 'border-surface-border bg-ground'
                "
              >
                <label
                  :for="`option-${index}`"
                  class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border font-display text-title-md transition-colors duration-hover-fade"
                  :class="
                    form.type !== 'poll' && form.correctIndex === index
                      ? 'border-mint-lip bg-mint text-on-mint'
                      : 'border-surface-border bg-surface-raised text-ink-muted'
                  "
                >
                  {{ optionLetters[index] }}
                </label>

                <input
                  v-if="form.type !== 'true_false'"
                  v-model="form.options[index]"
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
                  v-if="form.type !== 'poll'"
                  :id="`option-${index}`"
                  v-model="form.correctIndex"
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
              :disabled="saving || !isFormValid"
              class="btn btn-primary w-full"
            >
              <Loader2 v-if="saving" class="h-4 w-4 animate-spin" />
              <span v-else class="material-symbols-outlined text-lg">{{
                editingId ? "save" : "add_circle"
              }}</span>
              {{
                saving
                  ? "Enregistrement..."
                  : editingId
                    ? "Enregistrer les modifications"
                    : "Ajouter la question"
              }}
            </button>
          </form>
        </section>

        <!-- Questions list -->
        <section class="card flex flex-col gap-md">
          <div class="flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-col gap-xs">
              <h2 class="font-title text-title-md text-on-surface">
                Questions ({{ questions.length }})
              </h2>
              <p class="font-body text-label-sm text-ink-muted">
                Modifie ou supprime les questions existantes.
              </p>
            </div>
            <router-link
              :to="`/dashboard/preview/${quiz.id}`"
              class="btn btn-mint btn-sm shrink-0"
            >
              <span class="material-symbols-outlined text-lg">share</span>
              Partager le quiz
            </router-link>
          </div>

          <div
            v-if="statusMessage"
            class="flex items-center gap-sm rounded-lg border-2 border-mint/40 bg-mint/10 px-md py-sm"
          >
            <span class="material-symbols-outlined filled text-lg text-mint">check_circle</span>
            <p class="font-body text-body-md text-mint">{{ statusMessage }}</p>
          </div>

          <EmptyState
            v-if="questions.length === 0"
            icon="quiz"
            title="Aucune question"
            text="Ajoute ta première question avec le formulaire ci-dessus."
          />

          <ol v-else class="flex flex-col gap-sm">
            <li
              v-for="(q, index) in questions"
              :key="q.id"
              class="flex items-start gap-sm rounded-lg border-2 px-md py-sm transition-colors duration-hover-fade"
              :class="
                editingId === q.id
                  ? 'border-accent/60 bg-accent/5'
                  : 'border-surface-border bg-ground'
              "
            >
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised font-display text-label-lg tabular-nums text-accent"
              >
                {{ index + 1 }}
              </span>
              <div class="flex min-w-0 flex-1 flex-col gap-xs">
                <span class="break-words font-body text-body-md text-on-ground">{{ q.text }}</span>
                <span class="flex flex-wrap items-center gap-xs">
                  <span class="pill shrink-0" :class="typePillClass(q.type)">
                    <span class="material-symbols-outlined text-sm">{{ typeIcon(q.type) }}</span>
                    {{ typeLabel(q.type) }}
                  </span>
                  <span
                    v-if="q.type !== 'poll' && q.correctIndex !== null && q.correctIndex !== undefined"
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
              <div class="flex shrink-0 items-center gap-xs">
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:border-accent hover:text-accent"
                  :aria-label="`Modifier la question ${index + 1}`"
                  :title="`Modifier la question ${index + 1}`"
                  @click="startEdit(q)"
                >
                  <span class="material-symbols-outlined text-lg">edit</span>
                </button>
                <button
                  type="button"
                  class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:border-danger hover:text-danger"
                  :aria-label="`Supprimer la question ${index + 1}`"
                  :title="`Supprimer la question ${index + 1}`"
                  @click="requestDelete(q)"
                >
                  <span class="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
            </li>
          </ol>
        </section>
      </template>

      <!-- Delete confirmation modal -->
      <AppModal
        :open="showDeleteModal"
        title="Supprimer la question ?"
        subtitle="Cette action est irréversible."
        size="sm"
        @close="cancelDeleteModal"
      >
        <div class="flex items-start gap-sm rounded-lg border border-surface-border bg-ground p-md">
          <span class="material-symbols-outlined shrink-0 text-2xl text-danger">delete_forever</span>
          <p class="break-words font-body text-body-md text-ink-muted">
            Supprimer la question « {{ questionToDelete?.text }} » ? Les participants ayant déjà
            répondu ne verront plus cette question dans le détail de leurs réponses.
          </p>
        </div>

        <template #footer>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="deleting"
            @click="cancelDeleteModal"
          >
            Annuler
          </button>
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :disabled="deleting"
            @click="confirmDelete"
          >
            <Loader2 v-if="deleting" class="h-4 w-4 animate-spin" />
            <span v-else class="material-symbols-outlined text-lg">delete</span>
            Supprimer
          </button>
        </template>
      </AppModal>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import AppModal from "@/components/ui/AppModal.vue";
import EmptyState from "@/components/ui/EmptyState.vue";
import { useQuizStore } from "@/stores/quiz";
import { createIdempotencyKey } from "@/utils/idempotency";

const route = useRoute();
const quizStore = useQuizStore();

const optionLetters = ["A", "B", "C", "D"];

const questionTypes = [
  { value: "mcq", label: "QCM", icon: "quiz" },
  { value: "true_false", label: "Vrai/Faux", icon: "toggle_on" },
  { value: "poll", label: "Sondage", icon: "how_to_vote" },
];

const loading = ref(true);
const quiz = ref(null);
const questions = ref([]);
const saving = ref(false);
const statusMessage = ref("");
const editingId = ref(null);
const questionKey = ref(createIdempotencyKey());

const showDeleteModal = ref(false);
const questionToDelete = ref(null);
const deleting = ref(false);

const form = ref(createEmptyForm("mcq"));

function createEmptyForm(type) {
  return {
    text: "",
    type,
    options: type === "true_false" ? ["Vrai", "Faux"] : ["", "", "", ""],
    correctIndex: type === "poll" ? null : 0,
  };
}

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

const editingPosition = computed(() =>
  questions.value.findIndex((q) => q.id === editingId.value)
);

const isFormValid = computed(() => {
  const q = form.value;
  if (!q.text.trim()) return false;
  if (q.type === "true_false") return q.correctIndex === 0 || q.correctIndex === 1;
  if (q.type === "poll") return q.options.every((o) => o.trim());
  return q.options.every((o) => o.trim()) && q.correctIndex !== null;
});

function setType(type) {
  if (form.value.type === type) return;
  form.value.type = type;
  if (type === "true_false") {
    form.value.options = ["Vrai", "Faux"];
    form.value.correctIndex = 0;
  } else {
    form.value.options = ["", "", "", ""];
    form.value.correctIndex = type === "poll" ? null : 0;
  }
}

function resetForm(keepType = true) {
  form.value = createEmptyForm(keepType ? form.value.type : "mcq");
}

function startEdit(q) {
  editingId.value = q.id;
  statusMessage.value = "";
  form.value = {
    text: q.text,
    type: q.type,
    options: q.type === "true_false" ? ["Vrai", "Faux"] : [...q.options],
    correctIndex: q.type === "poll" ? null : (q.correctIndex ?? 0),
  };
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelEdit() {
  editingId.value = null;
  resetForm();
}

function buildPayload() {
  const q = form.value;
  return {
    question_text: q.text.trim(),
    type: q.type,
    options: q.type === "true_false" ? ["Vrai", "Faux"] : q.options.map((o) => o.trim()),
    correct_option_index: q.type === "poll" ? null : q.correctIndex,
  };
}

async function handleSaveQuestion() {
  if (saving.value || !isFormValid.value) return;
  saving.value = true;
  statusMessage.value = "";
  try {
    const payload = buildPayload();

    if (editingId.value) {
      const updated = await quizStore.updateQuestion(editingId.value, payload);
      if (updated) {
        const index = questions.value.findIndex((q) => q.id === editingId.value);
        if (index !== -1) {
          questions.value[index] = {
            id: updated.id,
            text: updated.question_text,
            type: updated.type,
            options: [...updated.options],
            correctIndex: updated.correct_option_index,
          };
        }
        editingId.value = null;
        resetForm();
        statusMessage.value = "Question mise à jour.";
      }
      return;
    }

    const created = await quizStore.addQuestion(route.params.id, payload, questionKey.value);
    if (created) {
      questions.value.push({
        id: created.id,
        text: created.question_text,
        type: created.type,
        options: [...created.options],
        correctIndex: created.correct_option_index,
      });
      questionKey.value = createIdempotencyKey();
      resetForm();
      statusMessage.value = "Question ajoutée.";
    }
  } finally {
    saving.value = false;
  }
}

function requestDelete(q) {
  questionToDelete.value = q;
  showDeleteModal.value = true;
}

function cancelDeleteModal() {
  if (deleting.value) return;
  showDeleteModal.value = false;
  questionToDelete.value = null;
}

async function confirmDelete() {
  if (deleting.value || !questionToDelete.value) return;
  deleting.value = true;
  statusMessage.value = "";
  try {
    const deleted = await quizStore.deleteQuestion(questionToDelete.value.id);
    if (deleted) {
      const deletedId = questionToDelete.value.id;
      questions.value = questions.value.filter((q) => q.id !== deletedId);
      if (editingId.value === deletedId) {
        editingId.value = null;
        resetForm();
      }
      showDeleteModal.value = false;
      questionToDelete.value = null;
      statusMessage.value = "Question supprimée.";
    }
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  const data = await quizStore.fetchQuiz(route.params.id);
  if (data) {
    quiz.value = data;
    questions.value = (data.questions || []).map((q) => ({
      id: q.id,
      text: q.question_text,
      type: q.type,
      options: Array.isArray(q.options) ? [...q.options] : [],
      correctIndex: q.correct_option_index ?? null,
    }));
  }
  loading.value = false;
});
</script>
