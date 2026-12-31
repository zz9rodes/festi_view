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
            Assistant IA
          </span>
          <h1 class="font-display text-headline-lg text-on-ground">
            Importer un quiz avec IA
          </h1>
        </div>
      </section>

      <!-- Step 1: prompt -->
      <section class="card flex flex-col gap-lg">
        <div class="flex items-center gap-md">
          <div
            class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent"
          >
            <span class="material-symbols-outlined filled text-3xl">auto_awesome</span>
          </div>
          <div class="flex min-w-0 flex-col gap-xs">
            <h2 class="font-title text-title-md text-on-surface">
              1. Génère ton quiz avec une IA
            </h2>
            <p class="font-body text-label-sm text-ink-muted">
              Décris ton sujet, copie le prompt et colle-le dans ChatGPT, Gemini, Claude…
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-md sm:grid-cols-[1fr_180px]">
          <div class="flex flex-col gap-xs">
            <label for="import-theme" class="field-label">Thème du quiz</label>
            <input
              id="import-theme"
              v-model="theme"
              type="text"
              class="input"
              placeholder="Ex : Culture générale sur le Cameroun"
            />
          </div>
          <div class="flex flex-col gap-xs">
            <label for="import-count" class="field-label">Nombre de questions</label>
            <input
              id="import-count"
              v-model.number="questionCount"
              type="number"
              min="1"
              max="50"
              class="input"
            />
          </div>
        </div>

        <div class="flex flex-col gap-sm">
          <span class="field-label">Types de questions autorisés</span>
          <div class="flex flex-col gap-sm sm:flex-row">
            <button
              v-for="type in typeOptions"
              :key="type.value"
              type="button"
              class="btn flex-1"
              :class="selectedTypes.includes(type.value) ? 'btn-primary' : 'btn-secondary'"
              :aria-pressed="selectedTypes.includes(type.value)"
              @click="toggleType(type.value)"
            >
              <span class="material-symbols-outlined text-lg">{{ type.icon }}</span>
              {{ type.label }}
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-xs">
          <label for="import-prompt" class="field-label">Prompt à copier</label>
          <textarea
            id="import-prompt"
            :value="prompt"
            readonly
            rows="22"
            class="w-full resize-y rounded-lg border-2 border-surface-border bg-ground p-md font-mono text-label-sm text-on-ground focus:outline-none"
            @focus="$event.target.select()"
          ></textarea>
        </div>

        <button type="button" class="btn btn-primary w-full sm:w-auto" @click="copy(prompt)">
          <span class="material-symbols-outlined text-lg">
            {{ copied ? "check_circle" : "content_copy" }}
          </span>
          {{ copied ? "Prompt copié !" : "Copier le prompt" }}
        </button>
      </section>

      <!-- Step 2: paste JSON -->
      <section class="card flex flex-col gap-lg">
        <div class="flex items-center gap-md">
          <div
            class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-sky/40 bg-sky/15 text-sky"
          >
            <span class="material-symbols-outlined filled text-3xl">data_object</span>
          </div>
          <div class="flex min-w-0 flex-col gap-xs">
            <h2 class="font-title text-title-md text-on-surface">
              2. Colle la réponse JSON de l'IA
            </h2>
            <p class="font-body text-label-sm text-ink-muted">
              Le JSON est vérifié avant l'import. Tu pourras encore modifier les questions après.
            </p>
          </div>
        </div>

        <textarea
          v-model="rawInput"
          rows="12"
          spellcheck="false"
          class="w-full resize-y rounded-lg border-2 border-surface-border bg-ground p-md font-mono text-label-sm text-on-ground placeholder:text-ink-muted focus:border-primary focus:outline-none"
          placeholder='Colle ici le JSON généré, par exemple : { "format": "quiwiz-quiz-v1", ... }'
          aria-label="Réponse JSON de l'IA"
        ></textarea>

        <div class="flex flex-col gap-sm sm:flex-row">
          <button
            type="button"
            class="btn btn-primary flex-1"
            :disabled="!rawInput.trim()"
            @click="handleAnalyze"
          >
            <span class="material-symbols-outlined text-lg">preview</span>
            Analyser et prévisualiser
          </button>
          <button
            type="button"
            class="btn btn-ghost sm:w-auto"
            :disabled="!rawInput && !preview"
            @click="resetAll"
          >
            <span class="material-symbols-outlined text-lg">delete</span>
            Tout vider
          </button>
        </div>

        <div
          v-if="errors.length"
          class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
        >
          <span class="material-symbols-outlined text-lg text-danger">error</span>
          <div class="flex min-w-0 flex-col gap-xs">
            <p class="font-body text-body-md text-danger">
              Le JSON n'est pas conforme au format Quiwiz :
            </p>
            <ul class="list-inside list-disc font-body text-label-sm text-danger">
              <li v-for="(message, index) in errors" :key="index">{{ message }}</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Preview -->
      <section v-if="preview" ref="previewSection" class="flex flex-col gap-lg">
        <div class="card flex flex-col gap-md">
          <div class="flex flex-wrap items-center gap-sm">
            <span class="pill pill-mint">
              <span class="material-symbols-outlined text-base">visibility</span>
              Aperçu avant import
            </span>
            <span class="pill pill-neutral tabular-nums">
              {{ preview.questions.length }} question{{ preview.questions.length > 1 ? "s" : "" }}
            </span>
            <span v-if="preview.time_limit_seconds" class="pill pill-sky tabular-nums">
              {{ preview.time_limit_seconds }} s / question
            </span>
            <span v-else class="pill pill-neutral">Sans limite de temps</span>
          </div>

          <div class="flex flex-col gap-xs">
            <label for="import-title" class="field-label">Titre du quiz</label>
            <input
              id="import-title"
              v-model="preview.title"
              type="text"
              maxlength="255"
              class="input"
            />
            <p
              v-if="preview.title.trim().length < 3"
              class="font-body text-label-sm text-danger"
            >
              Le titre doit contenir au moins 3 caractères.
            </p>
          </div>
        </div>

        <div class="flex flex-col gap-md">
          <template v-for="(question, index) in preview.questions" :key="index">
            <QuizQuestionEditor
              v-if="editingIndex === index"
              :initial="question"
              submit-label="Enregistrer les modifications"
              @save="saveEditedQuestion"
              @cancel="cancelEditor"
            />
            <article
              v-else
              class="flex flex-col gap-md rounded-xl border-2 border-surface-border bg-surface p-lg"
            >
              <div class="flex items-start justify-between gap-sm">
                <div class="flex min-w-0 items-start gap-sm">
                  <span class="pill pill-neutral shrink-0 tabular-nums">{{ index + 1 }}</span>
                  <div class="flex min-w-0 flex-col gap-sm">
                    <span class="pill self-start" :class="typePillClass(question.type)">
                      <span class="material-symbols-outlined text-sm">{{ typeIcon(question.type) }}</span>
                      {{ typeLabel(question.type) }}
                    </span>
                    <p class="break-words font-body text-body-md text-on-ground">
                      {{ question.question_text }}
                    </p>
                  </div>
                </div>
                <div class="flex shrink-0 items-center gap-xs">
                  <button
                    type="button"
                    class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Modifier cette question"
                    title="Modifier cette question"
                    :disabled="editorOpen"
                    @click="startEdit(index)"
                  >
                    <span class="material-symbols-outlined text-lg">edit</span>
                  </button>
                  <button
                    type="button"
                    class="flex h-9 w-9 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Retirer cette question"
                    title="Retirer cette question"
                    :disabled="editorOpen"
                    @click="removeQuestion(index)"
                  >
                    <span class="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              </div>

              <div class="flex flex-col gap-xs">
                <div
                  v-for="(option, optionIndex) in question.options"
                  :key="optionIndex"
                  class="flex items-center gap-sm rounded-lg border-2 px-sm py-xs"
                  :class="
                    question.type !== 'poll' && question.correct_option_index === optionIndex
                      ? 'border-mint/60 bg-mint/5'
                      : 'border-surface-border bg-ground'
                  "
                >
                  <span class="font-display text-label-sm text-ink-muted">
                    {{ optionLetters[optionIndex] }}
                  </span>
                  <span class="min-w-0 flex-1 break-words font-body text-body-sm text-on-ground">
                    {{ option }}
                  </span>
                  <span
                    v-if="question.type !== 'poll' && question.correct_option_index === optionIndex"
                    class="material-symbols-outlined text-lg text-mint"
                    title="Bonne réponse"
                  >
                    check_circle
                  </span>
                </div>
              </div>
            </article>
          </template>
        </div>

        <button
          v-if="!addingQuestion"
          type="button"
          class="btn btn-secondary w-full"
          :disabled="editorOpen"
          @click="startAdd"
        >
          <span class="material-symbols-outlined text-lg">add_circle</span>
          Ajouter une question
        </button>

        <QuizQuestionEditor
          v-else
          :initial="null"
          submit-label="Ajouter la question"
          @save="saveNewQuestion"
          @cancel="cancelEditor"
        />

        <div
          v-if="importError"
          class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
        >
          <span class="material-symbols-outlined text-lg text-danger">error</span>
          <p class="font-body text-body-md text-danger">{{ importError }}</p>
        </div>

        <button
          type="button"
          class="btn btn-accent w-full"
          :disabled="!canImport"
          @click="handleImport"
        >
          <Loader2 v-if="importing" class="h-4 w-4 animate-spin" />
          <span v-else class="material-symbols-outlined text-lg">download_done</span>
          Importer le quiz ({{ preview.questions.length }} question{{ preview.questions.length > 1 ? "s" : "" }})
        </button>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Loader2 } from "lucide-vue-next";
