<script setup lang="ts">
defineProps<{ isLoading: boolean }>()
</script>

<template>
  <v-overlay
    :model-value="isLoading"
    class="align-center justify-center"
    persistent
  >
    <v-progress-circular
      indeterminate
      size="64"
      color="primary"
      aria-label="Carregando"
    />
  </v-overlay>
</template>
