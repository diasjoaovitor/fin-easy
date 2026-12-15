<script setup lang="ts">
import { useField, useForm } from 'vee-validate'
import { computed, useId, watch } from 'vue'

import { expenseCategories, incomeCategories } from '@/constants/categories'
import { financeTypes, type TDefaultFinance } from '@/constants/finance'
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

const titleId = useId()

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
const color = computed(() => financeTypes[typeField.value.value].color)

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

// Radio group keyboard pattern (https://www.w3.org/WAI/ARIA/apg/patterns/radio/): VSlideGroup
// already moves the focus with ← → Home End, but not with ↑ ↓
const handleCategoryKeydown = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement
  if (target.getAttribute('role') !== 'radio') return
  const siblings = [...target.parentElement!.children] as HTMLElement[]
  const index = siblings.indexOf(target)
  const offset = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (offset === undefined) return
  event.preventDefault()
  siblings[(index + offset + siblings.length) % siblings.length].focus()
}

const handleCategoryFocus = (label: string) => {
  categoryField.value.value = label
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
  <v-dialog
    v-model="isOpen"
    max-width="400"
    scrollable
    :aria-labelledby="titleId"
  >
    <v-card class="pa-6">
      <div class="d-flex justify-space-between align-center">
        <v-card-title :id="titleId" tag="h2" class="pa-0">
          {{ mode === 'create' ? 'Novo lançamento' : 'Editar lançamento' }}
        </v-card-title>
        <v-btn
          icon="mdi-close"
          variant="text"
          aria-label="Fechar"
          @click="isOpen = false"
        />
      </div>
      <v-card-text class="pa-0">
        <v-form novalidate @submit.prevent="onSubmit">
          <v-radio-group
            v-model="typeField.value.value"
            :error-messages="typeField.errorMessage.value"
            inline
            @update:model-value="handleTypeChange"
          >
            <v-radio
              :label="financeTypes['+'].label"
              value="+"
              :color="financeTypes['+'].color"
            />
            <v-radio
              :label="financeTypes['-'].label"
              value="-"
              :color="financeTypes['-'].color"
            />
          </v-radio-group>
          <fieldset
            role="radiogroup"
            class="border rounded pa-4 pt-2 mb-4"
            @keydown="handleCategoryKeydown"
          >
            <legend class="text-body-small text-medium-emphasis px-1">
              Categoria
            </legend>
            <v-chip-group
              v-model="categoryField.value.value"
              :color="color"
              mandatory
              column
            >
              <v-chip
                v-for="{ icon, label } in categories"
                :key="label"
                :value="label"
                :prepend-icon="icon"
                :text="label"
                role="radio"
                :aria-checked="label === categoryField.value.value"
                :tabindex="label === categoryField.value.value ? 0 : -1"
                @focus="handleCategoryFocus(label)"
              />
            </v-chip-group>
          </fieldset>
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
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
