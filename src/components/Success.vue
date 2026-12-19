<script setup lang="ts">
import { computed, ref } from "vue";
import Recursive from "./Recursive.vue";
import type { Page, PageContent } from "@/types.ts";
import Attribute from "@/components/Attribute.vue";

const props = defineProps<{
  page: Page;
}>();

// Track expanded panels. Using `multiple` so it can be an array of values.
const panels = ref<string[]>([]);

function isExpanded(val: string) {
  return Array.isArray(panels.value)
    ? panels.value.includes(val)
    : panels.value === (val as unknown);
}

// Prepare attributes:
// - normalAttrs: shown inline with small fonts
// - mdAttrs: collected for later, keys ending with ".md"
const entries = computed(() =>
  Object.entries(props.page._pageContent._attributes),
);
type AttrItem = { key: string; content: string };

function removeExt(s: string) {
  return s.replace(/\.[^/.]+$/, "");
}
const normalAttrs = computed<AttrItem[]>(() =>
  entries.value
    .filter(([k]) => !k.endsWith(".md"))
    .map(([key, v]) => ({
      key: removeExt(key),
      content: v._attributeFile._content,
    }))
    .concat([
      {
        key: "number of answers",
        content: props.page._pageContent._answers.toString(),
      },
    ]),
);
const emit = defineEmits<{
  (e: "expand-child", child: PageContent): void;
}>();

type SubHtmlAttr = { key: string; time: string };
const subHtmlAttrs = computed<SubHtmlAttr[]>(() =>
  entries.value
    .filter(([k]) => k.endsWith(".md"))
    .map(([key, v]) => ({ key, time: v._time }))
    .sort((a, b) => {
      if (a.key === "q.md") return -1;
      else if (b.key === "a.md") return 1;
      else return a.key.localeCompare(b.key);
    }),
);
function findCommonPrefixLength(a: string, b: string): number {
  const minLength = Math.min(a.length, b.length);
  for (let i = 0; i < minLength; i++) {
    if (a[i] !== b[i]) return i;
  }
  return minLength;
}

function removeCommonPrefix(a: string, b: string): [string, string] {
  const prefixLength = findCommonPrefixLength(a, b);
  return [a.slice(prefixLength), b.slice(prefixLength)];
}

function compareTitles(aT: string, bT: string) {
  const [a, b] = removeCommonPrefix(aT, bT);
  const aM = /^(\d+)(.*)/.exec(a);
  const bM = /^(\d+)(.*)/.exec(b);
  if (aM && bM) {
    const aN = aM[1];
    const bN = bM[1];
    if (aN === bN) return compareTitles(aM[2], bM[2]);
    else return Number.parseInt(aN) - Number.parseInt(bN);
  }
  return aT.localeCompare(bT);
}
function comparePages(a: PageContent, b: PageContent) {
  return compareTitles(a._pageTitle, b._pageTitle);
}
const children = computed(() =>
  [...props.page._childPageContents].sort(comparePages).filter(x => 0 < x._answers),
);
</script>

<template>
  <div>
    <div class="text-caption" style="margin-bottom: 12px">
      <v-chip-group column>
        <v-chip
          v-for="item in normalAttrs"
          :key="item.key"
          density="compact"
          variant="text"
          class="text-caption"
        >
          <strong>{{ item.key }}:</strong>&nbsp;{{ item.content }}
        </v-chip>
      </v-chip-group>
    </div>

    <!-- Render SubHtml blocks for *.md attributes (now mapped to .html files) -->
    <div v-if="subHtmlAttrs.length" style="margin-bottom: 16px">
      <Attribute
        v-for="attr in subHtmlAttrs"
        :key="attr.key"
        :attr-key="attr.key"
        :src="`resources/${page._pageContent._hash}/${attr.key}.html`"
        :time="attr.time"
      />
    </div>

    <v-expansion-panels v-model="panels" multiple>
      <v-expansion-panel
        v-for="child in children"
        :key="child._hash"
        :value="child._hash"
      >
        <v-expansion-panel-title>
          <span class="panel-title">
            <strong>{{ child._pageTitle }}</strong></span
          >
          <template #actions>
            <v-btn
              icon="mdi-arrow-expand"
              variant="text"
              density="comfortable"
              @click.stop="emit('expand-child', child)"
              aria-label="Expand"
            />
          </template>
        </v-expansion-panel-title>

        <v-expansion-panel-text>
          <Recursive
            v-if="isExpanded(child._hash)"
            :sha1="child._hash"
            @expand-child="(e) => emit('expand-child', e)"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<style scoped>
.panel-title {
  font-size: 1.05rem; /* slightly bigger */
}
</style>
