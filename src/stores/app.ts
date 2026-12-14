import dayjs from 'dayjs'
import { type AuthError, type User } from 'firebase/auth'
import { defineStore } from 'pinia'

import type { TFinanceModel } from '@/models'
import { AuthService, FinanceService } from '@/services'
import type { TAlertProps, TCreateData } from '@/types'
import { getAuthErrorMessage, getCurrentPeriod, getCurrentYear } from '@/utils'
import { getYearRange } from '@/utils/datetime'

const authService = new AuthService()
const financeService = new FinanceService()

const CLOSED_ALERT: TAlertProps = { open: false, type: 'success', title: '' }

const addYear = (years: number[], date: string): number[] =>
  getYearRange([...years, dayjs(date).year()])

const handler = async (
  callback: () => Promise<void>,
  {
    context,
    alert
  }: {
    context: { isLoading: boolean; alert?: TAlertProps }
    alert: {
      success?: TAlertProps
      error: TAlertProps
      typeError?: 'auth'
    }
  }
) => {
  try {
    context.isLoading = true
    await callback()
    context.alert = alert.success
  } catch (error) {
    console.error(error)
    if (alert.typeError === 'auth') {
      context.alert = {
        ...alert.error,
        text: getAuthErrorMessage(error as AuthError)
      }
    } else context.alert = alert.error
  } finally {
    context.isLoading = false
  }
}

export const useAppStore = defineStore('app', {
  state: () => ({
    period: getCurrentPeriod(),
    years: [getCurrentYear()],
    finances: [] as TFinanceModel[],
    isLoading: true,
    alert: { ...CLOSED_ALERT }
  }),
  actions: {
    async signUp({ email, password }: { email: string; password: string }) {
      await handler(
        async () => {
          await authService.signUp(email, password)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao fazer sign up',
              type: 'error'
            },
            typeError: 'auth'
          }
        }
      )
    },
    async signIn({ email, password }: { email: string; password: string }) {
      await handler(
        async () => {
          await authService.signIn(email, password)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao fazer sign in',
              type: 'error'
            },
            typeError: 'auth'
          }
        }
      )
    },
    async signOut() {
      await handler(
        async () => {
          await authService.signOut()
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao fazer sign out',
              type: 'error'
            },
            typeError: 'auth'
          }
        }
      )
    },
    async resetPassword({ email }: { email: string }) {
      await handler(
        async () => {
          await authService.resetPassword(email)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao recuperar a senha',
              type: 'error'
            },
            typeError: 'auth'
          }
        }
      )
    },
    async resendEmailVerification(user: User) {
      await handler(
        async () => {
          await authService.resendEmailVerification(user)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao reenviar o email de verificação',
              type: 'error'
            }
          }
        }
      )
    },
    // Runs in the background whenever the tab becomes visible: no loader, and no alert on failure
    refreshEmailVerification: async (user: User): Promise<boolean> => {
      try {
        return await authService.refreshEmailVerification(user)
      } catch (error) {
        console.error(error)
        return false
      }
    },
    async fetchYears() {
      await handler(
        async () => {
          this.years = await financeService.findYears()
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao buscar os anos',
              type: 'error'
            }
          }
        }
      )
    },
    async fetchFinances(period: string) {
      await handler(
        async () => {
          this.finances = await financeService.findByPeriod(period)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao buscar as finanças',
              type: 'error'
            }
          }
        }
      )
    },
    async createFinance(data: TCreateData<TFinanceModel>) {
      await handler(
        async () => {
          await financeService.create(data)
          this.years = addYear(this.years, data.date)
          const p = dayjs(data.date).format('YYYY-MM')
          await this.fetchFinances(p)
          this.period = p
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao criar as finança',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança criada com sucesso!',
              type: 'success'
            }
          }
        }
      )
    },
    async createRecurringFinance(data: TCreateData<TFinanceModel>[]) {
      await handler(
        async () => {
          await financeService.createRecurring(data)
          this.years = addYear(this.years, data.at(-1)!.date)
          const p = dayjs(data[0].date).format('YYYY-MM')
          await this.fetchFinances(p)
          this.period = p
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao criar a finança recorrente',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança recorrente criada com sucesso!',
              type: 'success'
            }
          }
        }
      )
    },
    async updateFinance(data: TFinanceModel) {
      await handler(
        async () => {
          await financeService.update(data)
          this.years = addYear(this.years, data.date)
          const p = dayjs(data.date).format('YYYY-MM')
          await this.fetchFinances(p)
          this.period = p
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao editar a finança',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança editada com sucesso!',
              type: 'success'
            }
          }
        }
      )
    },
    async updateRecurringFinance(data: TFinanceModel) {
      await handler(
        async () => {
          const { financeRef, category, description, value, type } = data
          const finances = await financeService.findRecurring(financeRef)
          const updatedFinances = finances.map((finance) => ({
            ...finance,
            category,
            description,
            value,
            type
          }))
          await financeService.updateRecurring(updatedFinances)
          await this.fetchFinances(this.period)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao editar a finança',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança editada com sucesso!',
              type: 'success'
            }
          }
        }
      )
    },
    async deleteFinance(id: string) {
      await handler(
        async () => {
          await financeService.delete(id)
          await this.fetchFinances(this.period)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao excluir a finança',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança excluída com sucesso!',
              type: 'success'
            }
          }
        }
      )
    },
    async deleteRecurringFinance(financeRef: string) {
      await handler(
        async () => {
          const finances = await financeService.findRecurring(financeRef)
          const ids = finances.map(({ id }) => id)
          await financeService.deleteRecurring(ids)
          await this.fetchFinances(this.period)
        },
        {
          context: this,
          alert: {
            error: {
              open: true,
              title: 'Erro ao excluir a finança recorrente',
              type: 'error'
            },
            success: {
              open: true,
              title: 'Finança recorrente excluída com sucesso!',
              type: 'success'
            }
          }
        }
      )
    }
  }
})
