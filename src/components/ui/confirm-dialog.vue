<script setup lang="ts">
defineProps<{
  title: string
  text?: string
}>()

const isOpen = defineModel<boolean>('isOpen', { required: true })

const emit = defineEmits<{ confirm: [] }>()
</script>

<template>
  <v-dialog v-model="isOpen" max-width="400" persistent>
    <v-card
      prepend-icon="mdi-alert-circle-outline"
      :title="title"
      :text="text"
      class="pa-4"
    >
      <v-card-actions>
        <v-btn color="error" @click="isOpen = false">Não</v-btn>
        <v-btn color="success" @click="emit('confirm')">Sim</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
