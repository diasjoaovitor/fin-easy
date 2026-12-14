<script setup lang="ts">
import type { TNotification } from '@/types/component-props'

defineProps<Omit<TNotification, 'isOpen'>>()

const isOpen = defineModel<boolean>('isOpen', { required: true })
</script>

<template>
  <div class="position-fixed top-0 right-0" style="z-index: 10000">
    <v-alert
      v-model="isOpen"
      :type="type"
      :title="title"
      :text="text"
      density="compact"
      min-width="260"
      closable
    />
  </div>
</template>
