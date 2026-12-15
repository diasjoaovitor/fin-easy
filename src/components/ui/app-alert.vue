<script setup lang="ts">
import { computed } from 'vue'

import type { TNotification } from '@/types/component-props'

const { type, title, text } = defineProps<Omit<TNotification, 'isOpen'>>()

const isOpen = defineModel<boolean>('isOpen', { required: true })

const message = computed(() => (text ? `${title}. ${text}` : title))
const isUrgent = computed(() => type === 'error' || type === 'warning')
</script>

<template>
  <!-- The notification store owns the duration, which depends on the type -->
  <v-snackbar v-model="isOpen" :color="type" location="top end" timeout="-1">
    <!-- The message goes in the prepend slot: with a title or text, VSnackbar creates its own live
    region along with the message, so screen readers may skip it. The regions below, always in
    the DOM, announce it instead -->
    <template #prepend>
      <div class="d-flex align-center ga-3" aria-hidden="true">
        <v-icon :icon="`$${type}`" />
        <div>
          <div class="font-weight-bold">{{ title }}</div>
          <div v-if="text">{{ text }}</div>
        </div>
      </div>
    </template>
    <template #actions>
      <v-btn icon="$close" aria-label="Fechar" @click="isOpen = false" />
    </template>
  </v-snackbar>
  <div role="alert" class="d-sr-only">
    {{ isOpen && isUrgent ? message : '' }}
  </div>
  <div role="status" class="d-sr-only">
    {{ isOpen && !isUrgent ? message : '' }}
  </div>
</template>
