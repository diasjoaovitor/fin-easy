<script
  setup
  lang="ts"
  generic="TSchema extends z.ZodType<GenericObject, GenericObject>"
>
import { type GenericObject, useField, useForm } from 'vee-validate'
import type { z } from 'zod'

import type { TAuthFormField } from '@/types/component-props'
import { toTypedSchema } from '@/utils/typed-schema'

const props = defineProps<{
  title: string
  fields: readonly TAuthFormField<Extract<keyof z.input<TSchema>, string>>[]
  schema: TSchema
}>()

const emit = defineEmits<{ submit: [values: z.output<TSchema>] }>()

const { handleSubmit } = useForm<z.input<TSchema>, z.output<TSchema>>({
  validationSchema: toTypedSchema(props.schema)
})

const veeFields: Record<string, ReturnType<typeof useField>> = {}
for (const field of props.fields) {
  veeFields[field.name] = useField(field.name)
}

const onSubmit = handleSubmit((values) => {
  emit('submit', values)
})
</script>

<template>
  <div class="d-flex flex-column justify-center align-center flex-1-1">
    <v-card width="100%" max-width="400">
      <v-card-title tag="h1" class="mb-4 mt-2">
        <v-icon class="mr-2">mdi-account-circle</v-icon>
        {{ title }}
      </v-card-title>
      <v-card-text>
        <v-form novalidate @submit.prevent="onSubmit">
          <v-text-field
            v-for="field in fields"
            :key="field.name"
            v-model.trim="veeFields[field.name].value.value"
            :error-messages="veeFields[field.name].errorMessage.value"
            :label="field.label"
            :type="field.type"
            variant="outlined"
          />
          <v-btn color="primary" type="submit" class="mb-4 w-100">
            {{ title }}
          </v-btn>
        </v-form>
        <slot />
      </v-card-text>
    </v-card>
  </div>
</template>
