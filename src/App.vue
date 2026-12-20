<template>
  <v-app>
    <v-app-bar color="primary" density="comfortable" flat>
      <v-btn
        icon="mdi-arrow-left"
        variant="text"
        @click="goBack"
        aria-label="Go back"
      />
      <v-toolbar-title>{{ title }}</v-toolbar-title>
      <v-spacer />
      <v-btn variant="text" @click="aboutOpen = true" aria-label="About">
        About
      </v-btn>
    </v-app-bar>

    <v-main>
      <Root
        class="ml-1 mr-1"
        :sha1="sha1"
        @expand-child="(child) => updateSha(child._hash)"
        @loaded="loaded"
      ></Root>
    </v-main>
    <v-dialog v-model="aboutOpen" max-width="640">
      <About @close="aboutOpen = false" />
    </v-dialog>
  </v-app>
</template>

<script lang="ts" setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { decodePage, type Page } from "@/types.ts";
import About from "@/components/About.vue";

const title = ref("");
function loaded(page: Page) {
  title.value = page._pageContent._pageTitle;
}
function updateSha(sha: string) {
  const query = { ...route.query };
  delete query.sha1;
  return router.replace({
    path: sha === DEFAULT_SHA1 ? "/" : `/item/${sha}/`,
    query,
  });
}
async function goBack() {
  if (sha1.value === DEFAULT_SHA1) return;
  const base = import.meta.env.BASE_URL;
  fetch(`${base}pages/${sha1.value || DEFAULT_SHA1}.json`)
    .then((x) => x.json())
    .then(decodePage)
    .then((page) => updateSha(page._parentHash))
    .catch(() => updateSha(DEFAULT_SHA1));
}

const DEFAULT_SHA1 = "2aed5404c83f7a46aa249e0a6328af756b19d513";

const route = useRoute();
const router = useRouter();

const sha1 = computed(() => {
  const id = "sha1" in route.params ? route.params.sha1 : route.query.sha1;
  const value = (Array.isArray(id) ? id[0] : id)?.trim();
  return value && /^[a-f0-9]{40}$/i.test(value) ? value.toLowerCase() : DEFAULT_SHA1;
});
const aboutOpen = ref(false);
</script>
