import dayjs from 'dayjs'
import type { User } from 'firebase/auth'
import { defineStore } from 'pinia'

import { toAppError } from '@/infra/errors'
import { authModel } from '@/models/auth/model'
import type {
  TResetPasswordInput,
  TSignInInput,
  TSignUpInput
} from '@/models/auth/types'
import { financeModel } from '@/models/finance/model'
import type { TFinance, TFinanceInput } from '@/models/finance/types'
import { addYears } from '@/models/finance/utils'
import type { TAlertProps } from '@/types/component-props'
import { getCurrentPeriod, getCurrentYear } from '@/utils/datetime'

const CLOSED_ALERT: TAlertProps = { open: false, type: 'success', title: '' }

const getErrorAlert = (title: string): TAlertProps => ({
  open: true,
  title,
  type: 'error'
})

const getSuccessAlert = (title: string): TAlertProps => ({
  open: true,
  title,
  type: 'success'
})

const handler = async (
  callback: () => Promise<void>,
  {
    context,
    alert
  }: {
    context: { isLoading: boolean; alert?: TAlertProps }
    alert: { success?: TAlertProps; error: TAlertProps }
  }
) => {
  try {
    context.isLoading = true
    await callback()
    context.alert = alert.success
  } catch (error) {
    console.error(error)
    const { message, action } = toAppError(error)
    context.alert = { ...alert.error, text: `${message}. ${action}` }
  } finally {
    context.isLoading = false
  }
}

export const useAppStore = defineStore('app', {
  state: () => ({
    period: getCurrentPeriod(),
    years: [getCurrentYear()],
    finances: [] as TFinance[],
    isLoading: true,
    alert: { ...CLOSED_ALERT }
  }),
  actions: {
    async signUp(input: TSignUpInput) {
      await handler(() => authModel.signUp(input), {
        context: this,
        alert: { error: getErrorAlert('Erro ao criar a conta') }
      })
    },
    async signIn(input: TSignInInput) {
      await handler(() => authModel.signIn(input), {
        context: this,
        alert: { error: getErrorAlert('Erro ao entrar') }
      })
    },
    async signOut() {
      await handler(() => authModel.signOut(), {
        context: this,
        alert: { error: getErrorAlert('Erro ao sair') }
      })
    },
    async resetPassword(input: TResetPasswordInput) {
      await handler(() => authModel.resetPassword(input), {
        context: this,
        alert: { error: getErrorAlert('Erro ao recuperar a senha') }
      })
    },
    async resendEmailVerification(user: User) {
      await handler(() => authModel.resendEmailVerification(user), {
        context: this,
        alert: {
          error: getErrorAlert('Erro ao reenviar o email de verificação')
        }
      })
    },
    // Runs in the background whenever the tab becomes visible: no loader, and no alert on failure
    refreshEmailVerification: async (user: User): Promise<boolean> => {
      try {
        return await authModel.refreshEmailVerification(user)
      } catch (error) {
        console.error(error)
        return false
      }
    },
    async fetchYears() {
      await handler(
        async () => {
          this.years = await financeModel.findYears()
        },
        {
          context: this,
          alert: { error: getErrorAlert('Erro ao buscar os anos') }
        }
      )
    },
    async fetchFinances(period: string) {
      await handler(
        async () => {
          this.finances = await financeModel.findByPeriod(period)
        },
        {
          context: this,
          alert: { error: getErrorAlert('Erro ao buscar as finanças') }
        }
      )
    },
    async goToFinancePeriod(finances: TFinance[], date: string) {
      this.years = addYears(this.years, finances)
      const period = dayjs(date).format('YYYY-MM')
      await this.fetchFinances(period)
      this.period = period
    },
    async createFinance(input: TFinanceInput) {
      await handler(
        async () => {
          const finances = await financeModel.create(input)
          await this.goToFinancePeriod(finances, finances[0].date)
        },
        {
          context: this,
          alert: {
            error: getErrorAlert('Erro ao criar a finança'),
            success: getSuccessAlert('Finança criada com sucesso!')
          }
        }
      )
    },
    async updateFinance(finance: TFinance) {
      await handler(
        async () => {
          const finances = await financeModel.update(finance)
          await this.goToFinancePeriod(finances, finance.date)
        },
        {
          context: this,
          alert: {
            error: getErrorAlert('Erro ao editar a finança'),
            success: getSuccessAlert('Finança editada com sucesso!')
          }
        }
      )
    },
    async deleteFinance(finance: TFinance) {
      await handler(
        async () => {
          await financeModel.delete(finance)
          await this.fetchFinances(this.period)
        },
        {
          context: this,
          alert: {
            error: getErrorAlert('Erro ao excluir a finança'),
            success: getSuccessAlert('Finança excluída com sucesso!')
          }
        }
      )
    }
  }
})
