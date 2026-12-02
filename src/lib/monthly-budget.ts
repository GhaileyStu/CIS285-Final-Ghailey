import type { Currency } from './currency'
import {
  getMonthlyCategorySpending,
  type MonthlySpendingExpense,
} from './monthly-spending'
import { amountAsMinorUnits } from './utils'

const MAX_BUDGET_MINOR = 1_000_000_000

export function parseMonthlyBudget(
  input: string | null | undefined,
  currency: Currency,
): number | null | undefined {
  if (input == null) return input

  const match = /^(\d+)(?:[.,](\d+))?$/.exec(input.trim())
  if (!match) {
    throw new RangeError(
      'Enter a positive monthly budget without grouping separators.',
    )
  }

  const [, whole, fraction = ''] = match
  if (fraction.length > currency.decimal_digits) {
    throw new RangeError(
      `The monthly budget allows at most ${currency.decimal_digits} decimal places in this currency.`,
    )
  }

  // Compare the exact digits before converting to a JS number. In-range
  // amounts are small enough for amountAsMinorUnits to recover the integer.
  const digits = whole + fraction.padEnd(currency.decimal_digits, '0')
  const exactMinor = Number(digits)
  if (
    !Number.isSafeInteger(exactMinor) ||
    exactMinor < 1 ||
    exactMinor > MAX_BUDGET_MINOR
  ) {
    throw new RangeError(
      'Enter a monthly budget between 1 and 1,000,000,000 minor units.',
    )
  }

  return amountAsMinorUnits(Number(`${whole}.${fraction}`), currency)
}

export function getCurrentMonthBudgetSpending(
  expenses: MonthlySpendingExpense[],
  now: Date,
) {
  const month = now.toISOString().slice(0, 7)
  const firstDay = `${month}-01`
  const { months } = getMonthlyCategorySpending(expenses, {
    now,
    from: firstDay,
    to: firstDay,
  })
  return { month, spendingMinor: months[0]?.expenseAmount ?? 0 }
}
