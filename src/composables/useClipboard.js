import { ref } from "vue";

export function useClipboard(resetDelay = 2000) {
  const copied = ref(false);
  let timeoutId = null;

  async function copy(text) {
    if (!text) return false;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement("textarea");
        el.value = text;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }

      copied.value = true;
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        copied.value = false;
      }, resetDelay);
      return true;
    } catch {
      return false;
    }
  }

  return { copied, copy };
}