import AppHeader from "@/components/layout/AppHeader.vue";
import QuizQuestionEditor from "@/components/QuizQuestionEditor.vue";
import { useClipboard } from "@/composables/useClipboard";
import { useQuizStore } from "@/stores/quiz";

const router = useRouter();
const quizStore = useQuizStore();
const { copied, copy } = useClipboard();

const typeOptions = [
  { value: "mcq", label: "QCM", icon: "quiz", promptLabel: 'QCM (type "mcq")' },
  { value: "true_false", label: "Vrai/Faux", icon: "rule", promptLabel: 'Vrai/Faux (type "true_false")' },
  { value: "poll", label: "Sondage", icon: "poll", promptLabel: 'Sondage (type "poll")' },
];

const optionLetters = ["A", "B", "C", "D"];
const ALLOWED_ROOT_KEYS = ["format", "title", "time_limit_seconds", "questions"];

const theme = ref("");
const questionCount = ref(10);
const selectedTypes = ref(["mcq", "true_false", "poll"]);

const rawInput = ref("");
const errors = ref([]);
const preview = ref(null);
const previewSection = ref(null);
const importing = ref(false);
const importError = ref("");
const editingIndex = ref(null);
const addingQuestion = ref(false);
const editorOpen = computed(() => editingIndex.value !== null || addingQuestion.value);

