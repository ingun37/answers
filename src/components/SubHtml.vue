<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

import renderMathInElement from "katex/contrib/auto-render";

const props = defineProps<{
  html: string;
}>();
const rootEl = ref<HTMLElement | null>(null);

async function renderContent() {
  const root = rootEl.value;
  if (!root) return;

  renderMathInElement(root, {
    // customised options
    // • auto-render specific keys, e.g.:
    delimiters: [
      { left: "$`", right: "`$", display: false },
      { left: "\\\\(", right: ")\\\\", display: true },
    ],
    // • rendering keys, e.g.:
    throwOnError: true,
  });

  const blocks = root.querySelectorAll<HTMLElement>(
    "pre > code.language-haskell, pre > code.language-matlab",
  );
  if (blocks.length) {
    const { highlightBlock } = await import("@/highlight");
    blocks.forEach(highlightBlock);
  }
}

onMounted(renderContent);
watch(() => props.html, renderContent, { flush: "post" });
</script>

<template>
  <div
    ref="rootEl"
    class="subhtml-content"
    v-html="html"
    style="
      width: 100%;
      border: 1px solid rgba(0, 0, 0, 0.12);
      border-radius: 6px;
      padding: 12px;
      overflow-x: auto;
    "
  />
</template>

<style scoped>
.subhtml-content :deep(pre) {
  margin-block: 0.75rem;
  border-radius: 6px;
  overflow-x: auto;
  font:
    0.875rem/1.6 ui-monospace,
    "SFMono-Regular",
    Consolas,
    monospace;
  tab-size: 4;
}
.subhtml-content :deep(pre > code) {
  display: block;
  padding: 0.875rem 1rem;
  background: #0d1117;
  color: #c9d1d9;
  font: inherit;
}
.subhtml-content :deep(pre > code.language-matlabTextOutput) {
  padding-block: 0.5rem;
  border-inline-start: 3px solid rgba(var(--v-theme-on-surface), 0.3);
  background: rgba(var(--v-theme-on-surface), 0.06);
  color: inherit;
}

.subhtml-content :deep(table) {
  border-collapse: collapse;
}
.subhtml-content :deep(td),
.subhtml-content :deep(th) {
  border: 1px solid rgba(0, 0, 0, 0.12);
  padding: 4px 8px;
}
</style>
