<template>
  <article class="flex flex-col gap-md rounded-xl border-2 border-primary/50 bg-surface p-lg">
    <div class="flex items-center justify-between gap-sm">
      <span class="font-title text-title-md text-on-surface">
        {{ initial ? "Modifier la question" : "Nouvelle question" }}
      </span>
      <button type="button" class="btn btn-ghost btn-sm shrink-0" @click="$emit('cancel')">
        <span class="material-symbols-outlined text-lg">close</span>
        Annuler
      </button>
    </div>

    <form class="flex flex-col gap-md" @submit.prevent="handleSubmit">
      <div class="flex flex-col gap-xs">
        <span class="field-label">Type de question</span>
        <div class="flex flex-col gap-sm sm:flex-row">
          <button
            v-for="type in typeOptions"
            :key="type.value"
            type="button"
            class="btn flex-1"
            :class="draft.type === type.value ? 'btn-primary' : 'btn-secondary'"
            @click="setType(type.value)"
          >
            <span class="material-symbols-outlined text-lg">{{ type.icon }}</span>
            {{ type.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-xs">
        <label for="editor-question-text" class="field-label">Question</label>
        <input
          id="editor-question-text"
          v-model="draft.question_text"
          type="text"
          class="input"
          placeholder="Pose ta question..."
        />
      </div>

      <div class="flex flex-col gap-sm">
        <div class="flex flex-col gap-xs">
          <span class="field-label">Options de réponse</span>
          <p class="font-body text-label-sm text-ink-muted">
            <template v-if="draft.type === 'poll'">
              Aucune bonne réponse : les votes de chacun seront comptés.
            </template>
            <template v-else-if="draft.type === 'true_false'">
              Choisis si la bonne réponse est Vrai ou Faux.
            </template>
            <template v-else>
              Sélectionne la bonne réponse avec le bouton radio à droite.
            </template>
          </p>
        </div>

        <div
          v-for="(option, index) in draft.options"
          :key="index"
          class="flex items-center gap-sm rounded-lg border-2 p-sm transition-colors duration-hover-fade"
          :class="
            draft.type !== 'poll' && draft.correct_option_index === index
              ? 'border-mint/60 bg-mint/5'
              : 'border-surface-border bg-ground'
          "
        >
          <span
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-display text-body-md"
            :class="
              draft.type !== 'poll' && draft.correct_option_index === index
                ? 'border-mint-lip bg-mint text-on-mint'
                : 'border-surface-border bg-surface-raised text-ink-muted'
            "
          >
            {{ optionLetters[index] }}
          </span>

          <input
            v-if="draft.type !== 'true_false'"
            v-model="draft.options[index]"
            type="text"
            class="min-w-0 flex-1 bg-transparent px-xs py-sm font-body text-body-md text-on-ground placeholder:text-ink-muted focus:outline-none"
            :placeholder="`Option ${optionLetters[index]}`"
            :aria-label="`Option ${optionLetters[index]}`"
          />
          <span v-else class="min-w-0 flex-1 px-xs py-sm font-body text-body-md text-on-ground">
            {{ option }}
          </span>

          <input
            v-if="draft.type !== 'poll'"
            v-model="draft.correct_option_index"
            type="radio"
            :value="index"
            class="h-5 w-5 shrink-0 cursor-pointer"
            :aria-label="`Option ${optionLetters[index]} correcte`"
          />

          <button
            v-if="draft.type === 'poll' && draft.options.length > 2"
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-surface-border bg-surface-raised text-ink-muted transition-colors duration-hover-fade hover:text-danger"
            aria-label="Retirer cette option"
            title="Retirer cette option"
            @click="removeOption(index)"
          >
            <span class="material-symbols-outlined text-lg">delete</span>
          </button>
        </div>

        <button
          v-if="draft.type === 'poll' && draft.options.length < 4"
          type="button"
          class="btn btn-secondary btn-sm self-start"
          @click="addOption"
        >
          <span class="material-symbols-outlined text-lg">add</span>
          Ajouter une option
        </button>
      </div>

      <div
        v-if="error"
        class="flex items-start gap-sm rounded-lg border-2 border-danger/40 bg-danger/10 px-md py-sm"
      >
        <span class="material-symbols-outlined text-lg text-danger">error</span>
        <p class="font-body text-body-md text-danger">{{ error }}</p>
      </div>

      <button type="submit" class="btn btn-primary w-full">
        <span class="material-symbols-outlined text-lg">save</span>
        {{ submitLabel }}
      </button>
    </form>
  </article>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  initial: { type: Object, default: null },
  submitLabel: { type: String, default: "Enregistrer" },
});