const safeCount = computed(() => {
  const value = Number(questionCount.value);
  if (!Number.isFinite(value)) return 10;
  return Math.min(50, Math.max(1, Math.trunc(value)));
});

const allowedTypesLabel = computed(() =>
  selectedTypes.value
    .map((type) => typeOptions.find((option) => option.value === type)?.promptLabel)
    .join(", ")
);

const examples = computed(() => {
  const list = [];

  if (selectedTypes.value.includes("mcq")) {
    list.push(`    {
      "question_text": "Texte de la question (5 à 500 caractères)",
      "type": "mcq",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_option_index": 0
    }`);
  }

  if (selectedTypes.value.includes("true_false")) {
    list.push(`    {
      "question_text": "Affirmation à juger, Vrai ou Faux (5 à 500 caractères)",
      "type": "true_false",
      "options": ["Vrai", "Faux"],
      "correct_option_index": 1
    }`);
  }

  if (selectedTypes.value.includes("poll")) {
    list.push(`    {
      "question_text": "Question de sondage (5 à 500 caractères)",
      "type": "poll",
      "options": ["Choix 1", "Choix 2", "Choix 3"],
      "correct_option_index": null
    }`);
  }

  return list.join(",\n");
});

const repartition = computed(() => {
  const count = selectedTypes.value.length;
  if (count === 1) return "toutes les questions doivent être du seul type autorisé.";
  if (count === 3) {
    return "mélange les types autorisés (par exemple environ 60 % de QCM, 20 % de Vrai/Faux et 20 % de Sondage).";
  }
  return "répartis les questions entre les types autorisés.";
});

const prompt = computed(() => {
  const count = safeCount.value;
  const themeLabel = theme.value.trim() || "[TON THÈME ICI]";

  return `Tu es un générateur de quiz pour l'application Quiwiz.

Génère un quiz en français sur le thème suivant : ${themeLabel}
Nombre de questions : ${count}
Types de questions autorisés : ${allowedTypesLabel.value}

Réponds UNIQUEMENT avec le texte JSON brut, prêt à copier-coller dans un champ de texte : aucun texte avant ni après, aucune numérotation, aucun commentaire, aucun antislash d'échappement en fin de ligne et aucune entité HTML (comme &#x20; ou &nbsp;). Tu peux l'afficher dans un bloc de code pour faciliter la copie.

Format exact à respecter :
{
  "format": "quiwiz-quiz-v1",
  "title": "Titre du quiz (3 à 255 caractères)",
  "time_limit_seconds": null,
  "questions": [
${examples.value}
  ]
}

Règles strictes :
- "format" doit être exactement "quiwiz-quiz-v1".
- "title" : chaîne de 3 à 255 caractères.
- "time_limit_seconds" : null (sans limite de temps) ou entier entre 10 et 3600.
- "questions" : exactement ${count} question${count > 1 ? "s" : ""}.
- Chaque question contient exactement les clés : question_text, type, options, correct_option_index.
- "type" doit être uniquement l'un des types autorisés : ${allowedTypesLabel.value}.
- "mcq" : exactement 4 options différentes et "correct_option_index" entier entre 0 et 3 (index de la bonne réponse).
- "true_false" : options exactement ["Vrai", "Faux"] et "correct_option_index" vaut 0 pour Vrai ou 1 pour Faux.
- "poll" : 2 à 4 options différentes et "correct_option_index" vaut null.
- "question_text" : 5 à 500 caractères.
- "options" : chaînes non vides de 200 caractères maximum, sans préfixe "A.", "B.", etc., et sans doublons.
- N'ajoute aucune clé supplémentaire à la racine ni dans les questions.
- Le JSON doit être du texte brut valide, sans antislash en fin de ligne et sans entités HTML.

Répartition des types : ${repartition.value}`;
});

