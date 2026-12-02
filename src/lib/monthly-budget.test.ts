import { getCurrency } from './currency'
import {
  getCurrentMonthBudgetSpending,
  parseMonthlyBudget,
} from './monthly-budget'
import type { MonthlySpendingExpense } from './monthly-spending'
import { getCurrencyFromGroup } from './utils'

describe('parseMonthlyBudget', () => {
  it.each([
    ['USD', '42.05', 4205],
    ['USD', ' 42,05 ', 4205],
    ['USD', '0.01', 1],
    ['USD', '10000000.00', 1_000_000_000],
    ['USD', '9999999.99', 999_999_999],
    ['JPY', '300', 300],
    ['KWD', '3.125', 3125],
  ])('parses %s %s as %i minor units', (code, input, expected) => {
    expect(parseMonthlyBudget(input, getCurrency(code))).toBe(expected)
  })

  it.each([
    ['USD', '0'],
    ['USD', '-3'],
    ['USD', '+3'],
    ['USD', '  '],
    ['USD', 'USD 2'],
    ['USD', '1e2'],
    ['USD', '1,234.00'],
    ['USD', '1 000'],
    ['USD', '1,234'],
    ['USD', '.25'],
    ['USD', '25.'],
    ['USD', '10.001'],
    ['USD', '10000000.01'],
    ['USD', '999999999999999999999999'],
    ['JPY', '3.1'],
    ['KWD', '3.1251'],
  ])('rejects %s input %j', (code, input) => {
    expect(() => parseMonthlyBudget(input, getCurrency(code))).toThrow(
      RangeError,
    )
  })

  it('uses the custom currency convention and distinguishes omission from clearing', () => {
    const currency = getCurrencyFromGroup({
      currency: 'pts',
      currencyCode: null,
    })
    expect(parseMonthlyBudget('2.50', currency)).toBe(250)
    expect(parseMonthlyBudget(null, currency)).toBeNull()
    expect(parseMonthlyBudget(undefined, currency)).toBeUndefined()
  })
})

function expense(
  date: string,
  amount: number,
  isReimbursement = false,
): MonthlySpendingExpense {
  return {
    expenseDate: new Date(date),
    amount,
    isReimbursement,
    category: null,
  }
}

describe('getCurrentMonthBudgetSpending', () => {
  it('uses the full UTC month across a year boundary and excludes income and repayments', () => {
    const expenses = [
      expense('2025-12-31', 9999),
      expense('2026-01-01', 125),
      expense('2026-01-31', 300),
      expense('2026-01-01', -210),
      expense('2026-01-01', 500, true),
      expense('2026-02-01', 9000),
    ]
    expect(
      getCurrentMonthBudgetSpending(expenses, new Date('2026-01-01T00:05:00Z')),
    ).toEqual({
      month: '2026-01',
      spendingMinor: 425,
    })
  })

  it('reports zero for empty or nonqualifying months', () => {
    const now = new Date('2026-01-07T12:00:00Z')
    expect(getCurrentMonthBudgetSpending([], now)).toEqual({
      month: '2026-01',
      spendingMinor: 0,
    })
    expect(
      getCurrentMonthBudgetSpending(
        [expense('2026-02-01', 500), expense('2026-01-01', 100, true)],
        now,
      ),
    ).toEqual({
      month: '2026-01',
      spendingMinor: 0,
    })
  })
})