const emit = defineEmits(["save", "cancel"]);

const optionLetters = ["A", "B", "C", "D"];
const typeOptions = [
  { value: "mcq", label: "QCM", icon: "quiz" },
  { value: "true_false", label: "Vrai/Faux", icon: "rule" },
  { value: "poll", label: "Sondage", icon: "poll" },
];

function buildDraft(question) {
  if (!question) {
    return {
      type: "mcq",
      question_text: "",
      options: ["", "", "", ""],
      correct_option_index: 0,
    };
  }

  const type = question.type || "mcq";
  let options = Array.isArray(question.options) ? [...question.options] : [];

  if (type === "true_false") {
    options = ["Vrai", "Faux"];
  } else if (type === "mcq") {
    while (options.length < 4) options.push("");
    options = options.slice(0, 4);
  } else {
    while (options.length < 2) options.push("");
    options = options.slice(0, 4);
  }

  let correct = question.correct_option_index;
  if (type === "poll") correct = null;
  else if (correct === null || correct === undefined) correct = 0;

  return {
    type,
    question_text: question.question_text || "",
    options,
    correct_option_index: correct,
  };
}

const draft = ref(buildDraft(props.initial));
const error = ref("");

function setType(type) {
  if (draft.value.type === type) return;

  const previousType = draft.value.type;
  const current = draft.value.options;

  if (type === "true_false") {
    draft.value = { ...draft.value, type, options: ["Vrai", "Faux"], correct_option_index: 0 };
  } else if (type === "poll") {
    const options = previousType === "true_false" ? [] : current.slice(0, 4);
    while (options.length < 2) options.push("");
    draft.value = { ...draft.value, type, options, correct_option_index: null };
  } else {
    const options = previousType === "true_false" ? [] : current.slice(0, 4);
    while (options.length < 4) options.push("");
    draft.value = { ...draft.value, type, options, correct_option_index: 0 };
  }

  error.value = "";
}

function addOption() {
  if (draft.value.options.length < 4) draft.value.options.push("");
}

function removeOption(index) {
  if (draft.value.options.length > 2) draft.value.options.splice(index, 1);
}

function handleSubmit() {
  const list = [];
  const type = draft.value.type;
  const text = draft.value.question_text.trim();
  let options = draft.value.options.map((option) => option.trim());

  if (type === "true_false") options = ["Vrai", "Faux"];

  if (text.length < 5 || text.length > 500) {
    list.push("La question doit contenir entre 5 et 500 caractères.");
  }

  if (type === "mcq" && options.length !== 4) {
    list.push("Un QCM doit avoir exactement 4 options.");
  }

  if (type === "poll" && (options.length < 2 || options.length > 4)) {
    list.push("Un sondage doit avoir entre 2 et 4 options.");
  }

  if (options.some((option) => !option)) {
    list.push("Toutes les options doivent être remplies.");
  }

  if (options.some((option) => option.length > 200)) {
    list.push("Une option dépasse 200 caractères.");
  }

  if (!options.some((option) => !option)) {
    const normalized = options.map((option) => option.toLowerCase());
    if (new Set(normalized).size !== normalized.length) {
      list.push("Les options doivent être différentes.");
    }
  }

  if (type === "mcq") {
    const correct = draft.value.correct_option_index;
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) {
      list.push("Choisis la bonne réponse.");
    }
  }

  if (type === "true_false") {
    const correct = draft.value.correct_option_index;
    if (correct !== 0 && correct !== 1) {
      list.push("Choisis si la bonne réponse est Vrai ou Faux.");
    }
  }

  if (list.length > 0) {
    error.value = list[0];
    return;
  }

  emit("save", {
    question_text: text,
    type,
    options,
    correct_option_index: type === "poll" ? null : draft.value.correct_option_index,
  });
}
</script>
