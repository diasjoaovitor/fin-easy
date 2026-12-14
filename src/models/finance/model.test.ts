import { Timestamp } from 'firebase/firestore'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { database } from '@/infra/database'

import { financeModel } from './model'
import type { TFinance, TFinanceInput } from './types'

vi.mock('@/infra/firebase-config', () => ({
  getUserPath: (path: string) => `users/user-id/${path}`
}))

const PATH = 'users/user-id/finances'

const FINANCE_REF = '00000000-0000-4000-8000-000000000000'

const input: TFinanceInput = {
  type: '-',
  value: 100,
  description: 'Aluguel',
  category: 'Moradia',
  date: '2025-01-15',
  frequency: null,
  numberOfRepeats: 1
}

const createSavedFinance = (data: Partial<TFinance>): TFinance => ({
  ...input,
  id: crypto.randomUUID(),
  financeRef: FINANCE_REF,
  numberOfRepeat: 1,
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
  ...data
})

const recurrence = [
  createSavedFinance({
    id: 'first',
    frequency: 'MONTHLY',
    numberOfRepeats: 2,
    date: '2025-01-15'
  }),
  createSavedFinance({
    id: 'second',
    frequency: 'MONTHLY',
    numberOfRepeats: 2,
    numberOfRepeat: 2,
    date: '2025-02-15'
  })
]

beforeEach(() => {
  vi.spyOn(crypto, 'randomUUID').mockReturnValue(FINANCE_REF)
})

describe('financeModel.create', () => {
  it('creates a single finance with its own recurrence reference', async () => {
    const created = createSavedFinance({})
    const create = vi.spyOn(database, 'create').mockResolvedValue(created)

    await expect(financeModel.create(input)).resolves.toEqual([created])
    expect(create).toHaveBeenCalledWith({
      path: PATH,
      data: { ...input, financeRef: FINANCE_REF, numberOfRepeat: 1 }
    })
  })

  it('ignores the number of repeats of a single finance', async () => {
    const create = vi
      .spyOn(database, 'create')
      .mockResolvedValue(createSavedFinance({}))

    await financeModel.create({ ...input, numberOfRepeats: 5 })

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ numberOfRepeats: 1 })
      })
    )
  })

  it('creates one finance per repeat of a recurring finance, sharing the reference', async () => {
    const createMany = vi
      .spyOn(database, 'createMany')
      .mockImplementation(({ data }) => Promise.resolve(data as TFinance[]))

    await financeModel.create({
      ...input,
      frequency: 'MONTHLY',
      numberOfRepeats: 3
    })

    const [{ data }] = createMany.mock.calls[0]
    expect(createMany.mock.calls[0][0].path).toBe(PATH)
    expect(data).toMatchObject([
      { date: '2025-01-15', numberOfRepeat: 1, financeRef: FINANCE_REF },
      { date: '2025-02-15', numberOfRepeat: 2, financeRef: FINANCE_REF },
      { date: '2025-03-15', numberOfRepeat: 3, financeRef: FINANCE_REF }
    ])
  })

  it('rejects an invalid finance without writing it', async () => {
    const create = vi.spyOn(database, 'create')

    await expect(financeModel.create({ ...input, value: 0 })).rejects.toThrow(
      z.ZodError
    )
    expect(create).not.toHaveBeenCalled()
  })
})

describe('financeModel.update', () => {
  it('updates only the given finance when it is not recurring', async () => {
    const finance = createSavedFinance({ value: 250 })
    const update = vi.spyOn(database, 'update').mockResolvedValue(finance)

    await expect(financeModel.update(finance)).resolves.toEqual([finance])
    expect(update).toHaveBeenCalledWith({ path: PATH, data: finance })
  })

  it('updates the shared fields of the whole recurrence and keeps each date', async () => {
    vi.spyOn(database, 'findMany').mockResolvedValue(recurrence)
    const updateMany = vi
      .spyOn(database, 'updateMany')
      .mockImplementation(({ data }) => Promise.resolve(data as TFinance[]))

    await financeModel.update({
      ...recurrence[1],
      value: 300,
      category: 'Outros',
      date: '2025-02-20'
    })

    expect(updateMany).toHaveBeenCalledWith({
      path: PATH,
      data: [
        { ...recurrence[0], value: 300, category: 'Outros' },
        { ...recurrence[1], value: 300, category: 'Outros' }
      ]
    })
  })
})

describe('financeModel.delete', () => {
  it('deletes only the given finance when it is not recurring', async () => {
    const finance = createSavedFinance({ id: 'single' })
    const deleteUniqueById = vi
      .spyOn(database, 'deleteUniqueById')
      .mockResolvedValue('single')

    await expect(financeModel.delete(finance)).resolves.toEqual(['single'])
    expect(deleteUniqueById).toHaveBeenCalledWith({ path: PATH, id: 'single' })
  })

  it('deletes the whole recurrence', async () => {
    vi.spyOn(database, 'findMany').mockResolvedValue(recurrence)
    const deleteMany = vi
      .spyOn(database, 'deleteMany')
      .mockImplementation(({ ids }) => Promise.resolve(ids))

    await financeModel.delete(recurrence[0])

    expect(deleteMany).toHaveBeenCalledWith({
      path: PATH,
      ids: ['first', 'second']
    })
  })
})

describe('financeModel.findYears', () => {
  it('returns every year from the first finance through the current year', async () => {
    const currentYear = new Date().getUTCFullYear()
    vi.spyOn(database, 'findMany')
      .mockResolvedValueOnce([
        createSavedFinance({ date: `${currentYear - 2}-03-10` })
      ])
      .mockResolvedValueOnce([
        createSavedFinance({ date: `${currentYear}-01-05` })
      ])

    await expect(financeModel.findYears()).resolves.toEqual([
      currentYear - 2,
      currentYear - 1,
      currentYear
    ])
  })
})
