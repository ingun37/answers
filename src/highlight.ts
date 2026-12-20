import hljs from "highlight.js/lib/core";
import haskell from "highlight.js/lib/languages/haskell";
import matlab from "highlight.js/lib/languages/matlab";
import "highlight.js/styles/github-dark.css";

hljs.registerLanguage("haskell", haskell);
hljs.registerLanguage("matlab", matlab);

export const highlightBlock = hljs.highlightElement;