watch(rawInput, () => {
  preview.value = null;
  errors.value = [];
  importError.value = "";
  cancelEditor();
});

function toggleType(type) {
  if (selectedTypes.value.includes(type)) {
    if (selectedTypes.value.length === 1) return;
    selectedTypes.value = selectedTypes.value.filter((item) => item !== type);
  } else {
    selectedTypes.value = [...selectedTypes.value, type];
  }
}

function cleanAiText(raw) {
  return raw
    .replace(/^\uFEFF/, "")
    .replace(/[\u200B-\u200D\u2060]/g, "")
    .replace(/\\[ \t]*\r?\n/g, "\n")
    .replace(/&#x20;|&#32;|&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .trim();
}

function extractJson(raw) {
  let text = cleanAiText(raw);
  if (!text) throw new Error("Colle d'abord la réponse JSON de l'IA.");

  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();

  if (!text.startsWith("{")) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("Aucun objet JSON trouvé dans le texte collé.");
    }
    text = text.slice(start, end + 1);
  }

  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`JSON invalide : ${e.message}`);
  }
}

function validateQuiz(data) {
  const list = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { errors: ["Le JSON doit être un objet."], quiz: null };
  }

  for (const key of Object.keys(data)) {
    if (!ALLOWED_ROOT_KEYS.includes(key)) {
      list.push(`Clé non autorisée à la racine : « ${key} ».`);
    }
  }

  if (data.format !== "quiwiz-quiz-v1") {
    list.push('Le champ "format" doit valoir exactement "quiwiz-quiz-v1".');
  }

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (title.length < 3 || title.length > 255) {
    list.push("Le titre doit contenir entre 3 et 255 caractères.");
  }

  let timeLimit = null;
  if (data.time_limit_seconds !== null && data.time_limit_seconds !== undefined) {
    if (
      !Number.isInteger(data.time_limit_seconds) ||
      data.time_limit_seconds < 10 ||
      data.time_limit_seconds > 3600
    ) {
      list.push('"time_limit_seconds" doit être null ou un entier entre 10 et 3600.');
    } else {
      timeLimit = data.time_limit_seconds;
    }
  }

  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    list.push('"questions" doit être une liste contenant au moins 1 question.');
  } else if (data.questions.length > 50) {
    list.push(`Maximum 50 questions par import (${data.questions.length} reçues).`);
  }

  const questions = [];

  if (Array.isArray(data.questions)) {
    data.questions.forEach((raw, index) => {
      const label = `Question ${index + 1}`;

      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        list.push(`${label} : doit être un objet.`);
        return;
      }

      const text = typeof raw.question_text === "string" ? raw.question_text.trim() : "";
      if (text.length < 5 || text.length > 500) {
        list.push(`${label} : "question_text" doit contenir entre 5 et 500 caractères.`);
      }

      const type = raw.type;
      if (!["mcq", "true_false", "poll"].includes(type)) {
        list.push(`${label} : "type" doit être "mcq", "true_false" ou "poll".`);
        return;
      }

      if (!Array.isArray(raw.options)) {
        list.push(`${label} : "options" doit être une liste de 2 à 4 options.`);
        return;
      }

      const options = raw.options.map((option) => (typeof option === "string" ? option.trim() : ""));

      if (options.length < 2 || options.length > 4) {
        list.push(`${label} : "options" doit contenir entre 2 et 4 options.`);
      }
      if (options.some((option) => !option)) {
        list.push(`${label} : toutes les options doivent être des textes non vides.`);
      }
      if (options.some((option) => option.length > 200)) {
        list.push(`${label} : une option dépasse 200 caractères.`);
      }
      if (!options.some((option) => !option)) {
        const normalized = options.map((option) => option.toLowerCase());
        if (new Set(normalized).size !== normalized.length) {
          list.push(`${label} : les options doivent être différentes.`);
        }
      }

      let correct = raw.correct_option_index;
      if (correct === undefined) correct = null;

      if (type === "mcq") {
        if (options.length !== 4) {
          list.push(`${label} : un QCM doit avoir exactement 4 options.`);
        }
        if (!Number.isInteger(correct) || correct < 0 || correct > 3) {
          list.push(`${label} : "correct_option_index" doit être un entier entre 0 et 3.`);
        }
      } else if (type === "true_false") {
        const rawOptions = raw.options.map((option) => String(option).trim().toLowerCase());
        if (
          rawOptions.length !== 2 ||
          rawOptions[0] !== "vrai" ||
          rawOptions[1] !== "faux"
        ) {
          list.push(`${label} : un Vrai/Faux doit avoir exactement les options ["Vrai", "Faux"].`);
        }
        if (correct !== 0 && correct !== 1) {
          list.push(`${label} : "correct_option_index" doit valoir 0 (Vrai) ou 1 (Faux).`);
        }
      } else if (correct !== null) {
        list.push(`${label} : un sondage doit avoir "correct_option_index": null.`);
      }

      questions.push({
        question_text: text,
        type,
        options: type === "true_false" ? ["Vrai", "Faux"] : options,
        correct_option_index: type === "poll" ? null : correct,
      });
    });
  }

  if (list.length > 0) return { errors: list, quiz: null };

  return {
    errors: [],
    quiz: {
      format: "quiwiz-quiz-v1",
      title,
      time_limit_seconds: timeLimit,
      questions,
    },
  };
}

