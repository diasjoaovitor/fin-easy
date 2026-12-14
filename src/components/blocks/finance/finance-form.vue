<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, watch } from 'vue'

import { expenseCategories, incomeCategories } from '@/constants/categories'
import type { TDefaultFinance } from '@/constants/finance'
import { recurringOptions } from '@/constants/recurring-options'
import {
  financeFormSchema,
  type TFinanceFormData
} from '@/models/finance/schema'
import type {
  TFinance,
  TFinanceInput,
  TFinanceType,
  TFrequencyType
} from '@/models/finance/types'
import type { TFormMode } from '@/types/component-props'
import { formatCurrencyMask, formatCurrencyToNumber } from '@/utils/formatters'
import { toTypedSchema } from '@/utils/typed-schema'

const { finance, mode } = defineProps<{
  finance: TFinance | TDefaultFinance
  mode: TFormMode
}>()

const isOpen = defineModel<boolean>('isOpen', { required: true })

const emit = defineEmits<{
  submit: [input: TFinanceInput]
  delete: []
}>()

const getInitialValues = (): TFinanceFormData => ({
  category: finance.category,
  date: finance.date,
  description: finance.description,
  type: finance.type,
  value: formatCurrencyMask(Math.round(finance.value * 100)),
  frequency: finance.frequency,
  numberOfRepeats: finance.numberOfRepeats
})

const { handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(financeFormSchema),
  initialValues: getInitialValues()
})

const typeField = useField<TFinanceType>('type')
const categoryField = useField<string>('category')
const descriptionField = useField<string>('description')
const valueField = useField<string>('value')
const dateField = useField<string>('date')
const frequencyField = useField<TFrequencyType>('frequency')
const numberOfRepeatsField = useField<number>('numberOfRepeats')

const isRecurring = computed(() => frequencyField.value.value !== null)

const categories = computed(() =>
  typeField.value.value === '-' ? expenseCategories : incomeCategories
)
const color = computed(() =>
  typeField.value.value === '+' ? 'primary' : 'error'
)

watch(isOpen, (newIsOpen) => {
  if (newIsOpen) resetForm({ values: getInitialValues() })
})

// Only on user input: a reset to an existing finance keeps its category and number of repeats
const handleTypeChange = () => {
  categoryField.value.value = 'Outros'
}

const handleFrequencyChange = () => {
  if (!isRecurring.value) {
    numberOfRepeatsField.value.value = 1
    return
  }

  if (numberOfRepeatsField.value.value === 1) {
    numberOfRepeatsField.value.value = 2
  }
}

const handleValueInput = (event: InputEvent) => {
  const input = event.target as HTMLInputElement
  const value = formatCurrencyToNumber(input.value)
  valueField.value.value = formatCurrencyMask(value)
}

const handleValueFocus = (event: FocusEvent) => {
  const input = event.target as HTMLInputElement
  setTimeout(() => {
    input.setSelectionRange(input.value.length, input.value.length)
  }, 0)
}

const onSubmit = handleSubmit((values) => {
  emit('submit', {
    ...values,
    value: formatCurrencyToNumber(values.value) / 100
  })
})
</script>

<template>
  <v-overlay
    v-model="isOpen"
    class="d-flex flex-column align-center justify-center"
  >
    <div class="h-screen d-flex flex-column align-center justify-center pa-2">
      <v-card class="pa-6 overflow-auto" width="100%" max-width="400">
        <v-card-title class="d-flex justify-space-between align-center pa-0">
          {{ mode === 'create' ? 'Novo lançamento' : 'Editar lançamento' }}
          <v-btn
            icon="mdi-arrow-left"
            aria-label="Fechar"
            @click="isOpen = false"
          />
        </v-card-title>
        <v-form novalidate @submit.prevent="onSubmit">
          <v-radio-group
            v-model="typeField.value.value"
            :error-messages="typeField.errorMessage.value"
            inline
            @update:model-value="handleTypeChange"
          >
            <v-radio label="Entrada" value="+" color="primary" />
            <v-radio label="Saída" value="-" color="error" />
          </v-radio-group>
          <v-radio-group v-model="categoryField.value.value">
            <fieldset class="pa-4 pt-2 rounded">
              <legend class="text-body-small text-medium-emphasis">
                Categoria
              </legend>
              <div
                style="
                  display: grid;
                  grid-template-columns: 1fr 1fr 1fr;
                  gap: 4px;
                "
              >
                <v-label
                  v-for="{ icon, label } in categories"
                  :key="label"
                  class="cursor-pointer border rounded pa-2 d-block text-center"
                  :class="{
                    [`border-${color}`]: label === categoryField.value.value
                  }"
                >
                  <v-radio :value="label" class="d-none" />
                  <v-icon
                    :color="label !== categoryField.value.value ? '' : color"
                  >
                    {{ icon }}
                  </v-icon>
                  <div
                    class="text-body-small"
                    :class="{
                      [`text-${color}`]: label === categoryField.value.value
                    }"
                  >
                    {{ label }}
                  </div>
                </v-label>
              </div>
            </fieldset>
          </v-radio-group>
          <v-text-field
            v-model.trim="descriptionField.value.value"
            :error-messages="descriptionField.errorMessage.value"
            label="Descrição"
            variant="outlined"
            :color="color"
          />
          <v-text-field
            v-model="valueField.value.value"
            :error-messages="valueField.errorMessage.value"
            label="Valor"
            variant="outlined"
            :color="color"
            prefix="R$"
            inputmode="numeric"
            @input="handleValueInput"
            @focus="handleValueFocus"
          />
          <v-date-input
            v-model="dateField.value.value"
            :error-messages="dateField.errorMessage.value"
            label="Data"
            variant="outlined"
            :color="color"
            prepend-icon=""
            prepend-inner-icon="$calendar"
            :disabled="finance.frequency !== null"
          />
          <v-expansion-panels class="mb-4">
            <v-expansion-panel
              :title="
                mode === 'create'
                  ? 'Adicionar recorrência'
                  : 'Editar recorrência'
              "
            >
              <v-expansion-panel-text>
                <div class="d-flex ga-2">
                  <v-select
                    v-model="frequencyField.value.value"
                    class="w-100"
                    :items="recurringOptions"
                    item-title="label"
                    item-value="value"
                    variant="outlined"
                    label="Frequência"
                    :color="color"
                    :error-messages="frequencyField.errorMessage.value"
                    :disabled="mode === 'update'"
                    @update:model-value="handleFrequencyChange"
                  />
                  <v-text-field
                    v-model="numberOfRepeatsField.value.value"
                    :error-messages="numberOfRepeatsField.errorMessage.value"
                    class="flex-1-1"
                    label="Repetir"
                    variant="outlined"
                    type="number"
                    :min="!isRecurring ? 1 : 2"
                    :disabled="!isRecurring || mode === 'update'"
                    :color="color"
                  />
                </div>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <v-btn
            v-if="mode === 'create'"
            type="submit"
            :color="color"
            class="w-100"
          >
            Salvar
          </v-btn>
          <div v-else class="d-flex ga-2">
            <v-btn type="submit" :color="color" class="w-75"> Salvar </v-btn>
            <v-btn
              type="button"
              color="warning"
              class="flex-1-1"
              @click="emit('delete')"
            >
              Excluir
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </div>
  </v-overlay>
</template>
