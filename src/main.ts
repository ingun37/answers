/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Plugins
import router from "@/router";
import { registerPlugins } from "@/plugins";

// Components
import App from "./App.vue";

// Composables
import { createApp } from "vue";

// Styles
import "unfonts.css";
import "katex/dist/katex.css";
const app = createApp(App);

registerPlugins(app);

// Resolve deep links before the first page fetch.
router.isReady().then(() => app.mount("#app"));
