/// <reference types="vite/client" />

// Vuetify 3 ships no types for `vuetify/styles`, which TypeScript 6 requires for side-effect imports
// (`noUncheckedSideEffectImports`). Vuetify 4 does: remove this with #7.
declare module 'vuetify/styles'