function handleAnalyze() {
  errors.value = [];
  importError.value = "";
  preview.value = null;
  cancelEditor();

  let data;
  try {
    data = extractJson(rawInput.value);
  } catch (e) {
    errors.value = [e.message];
    return;
  }

  const result = validateQuiz(data);
  if (result.errors.length > 0) {
    errors.value = result.errors;
    return;
  }

  preview.value = result.quiz;
  nextTick(() => {
    previewSection.value?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function removeQuestion(index) {
  if (!preview.value || editorOpen.value) return;
  preview.value.questions.splice(index, 1);
}

function startEdit(index) {
  if (editorOpen.value) return;
  addingQuestion.value = false;
  editingIndex.value = index;
  importError.value = "";
}

function startAdd() {
  if (editorOpen.value) return;
  editingIndex.value = null;
  addingQuestion.value = true;
  importError.value = "";
}

function cancelEditor() {
  editingIndex.value = null;
  addingQuestion.value = false;
}

function saveEditedQuestion(question) {
  if (!preview.value || editingIndex.value === null) return;
  preview.value.questions.splice(editingIndex.value, 1, question);
  cancelEditor();
}

function saveNewQuestion(question) {
  if (!preview.value) return;
  preview.value.questions.push(question);
  cancelEditor();
}

function resetAll() {
  rawInput.value = "";
  errors.value = [];
  preview.value = null;
  importError.value = "";
  cancelEditor();
}

const canImport = computed(
  () =>
    !!preview.value &&
    preview.value.questions.length > 0 &&
    preview.value.title.trim().length >= 3 &&
    !importing.value &&
    !editorOpen.value
);

async function handleImport() {
  if (!canImport.value) return;

  importing.value = true;
  importError.value = "";

  const payload = {
    format: "quiwiz-quiz-v1",
    title: preview.value.title.trim(),
    time_limit_seconds: preview.value.time_limit_seconds,
    questions: preview.value.questions.map((question) => ({
      question_text: question.question_text,
      type: question.type,
      options: question.options,
      correct_option_index: question.correct_option_index,
    })),
  };

  const quiz = await quizStore.importQuiz(payload);
  importing.value = false;

  if (quiz?.id) {
    router.push(`/dashboard/preview/${quiz.id}`);
  } else {
    importError.value = quizStore.error || "Impossible d'importer le quiz.";
  }
}

function typeLabel(type) {
  if (type === "poll") return "Sondage";
  if (type === "true_false") return "Vrai/Faux";
  return "QCM";
}

function typeIcon(type) {
  if (type === "poll") return "poll";
  if (type === "true_false") return "rule";
  return "quiz";
}

function typePillClass(type) {
  if (type === "poll") return "pill-sky";
  if (type === "true_false") return "pill-accent";
  return "pill-neutral";
}
</script>
