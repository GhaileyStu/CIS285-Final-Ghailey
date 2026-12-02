import { getCurrency } from '@/lib/currency'
import { createTRPCRouter } from '@/trpc/init'
import {
  getActiveRecurringExpenses,
  getGroup,
  getGroupExpenses,
} from '../../../../lib/api'
import { getStatsOverviewProcedure } from './overview.procedure'

// Direct tRPC callers bypass HTTP serialization.
jest.mock('superjson', () => ({
  registerCustom: jest.fn(),
  serialize: jest.fn(),
  deserialize: jest.fn(),
}))

jest.mock('../../../../lib/api', () => ({
  getGroup: jest.fn(),
  getGroupExpenses: jest.fn(),
  getActiveRecurringExpenses: jest.fn(),
}))

const caller = createTRPCRouter({
  overview: getStatsOverviewProcedure,
}).createCaller({})
const group = {
  id: 'group-1',
  name: 'Trip',
  information: null,
  currency: '€',
  currencyCode: 'EUR',
  monthlyBudgetMinor: 1400,
  createdAt: new Date(0),
  deleteAt: null,
  participants: [],
}

type Expense = Awaited<ReturnType<typeof getGroupExpenses>>[number]

function expense(
  date: string,
  amount: number,
  details: Partial<Expense> = {},
): Expense {
  return {
    id: date,
    amount,
    title: date,
    category: null,
    createdAt: new Date('2025-12-01'),
    expenseDate: new Date(date),
    isReimbursement: false,
    originalAmount: null,
    originalCurrency: null,
    paidBy: { id: 'p1', name: 'Pat' },
    paidFor: [],
    splitMode: 'EVENLY',
    recurrenceRule: 'NONE',
    _count: { documents: 0 },
    ...details,
  }
}

beforeEach(() => {
  jest.resetAllMocks()
  jest.useFakeTimers().setSystemTime(new Date('2026-01-02T00:05:00Z'))
  jest.mocked(getGroup).mockResolvedValue(group)
  jest.mocked(getActiveRecurringExpenses).mockResolvedValue([])
  jest.mocked(getGroupExpenses).mockResolvedValue([])
})

afterEach(() => jest.useRealTimers())

it('uses the unfiltered month for budget and preserves the selected range elsewhere', async () => {
  jest.mocked(getGroupExpenses).mockResolvedValue([
    expense('2025-12-30', 900),
    expense('2026-01-01', 1000, {
      originalAmount: 1200,
      originalCurrency: 'USD',
    }),
    expense('2026-01-18', 500, { recurrenceRule: 'MONTHLY' }),
    expense('2026-01-19', 800, { isReimbursement: true }),
    expense('2026-01-20', -200),
    expense('2026-02-01', 9000),
  ])
  const filtered = await caller.overview({
    groupId: group.id,
    from: '2025-12-01',
    to: '2025-12-31',
  })
  expect(filtered).toMatchObject({
    monthlyBudget: {
      month: '2026-01',
      budgetMinor: 1400,
      spendingMinor: 1500,
      currency: getCurrency('EUR'),
    },
    totalGroupSpendings: 900,
    months: [{ month: '2025-12', total: 900 }],
    monthlyCategorySpending: {
      months: [expect.objectContaining({ key: '2025-12' })],
    },
    summary: expect.any(Object),
    participants: expect.any(Array),
    categories: expect.any(Array),
    recurring: expect.any(Object),
  })
  for (const loader of [
    getGroup,
    getGroupExpenses,
    getActiveRecurringExpenses,
  ]) {
    expect(loader).toHaveBeenCalledTimes(1)
    expect(loader).toHaveBeenCalledWith(group.id)
  }
  const all = await caller.overview({ groupId: group.id })
  expect(all.monthlyBudget).toEqual(filtered.monthlyBudget)
  expect(all.totalGroupSpendings).not.toBe(filtered.totalGroupSpendings)
})

it('returns zero spending and a null budget for an existing unset group', async () => {
  jest
    .mocked(getGroup)
    .mockResolvedValue({ ...group, monthlyBudgetMinor: null })
  expect((await caller.overview({ groupId: group.id })).monthlyBudget).toEqual({
    month: '2026-01',
    budgetMinor: null,
    spendingMinor: 0,
    currency: getCurrency('EUR'),
  })
})

it('returns a top-level null summary for a missing group', async () => {
  jest.mocked(getGroup).mockResolvedValue(null)
  expect(
    (await caller.overview({ groupId: group.id })).monthlyBudget,
  ).toBeNull()
})
