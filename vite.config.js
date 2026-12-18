export default {
  base: "./",
  esbuild: { jsx: "automatic" },
  // Keep even small font subsets on the same origin under the strict CSP.
  build: { assetsInlineLimit: 0 },
};
